<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Illuminate\Support\Facades\DB;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanActivity;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanService
{
    public function __construct(
        private readonly PaymentPlanInterestService $interestService,
        private readonly PaymentPlanScheduleService $scheduleService,
        private readonly PaymentPlanBalanceService $balanceService,
        private readonly InvoiceReader $invoiceReader,
        private readonly CustomerReader $customerReader,
        private readonly PaymentPlanEligibilityService $eligibilityService,
        private readonly PaymentPlanSettingsService $settings,
    ) {}

    public function createDraft(PaymentPlanData $data): PaymentPlan
    {
        return DB::transaction(function () use ($data) {
            $originalInvoice = $this->eligibilityService->getEligibleInvoice(
                $data->companyId,
                $data->originalInvoiceId,
            );

            $customer = $this->customerReader->getCustomer(
                $data->companyId,
                (int) $originalInvoice['customer_id']
            );
            if (! $customer) {
                throw new \InvalidArgumentException('Customer not found');
            }

            if ($data->companyId !== $originalInvoice['company_id']) {
                throw new \InvalidArgumentException('Invoice does not belong to this company');
            }

            if ($data->companyId !== $customer['company_id']) {
                throw new \InvalidArgumentException('Customer does not belong to this company');
            }

            $originalAmount = (int) $originalInvoice['total'];
            $this->validateCompanyGuardrails($data, $originalAmount);
            $financedAmount = $originalAmount - $data->downPaymentAmount;

            if ($financedAmount < 0) {
                throw new \InvalidArgumentException('Down payment cannot exceed original amount');
            }

            $this->interestService->validateInterest(
                $data->interestType,
                $data->interestRate,
                $data->interestAmount
            );

            $interestAmount = $this->interestService->calculateInterest(
                $financedAmount,
                $data->interestType,
                $data->interestRate,
                $data->interestAmount
            );

            $financedTotal = $financedAmount + $interestAmount;
            $installmentCount = $financedTotal > 0 ? $data->installmentCount : 0;
            $firstDueDateInput = $data->firstDueDate
                ?? $this->settings->firstDueDate($data->companyId, $originalInvoice);

            $schedule = [];

            if ($data->scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC && $financedTotal > 0) {
                $schedule = $this->scheduleService->generateAutomaticSchedule(
                    $financedTotal,
                    $installmentCount,
                    $data->frequency,
                    $firstDueDateInput
                );
            } elseif ($data->scheduleType === PaymentPlan::SCHEDULE_MANUAL && $financedTotal > 0) {
                $this->scheduleService->validateManualSchedule($data->installments, $financedTotal);
                $schedule = $data->installments;
            }

            $firstDueDate = $financedTotal > 0
                ? ($this->firstDueDate($schedule) ?? $firstDueDateInput)
                : null;

            $plan = PaymentPlan::create([
                'company_id' => $data->companyId,
                'original_invoice_id' => $data->originalInvoiceId,
                'customer_id' => $originalInvoice['customer_id'],
                'reference' => $data->reference ?: $this->nextReference($originalInvoice['invoice_number'], $data->companyId, $data->originalInvoiceId),
                'status' => PaymentPlan::STATUS_DRAFT,
                'original_amount' => $originalAmount,
                'down_payment_amount' => $data->downPaymentAmount,
                'interest_type' => $data->interestType,
                'interest_rate' => $data->interestRate,
                'interest_amount' => $interestAmount,
                'financed_amount' => $financedAmount,
                'financed_total' => $financedTotal,
                'schedule_type' => $data->scheduleType,
                'invoice_generation_mode' => $data->invoiceGenerationMode,
                'installment_count' => $installmentCount,
                'frequency' => $financedTotal > 0 ? $data->frequency : null,
                'first_due_date' => $firstDueDate,
                'last_due_date' => $financedTotal > 0 ? ($this->lastDueDate($schedule) ?? $data->lastDueDate) : null,
            ]);

            if ($financedTotal > 0) {
                $this->createInstallments($plan, $schedule, $data->companyId);
            }

            $this->recordActivity($plan, 'created');

            return $plan;
        });
    }

    public function confirm(PaymentPlan $plan): PaymentPlan
    {
        if (! $plan->isDraft()) {
            throw new \InvalidArgumentException('Only draft plans can be confirmed');
        }

        return DB::transaction(function () use ($plan) {
            $plan->refresh();

            // Skip schedule validation for full down payment (no installments, financed_total = 0)
            if ($plan->financed_total > 0) {
                if ($plan->schedule_type === PaymentPlan::SCHEDULE_AUTOMATIC) {
                    $this->scheduleService->validateScheduleTotal(
                        $plan->installments->toArray(),
                        $plan->financed_total
                    );
                } else {
                    $this->scheduleService->validateManualSchedule(
                        $plan->installments->map(fn ($i) => [
                            'amount' => $i->amount,
                            'due_date' => $i->due_date->format('Y-m-d'),
                        ])->toArray(),
                        $plan->financed_total
                    );
                }
            }

            $plan->status = PaymentPlan::STATUS_ACTIVE;
            $plan->confirmed_at = now();
            $plan->save();

            $this->recordActivity($plan, 'confirmed');

            return $plan;
        });
    }

    public function cancel(PaymentPlan $plan): PaymentPlan
    {
        if ($plan->isCompleted() || $plan->isCancelled()) {
            throw new \InvalidArgumentException('Cannot cancel a completed or already cancelled plan');
        }

        if (
            $plan->isActive()
            && ! (bool) $this->settings->get((int) $plan->company_id, 'allow_cancelling_active_plans')
        ) {
            throw new \InvalidArgumentException('Cancelling active plans is disabled for this company');
        }

        if ($this->balanceService->hasPayments($plan)) {
            throw new \InvalidArgumentException('Cannot cancel plan with recorded payments');
        }

        if ($plan->hasGeneratedInvoices()) {
            throw new \InvalidArgumentException('Cannot cancel plan with generated installment invoices');
        }

        if ($this->balanceService->hasOriginalInvoicePayment($plan)) {
            throw new \InvalidArgumentException('Cannot cancel plan with original invoice payments');
        }

        return DB::transaction(function () use ($plan) {
            $plan->status = PaymentPlan::STATUS_CANCELLED;
            $plan->cancelled_at = now();
            $plan->save();

            $this->recordActivity($plan, 'cancelled');

            return $plan;
        });
    }

    public function delete(PaymentPlan $plan): void
    {
        if (! $this->canDelete($plan)) {
            throw new \InvalidArgumentException('Cannot delete payment plan with financial activity');
        }

        DB::transaction(function () use ($plan): void {
            $this->recordActivity($plan, 'deleted');
            $plan->installments()->delete();
            $plan->delete();
        });
    }

    public function canDelete(PaymentPlan $plan): bool
    {
        if (! $plan->isDraft()) {
            return false;
        }

        if ($this->balanceService->hasPayments($plan)) {
            return false;
        }

        if ($this->balanceService->hasOriginalInvoicePayment($plan)) {
            return false;
        }

        return ! $plan->hasGeneratedInvoices();
    }

    public function deleteInstallment(PaymentPlan $plan, PaymentPlanInstallment $installment): PaymentPlan
    {
        $this->guardPlanInstallment($plan, $installment);
        $this->guardScheduleMutation($plan);

        if ($plan->installments()->count() <= 1) {
            throw new \InvalidArgumentException('Cannot delete the only installment');
        }

        return DB::transaction(function () use ($plan, $installment): PaymentPlan {
            $target = $plan->installments()
                ->whereKeyNot($installment->id)
                ->whereNull('invoice_id')
                ->orderByRaw('CASE WHEN installment_number > ? THEN 0 ELSE 1 END', [$installment->installment_number])
                ->orderBy('installment_number')
                ->firstOrFail();

            $target->amount = (int) $target->amount + (int) $installment->amount;
            $target->save();

            $deletedId = (int) $installment->id;
            $installment->delete();
            $this->renumberInstallments($plan);
            $this->syncScheduleSummary($plan);
            $this->recordActivity($plan, 'installment_deleted', [
                'installment_id' => $deletedId,
                'amount_carried_to_installment_id' => (int) $target->id,
            ]);

            return $plan->fresh('installments');
        });
    }

    public function mergeInstallments(PaymentPlan $plan, array $installmentIds, ?string $dueDate = null): PaymentPlan
    {
        $this->guardScheduleMutation($plan);
        $installments = $this->scheduleInstallmentsByIds($plan, $installmentIds);

        if ($installments->count() < 2) {
            throw new \InvalidArgumentException('Select at least two installments to merge');
        }

        return DB::transaction(function () use ($plan, $installments, $dueDate): PaymentPlan {
            $target = $installments->sortBy('installment_number')->first();
            $mergedIds = $installments->pluck('id')->map(fn ($id): int => (int) $id)->values()->all();
            $target->amount = $installments->sum('amount');
            $target->due_date = $dueDate ?? $installments->max('due_date');
            $target->save();

            $plan->installments()
                ->whereIn('id', array_values(array_diff($mergedIds, [(int) $target->id])))
                ->delete();

            $this->renumberInstallments($plan);
            $this->syncScheduleSummary($plan);
            $this->recordActivity($plan, 'installments_merged', [
                'installment_ids' => $mergedIds,
                'result_installment_id' => (int) $target->id,
            ]);

            return $plan->fresh('installments');
        });
    }

    public function splitInstallment(PaymentPlan $plan, PaymentPlanInstallment $installment, array $parts): PaymentPlan
    {
        $this->guardPlanInstallment($plan, $installment);
        $this->guardScheduleMutation($plan);

        $total = array_sum(array_map(fn (array $part): int => (int) $part['amount'], $parts));
        if ($total !== (int) $installment->amount) {
            throw new \InvalidArgumentException('Split installment amounts must equal the original installment amount');
        }

        return DB::transaction(function () use ($plan, $installment, $parts): PaymentPlan {
            $originalId = (int) $installment->id;
            $installment->delete();

            foreach ($parts as $part) {
                PaymentPlanInstallment::create([
                    'company_id' => (int) $plan->company_id,
                    'payment_plan_id' => (int) $plan->id,
                    'installment_number' => 100000 + (int) $plan->installments()->count(),
                    'due_date' => $part['due_date'],
                    'amount' => (int) $part['amount'],
                ]);
            }

            $this->renumberInstallments($plan);
            $this->syncScheduleSummary($plan);
            $this->recordActivity($plan, 'installment_split', [
                'installment_id' => $originalId,
                'parts' => count($parts),
            ]);

            return $plan->fresh('installments');
        });
    }

    public function rescheduleInstallments(PaymentPlan $plan, array $updates): PaymentPlan
    {
        $this->guardScheduleMutation($plan);
        $ids = array_map(fn (array $update): int => (int) $update['id'], $updates);
        $installments = $this->scheduleInstallmentsByIds($plan, $ids)->keyBy('id');

        return DB::transaction(function () use ($plan, $updates, $installments): PaymentPlan {
            foreach ($updates as $update) {
                $installment = $installments[(int) $update['id']];
                $installment->due_date = $update['due_date'];
                $installment->save();
            }

            $this->renumberInstallments($plan);
            $this->syncScheduleSummary($plan);
            $this->recordActivity($plan, 'installments_rescheduled', [
                'installment_ids' => array_map(fn (array $update): int => (int) $update['id'], $updates),
            ]);

            return $plan->fresh('installments');
        });
    }

    public function recalculateSchedule(PaymentPlan $plan): PaymentPlan
    {
        $this->guardScheduleMutation($plan);

        if ($plan->schedule_type !== PaymentPlan::SCHEDULE_AUTOMATIC) {
            throw new \InvalidArgumentException('Only automatic schedules can be recalculated');
        }

        return DB::transaction(function () use ($plan): PaymentPlan {
            $schedule = $this->scheduleService->generateAutomaticSchedule(
                (int) $plan->financed_total,
                (int) $plan->installment_count,
                (string) $plan->frequency,
                $plan->first_due_date?->format('Y-m-d') ?? now()->toDateString(),
            );

            $plan->installments()->delete();
            $this->createInstallments($plan, $schedule, (int) $plan->company_id);
            $this->syncScheduleSummary($plan);
            $this->recordActivity($plan, 'schedule_recalculated');

            return $plan->fresh('installments');
        });
    }

    public function canMutateSchedule(PaymentPlan $plan): bool
    {
        return $plan->isDraft() && $this->canDelete($plan);
    }

    public function recordActivity(PaymentPlan $plan, string $action, array $meta = []): void
    {
        PaymentPlanActivity::create([
            'company_id' => (int) $plan->company_id,
            'payment_plan_id' => (int) $plan->id,
            'user_id' => request()->user()?->id,
            'action' => $action,
            'meta' => $meta === [] ? null : $meta,
        ]);
    }

    public function checkAndUpdateCompletion(PaymentPlan $plan): PaymentPlan
    {
        if ($plan->isActive() && $this->balanceService->checkCompletion($plan)) {
            $plan->status = PaymentPlan::STATUS_COMPLETED;
            $plan->save();
        }

        return $plan;
    }

    private function createInstallments(PaymentPlan $plan, array $schedule, int $companyId): void
    {
        foreach ($schedule as $index => $installmentData) {
            $isArray = is_array($installmentData);

            PaymentPlanInstallment::create([
                'company_id' => $companyId,
                'payment_plan_id' => $plan->id,
                'installment_number' => $isArray ? $index + 1 : $installmentData->installmentNumber,
                'due_date' => $isArray ? $installmentData['due_date'] : $installmentData->dueDate,
                'amount' => $isArray ? $installmentData['amount'] : $installmentData->amount,
            ]);
        }
    }

    public function createManualInstallments(PaymentPlan $plan, array $installments): void
    {
        $this->scheduleService->validateManualSchedule($installments, $plan->financed_total);
        $this->createInstallments($plan, $installments, $plan->company_id);
    }

    public function updateDraft(PaymentPlan $plan, PaymentPlanData $data): PaymentPlan
    {
        if (! $this->canEditFinancials($plan)) {
            throw new \InvalidArgumentException('Cannot edit financial structure for this plan');
        }

        return DB::transaction(function () use ($plan, $data) {
            $originalInvoice = $this->invoiceReader->getInvoice(
                (int) $plan->company_id,
                (int) $plan->original_invoice_id
            );
            if (! $originalInvoice) {
                throw new \InvalidArgumentException('Original invoice not found');
            }

            $originalAmount = (int) $originalInvoice['total'];
            $this->validateCompanyGuardrails($data, $originalAmount, $plan);
            $financedAmount = $originalAmount - $data->downPaymentAmount;

            if ($financedAmount < 0) {
                throw new \InvalidArgumentException('Down payment cannot exceed original amount');
            }

            $this->interestService->validateInterest(
                $data->interestType,
                $data->interestRate,
                $data->interestAmount
            );

            $interestAmount = $this->interestService->calculateInterest(
                $financedAmount,
                $data->interestType,
                $data->interestRate,
                $data->interestAmount
            );

            $financedTotal = $financedAmount + $interestAmount;
            $installmentCount = $financedTotal > 0 ? $data->installmentCount : 0;

            $plan->reference = $data->reference;
            $plan->original_amount = $originalAmount;
            $plan->down_payment_amount = $data->downPaymentAmount;
            $plan->interest_type = $data->interestType;
            $plan->interest_rate = $data->interestRate;
            $plan->interest_amount = $interestAmount;
            $plan->financed_amount = $financedAmount;
            $plan->financed_total = $financedTotal;
            $plan->schedule_type = $data->scheduleType;
            $plan->invoice_generation_mode = $data->invoiceGenerationMode;
            $plan->installment_count = $installmentCount;
            $plan->frequency = $financedTotal > 0 ? $data->frequency : null;
            $schedule = [];

            if ($data->scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC && $financedTotal > 0) {
                $schedule = $this->scheduleService->generateAutomaticSchedule(
                    $financedTotal,
                    $installmentCount,
                    $data->frequency,
                    $data->firstDueDate
                );
            } elseif ($data->scheduleType === PaymentPlan::SCHEDULE_MANUAL && $financedTotal > 0) {
                $this->scheduleService->validateManualSchedule($data->installments, $financedTotal);
                $schedule = $data->installments;
            }

            $plan->first_due_date = $financedTotal > 0
                ? ($this->firstDueDate($schedule) ?? $data->firstDueDate)
                : null;
            $plan->last_due_date = $financedTotal > 0 ? ($this->lastDueDate($schedule) ?? $data->lastDueDate) : null;
            $plan->save();

            if ($financedTotal > 0) {
                $plan->installments()->delete();
                $this->createInstallments($plan, $schedule, $data->companyId);
            } else {
                $plan->installments()->delete();
            }

            return $plan;
        });
    }

    public function canEditFinancials(PaymentPlan $plan): bool
    {
        if ($plan->isDraft()) {
            return true;
        }

        if (
            $plan->isActive()
            && (bool) $this->settings->get((int) $plan->company_id, 'allow_editing_active_plans')
            && ! $this->balanceService->hasPayments($plan)
            && ! $plan->hasGeneratedInvoices()
            && ! $this->balanceService->hasOriginalInvoicePayment($plan)
        ) {
            return true;
        }

        return false;
    }

    public function getBalanceService(): PaymentPlanBalanceService
    {
        return $this->balanceService;
    }

    private function guardPlanInstallment(PaymentPlan $plan, PaymentPlanInstallment $installment): void
    {
        if ((int) $installment->payment_plan_id !== (int) $plan->id) {
            throw new \InvalidArgumentException('Installment does not belong to this payment plan');
        }
    }

    private function guardScheduleMutation(PaymentPlan $plan): void
    {
        if (! $this->canMutateSchedule($plan)) {
            throw new \InvalidArgumentException('Cannot change a payment plan schedule after financial activity');
        }
    }

    private function scheduleInstallmentsByIds(PaymentPlan $plan, array $ids)
    {
        $ids = array_values(array_unique(array_map('intval', $ids)));
        $installments = $plan->installments()
            ->whereIn('id', $ids)
            ->whereNull('invoice_id')
            ->orderBy('installment_number')
            ->get();

        if ($installments->count() !== count($ids)) {
            throw new \InvalidArgumentException('Every selected installment must belong to the plan and have no generated invoice');
        }

        return $installments;
    }

    private function renumberInstallments(PaymentPlan $plan): void
    {
        $installments = $plan->installments()
            ->orderBy('due_date')
            ->orderBy('id')
            ->get();

        foreach ($installments as $index => $installment) {
            $installment->installment_number = 100000 + $index;
            $installment->save();
        }

        foreach ($installments->values() as $index => $installment) {
            $installment->installment_number = $index + 1;
            $installment->save();
        }
    }

    private function syncScheduleSummary(PaymentPlan $plan): void
    {
        $installments = $plan->installments()
            ->orderBy('installment_number')
            ->get();

        $plan->installment_count = $installments->count();
        $plan->first_due_date = $installments->first()?->due_date;
        $plan->last_due_date = $installments->last()?->due_date;
        $plan->save();
    }

    private function nextReference(string $invoiceNumber, int $companyId, int $originalInvoiceId): string
    {
        $sequence = PaymentPlan::query()
            ->where('company_id', $companyId)
            ->where('original_invoice_id', $originalInvoiceId)
            ->count() + 1;

        do {
            $reference = $this->settings->formatPlanReference(
                $companyId,
                $invoiceNumber,
                $sequence++,
            );
        } while (PaymentPlan::query()->where('reference', $reference)->exists());

        return $reference;
    }

    private function validateCompanyGuardrails(
        PaymentPlanData $data,
        int $originalAmount,
        ?PaymentPlan $existingPlan = null,
    ): void {
        $settings = $this->settings->all($data->companyId);
        $originalInvoice = $this->invoiceReader->getInvoice(
            $data->companyId,
            $data->originalInvoiceId,
        );
        $minimumDownPayment = $this->settings->minimumDownPayment(
            $data->companyId,
            $originalAmount,
            (int) ($originalInvoice['currency_precision'] ?? 2),
        );

        $downPaymentChanged = $existingPlan === null
            || $data->downPaymentAmount !== (int) $existingPlan->down_payment_amount;
        $interestChanged = $existingPlan === null
            || $data->interestType !== $existingPlan->interest_type
            || $data->interestRate !== (int) $existingPlan->interest_rate;
        $installmentCountChanged = $existingPlan === null
            || $data->installmentCount !== (int) $existingPlan->installment_count;
        $frequencyChanged = $existingPlan === null
            || $data->frequency !== $existingPlan->frequency;

        if ($downPaymentChanged && $settings['require_down_payment'] && $data->downPaymentAmount <= 0) {
            throw new \InvalidArgumentException('A down payment is required for this company.');
        }

        if ($downPaymentChanged && $data->downPaymentAmount < $minimumDownPayment) {
            throw new \InvalidArgumentException('Down payment is below the company minimum.');
        }

        if (
            $interestChanged
            && ! in_array($data->interestType, $settings['allowed_interest_types'], true)
        ) {
            throw new \InvalidArgumentException('The selected interest type is not allowed for this company.');
        }

        if (
            $interestChanged
            &&
            $data->interestType === PaymentPlan::INTEREST_PERCENTAGE
            && $data->interestRate > (int) round((float) $settings['maximum_interest_percentage'] * 100)
        ) {
            throw new \InvalidArgumentException('Interest rate exceeds the company maximum.');
        }

        if (
            $installmentCountChanged
            && $data->installmentCount > (int) $settings['maximum_installment_count']
        ) {
            throw new \InvalidArgumentException('Installment count exceeds the company maximum.');
        }

        if (
            $frequencyChanged
            && $data->frequency !== null
            && ! in_array($data->frequency, $settings['allowed_frequencies'], true)
        ) {
            throw new \InvalidArgumentException('The selected frequency is not allowed for this company.');
        }

        if (
            $data->scheduleType !== $existingPlan?->schedule_type
            && ! in_array($data->scheduleType, $settings['allowed_schedule_modes'], true)
        ) {
            throw new \InvalidArgumentException('The selected schedule mode is not allowed for this company.');
        }

        if (
            $data->invoiceGenerationMode !== $existingPlan?->invoice_generation_mode
            && ! in_array(
                $data->invoiceGenerationMode,
                $settings['allowed_invoice_relationship_modes'],
                true,
            )
        ) {
            throw new \InvalidArgumentException('The selected invoice relationship is not allowed for this company.');
        }
    }

    private function lastDueDate(array $schedule): ?string
    {
        if (empty($schedule)) {
            return null;
        }

        $last = end($schedule);

        return is_array($last) ? $last['due_date'] : $last->dueDate;
    }

    private function firstDueDate(array $schedule): ?string
    {
        if (empty($schedule)) {
            return null;
        }

        $first = reset($schedule);

        return is_array($first) ? $first['due_date'] : $first->dueDate;
    }
}
