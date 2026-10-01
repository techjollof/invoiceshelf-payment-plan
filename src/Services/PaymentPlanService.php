<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Illuminate\Support\Facades\DB;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Models\PaymentPlan;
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

            return $plan;
        });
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
    ): void
    {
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
