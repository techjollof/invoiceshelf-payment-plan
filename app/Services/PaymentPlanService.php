<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanActivity;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanService
{
    public function __construct(
        private readonly PaymentPlanInterestService $interestService,
        private readonly PaymentPlanScheduleService $scheduleService,
        private readonly PaymentPlanBalanceService $balanceService,
        private readonly InvoiceReader $invoiceReader,
        private readonly PaymentPlanReconciliationService $reconciliation,
        private readonly PaymentPlanChargeService $charges,
        private readonly CustomerReader $customerReader,
        private readonly PaymentPlanEligibilityService $eligibilityService,
        private readonly PaymentPlanSettingsService $settings,
    ) {}

    public function createDraft(PaymentPlanData $data): PaymentPlan
    {
        return DB::transaction(function () use ($data) {
            $originalInvoice = $this->invoiceReader->getInvoiceForUpdate(
                $data->companyId,
                $data->originalInvoiceId,
            );
            if ($originalInvoice === null) {
                throw new \InvalidArgumentException('Original invoice not found');
            }
            $eligibilityError = $this->eligibilityService->ineligibilityReason(
                $data->companyId,
                $data->originalInvoiceId,
                $originalInvoice,
            );
            if ($eligibilityError !== null) {
                throw new \InvalidArgumentException($eligibilityError);
            }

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
            $outstandingAmount = (int) $originalInvoice['due_amount'];
            $alreadyPaidAmount = max(0, $originalAmount - $outstandingAmount);
            $downPaymentAmount = $data->downPaymentAmount;
            $this->validateCompanyGuardrails(
                $data,
                $originalAmount,
                $outstandingAmount,
            );
            $financedAmount = $outstandingAmount - $downPaymentAmount;

            if ($downPaymentAmount > $outstandingAmount) {
                throw new \InvalidArgumentException('Down payment cannot exceed outstanding amount');
            }
            $this->interestService->validateInterest(
                $data->interestType,
                $data->interestRate,
                $data->interestAmount,
            );
            $interestAmount = $financedAmount > 0
                ? $this->interestService->calculateInterest(
                    $financedAmount,
                    $data->interestType,
                    $data->interestRate,
                    $data->interestAmount,
                )
                : 0;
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
                    $firstDueDateInput,
                    $data->frequencyIntervalDays,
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
                'already_paid_amount' => $alreadyPaidAmount,
                'outstanding_amount' => $outstandingAmount,
                'plan_principal_amount' => $financedAmount,
                'source_currency_id' => (int) $originalInvoice['currency_id'],
                'down_payment_amount' => $downPaymentAmount,
                'down_payment_collected_amount' => 0,
                'interest_type' => $data->interestType,
                'interest_rate' => $data->interestRate,
                'interest_amount' => $interestAmount,
                'financed_amount' => $financedAmount,
                'financed_total' => $financedTotal,
                'overdue_penalty_enabled' => (bool) $this->settings->get($data->companyId, 'enable_overdue_penalties'),
                'overdue_penalty_type' => (string) $this->settings->get($data->companyId, 'overdue_penalty_type'),
                'overdue_penalty_rate' => (int) round((float) $this->settings->get($data->companyId, 'overdue_penalty_percentage') * 100),
                'overdue_penalty_amount' => $this->settings->overduePenaltyAmount(
                    $data->companyId,
                    (int) ($originalInvoice['currency_precision'] ?? 2),
                ),
                'overdue_penalty_max_amount' => $this->settings->overduePenaltyMaxAmount(
                    $data->companyId,
                    (int) ($originalInvoice['currency_precision'] ?? 2),
                ),
                'overdue_penalty_scope' => (string) $this->settings->get($data->companyId, 'overdue_penalty_scope'),
                'overdue_penalty_basis' => (string) $this->settings->get($data->companyId, 'overdue_penalty_basis'),
                'overdue_grace_period_days' => (int) $this->settings->get($data->companyId, 'overdue_grace_period_days'),
                'schedule_type' => $data->scheduleType,
                'invoice_generation_mode' => $data->invoiceGenerationMode,
                'requires_reconciliation_review' => false,
                'reconciliation_reason' => null,
                'installment_count' => $installmentCount,
                'frequency' => $financedTotal > 0 ? $data->frequency : null,
                'frequency_interval_days' => $financedTotal > 0 && $data->frequency === PaymentPlanScheduleService::FREQUENCY_DAYS
                    ? $data->frequencyIntervalDays
                    : null,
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
            $plan = PaymentPlan::query()->whereKey($plan->id)->lockForUpdate()->firstOrFail();
            $this->assertSourceInvoiceSnapshotIsCurrent($plan);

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
            $this->checkAndUpdateCompletion($plan);

            return $plan->fresh();
        });
    }

    /**
     * Update plan-level penalty settings. Installments with an explicit override retain it.
     *
     * @param  array<string, mixed>  $values
     */
    public function updatePenaltySettings(PaymentPlan $plan, array $values): PaymentPlan
    {
        if (! $this->settings->isEnabledForCompany((int) $plan->company_id)
            || ! (bool) $this->settings->get((int) $plan->company_id, 'enable_overdue_penalties')) {
            throw new \InvalidArgumentException('Overdue penalties are disabled for this company.');
        }

        return DB::transaction(function () use ($plan, $values): PaymentPlan {
            $locked = PaymentPlan::query()
                ->where('company_id', $plan->company_id)
                ->whereKey($plan->id)
                ->lockForUpdate()
                ->firstOrFail();
            $fields = ['overdue_penalty_enabled' => (bool) $values['enabled']];
            foreach ([
                'type' => 'overdue_penalty_type',
                'rate' => 'overdue_penalty_rate',
                'amount' => 'overdue_penalty_amount',
                'max_amount' => 'overdue_penalty_max_amount',
                'scope' => 'overdue_penalty_scope',
                'basis' => 'overdue_penalty_basis',
                'grace_period_days' => 'overdue_grace_period_days',
            ] as $input => $field) {
                if (array_key_exists($input, $values)) {
                    $fields[$field] = $values[$input];
                }
            }
            $locked->fill($fields)->save();
            $this->recordActivity($locked, 'penalty_settings_updated', [
                'enabled' => (bool) $locked->overdue_penalty_enabled,
                'installments_inheriting' => $locked->installments()->whereNull('overdue_penalty_enabled')->count(),
                'reason' => (string) $values['reason'],
            ]);

            return $locked->fresh('installments');
        });
    }

    public function updateInstallmentPenalty(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        ?bool $enabled,
        string $reason,
    ): PaymentPlan {
        if (! $this->settings->isEnabledForCompany((int) $plan->company_id)
            || ! (bool) $this->settings->get((int) $plan->company_id, 'enable_overdue_penalties')) {
            throw new \InvalidArgumentException('Overdue penalties are disabled for this company.');
        }

        return DB::transaction(function () use ($plan, $installment, $enabled, $reason): PaymentPlan {
            $lockedPlan = PaymentPlan::query()
                ->where('company_id', $plan->company_id)
                ->whereKey($plan->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedInstallment = $lockedPlan->installments()
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedInstallment->overdue_penalty_enabled = $enabled;
            $lockedInstallment->save();
            $this->recordActivity($lockedPlan, 'installment_penalty_override_updated', [
                'installment_id' => (int) $lockedInstallment->id,
                'enabled' => $enabled,
                'inherits_plan' => $enabled === null,
                'reason' => $reason,
            ]);

            return $lockedPlan->fresh('installments');
        });
    }

    /**
     * @param  list<int>  $planIds
     * @param  array<string, mixed>  $values
     * @return list<PaymentPlan>
     */
    public function bulkUpdatePenaltySettings(array $planIds, array $values): array
    {
        return DB::transaction(function () use ($planIds, $values): array {
            $plans = PaymentPlan::query()
                ->where('company_id', request()->header('company'))
                ->whereIn('id', $planIds)
                ->whereIn('status', [PaymentPlan::STATUS_DRAFT, PaymentPlan::STATUS_ACTIVE])
                ->lockForUpdate()
                ->get();
            if ($plans->count() !== count(array_unique($planIds))) {
                throw new \InvalidArgumentException('One or more selected payment plans are unavailable.');
            }

            return $plans->map(fn (PaymentPlan $plan): PaymentPlan => $this->updatePenaltySettings($plan, $values))
                ->all();
        });
    }

    public function waivePenaltyCharge(PaymentPlan $plan, PaymentPlanCharge $charge, string $reason): PaymentPlan
    {
        return DB::transaction(function () use ($plan, $charge, $reason): PaymentPlan {
            $locked = $plan->charges()
                ->whereKey($charge->id)
                ->lockForUpdate()
                ->firstOrFail();
            if ($locked->waived_at !== null) {
                return $plan->fresh('installments');
            }
            if ($locked->released_at !== null) {
                throw new \InvalidArgumentException('Only unreleased penalty drafts can be waived.');
            }

            $locked->update([
                'waived_at' => now(),
                'waived_by' => auth()->id(),
                'waiver_reason' => $reason,
            ]);
            $this->recordActivity($plan, 'overdue_penalty_waived', [
                'charge_id' => (int) $locked->id,
                'reason' => $reason,
            ]);

            return $plan->fresh('installments');
        });
    }

    public function cancel(PaymentPlan $plan): PaymentPlan
    {
        return DB::transaction(function () use ($plan): PaymentPlan {
            $lockedPlan = PaymentPlan::query()
                ->where('company_id', $plan->company_id)
                ->whereKey($plan->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedPlan->isCompleted() || $lockedPlan->isCancelled()) {
                throw new \InvalidArgumentException('Cannot cancel a completed or already cancelled plan');
            }

            if (
                $lockedPlan->isActive()
                && ! (bool) $this->settings->get((int) $lockedPlan->company_id, 'allow_cancelling_active_plans')
            ) {
                throw new \InvalidArgumentException('Cancelling active plans is disabled for this company');
            }

            if ($this->balanceService->hasPayments($lockedPlan)) {
                throw new \InvalidArgumentException('Cannot cancel plan with recorded payments');
            }

            if ((int) $lockedPlan->down_payment_collected_amount > 0) {
                throw new \InvalidArgumentException('Cannot cancel plan after a down payment has been collected');
            }

            if ($lockedPlan->hasGeneratedInvoices()) {
                throw new \InvalidArgumentException('Cannot cancel plan with generated installment invoices');
            }

            $lockedPlan->status = PaymentPlan::STATUS_CANCELLED;
            $lockedPlan->cancelled_at = now();
            $lockedPlan->save();
            $this->recordActivity($lockedPlan, 'cancelled');

            return $lockedPlan;
        });
    }

    public function delete(PaymentPlan $plan): void
    {
        DB::transaction(function () use ($plan): void {
            $lockedPlan = PaymentPlan::query()
                ->where('company_id', $plan->company_id)
                ->whereKey($plan->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $this->canDelete($lockedPlan)) {
                throw new \InvalidArgumentException('Cannot delete payment plan with financial activity');
            }

            $this->recordActivity($lockedPlan, 'deleted');
            $lockedPlan->activities()->update([
                'payment_plan_id' => null,
                'payment_plan_reference' => $lockedPlan->reference,
            ]);
            $lockedPlan->installments()->delete();
            $lockedPlan->delete();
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

        if ((int) $plan->down_payment_collected_amount > 0) {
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
            $plan = $this->lockPlanForScheduleMutation($plan);
            $installment = $plan->installments()->whereKey($installment->id)->lockForUpdate()->firstOrFail();

            if ($plan->installments()->count() <= 1) {
                throw new \InvalidArgumentException('Cannot delete the only installment');
            }

            $target = $plan->installments()
                ->whereKeyNot($installment->id)
                ->lockForUpdate()
                ->orderByRaw('CASE WHEN installment_number > ? THEN 0 ELSE 1 END', [$installment->installment_number])
                ->orderBy('installment_number')
                ->firstOrFail();

            $target->amount = (int) $target->amount + (int) $installment->amount;
            $target->principal_amount = (int) $target->principal_amount + (int) $installment->principal_amount;
            $target->interest_amount = (int) $target->interest_amount + (int) $installment->interest_amount;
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

        return DB::transaction(function () use ($plan, $installmentIds, $dueDate): PaymentPlan {
            $plan = $this->lockPlanForScheduleMutation($plan);
            $installments = $plan->installments()
                ->whereIn('id', array_values(array_unique(array_map('intval', $installmentIds))))
                ->orderBy('installment_number')
                ->lockForUpdate()
                ->get();

            if ($installments->count() < 2) {
                throw new \InvalidArgumentException('Select at least two installments to merge');
            }

            $target = $installments->sortBy('installment_number')->first();
            $mergedIds = $installments->pluck('id')->map(fn ($id): int => (int) $id)->values()->all();
            $target->amount = $installments->sum('amount');
            $target->principal_amount = $installments->sum('principal_amount');
            $target->interest_amount = $installments->sum('interest_amount');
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
            $plan = $this->lockPlanForScheduleMutation($plan);
            $installment = $plan->installments()->whereKey($installment->id)->lockForUpdate()->firstOrFail();

            if (array_sum(array_map(fn (array $part): int => (int) $part['amount'], $parts)) !== (int) $installment->amount) {
                throw new \InvalidArgumentException('Split installment amounts must equal the original installment amount');
            }

            $originalId = (int) $installment->id;
            $installment->delete();

            foreach ($parts as $part) {
                PaymentPlanInstallment::create([
                    'company_id' => (int) $plan->company_id,
                    'payment_plan_id' => (int) $plan->id,
                    'installment_number' => 100000 + (int) $plan->installments()->count(),
                    'due_date' => $part['due_date'],
                    'amount' => (int) $part['amount'],
                    'principal_amount' => 0,
                    'interest_amount' => 0,
                ]);
            }

            $this->renumberInstallments($plan);
            $this->syncInstallmentComponents($plan);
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

        return DB::transaction(function () use ($plan, $updates): PaymentPlan {
            $plan = $this->lockPlanForScheduleMutation($plan);
            $installments = $this->scheduleInstallmentsByIds(
                $plan,
                array_map(fn (array $update): int => (int) $update['id'], $updates),
            )->keyBy('id');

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
            $plan = $this->lockPlanForScheduleMutation($plan);

            if ($plan->schedule_type !== PaymentPlan::SCHEDULE_AUTOMATIC) {
                throw new \InvalidArgumentException('Only automatic schedules can be recalculated');
            }

            $schedule = $this->scheduleService->generateAutomaticSchedule(
                (int) $plan->financed_total,
                (int) $plan->installment_count,
                (string) $plan->frequency,
                $plan->first_due_date?->format('Y-m-d') ?? now()->toDateString(),
                $plan->frequency_interval_days,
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

    /**
     * Keep the source invoice and its generated installment invoices in sync
     * when any linked invoice becomes fully paid. This mirrors invoice status
     * only; it never creates or reallocates a payment.
     */
    public function synchronizePaidInvoice(Invoice $invoice): void
    {
        if ($invoice->paid_status !== Invoice::STATUS_PAID) {
            return;
        }

        $planIds = PaymentPlan::query()
            ->where('company_id', $invoice->company_id)
            ->where('original_invoice_id', $invoice->id)
            ->whereIn('status', [PaymentPlan::STATUS_ACTIVE, PaymentPlan::STATUS_COMPLETED])
            ->pluck('id')
            ->all();
        $childPlanId = PaymentPlanInstallment::query()
            ->where('company_id', $invoice->company_id)
            ->where('invoice_id', $invoice->id)
            ->value('payment_plan_id');
        if ($childPlanId !== null) {
            $planIds[] = (int) $childPlanId;
        }

        foreach (array_unique($planIds) as $planId) {
            DB::transaction(function () use ($invoice, $planId): void {
                $plan = PaymentPlan::query()
                    ->where('company_id', $invoice->company_id)
                    ->whereKey($planId)
                    ->lockForUpdate()
                    ->first();
                if ($plan === null || ! in_array($plan->status, [
                    PaymentPlan::STATUS_ACTIVE,
                    PaymentPlan::STATUS_COMPLETED,
                ], true)) {
                    return;
                }

                $installments = $plan->installments()
                    ->orderBy('installment_number')
                    ->get();
                $invoiceIsSource = (int) $plan->original_invoice_id === (int) $invoice->id;

                if ($invoiceIsSource) {
                    $childInvoiceIds = $installments
                        ->pluck('invoice_id')
                        ->filter()
                        ->map(fn ($id): int => (int) $id)
                        ->unique()
                        ->values();
                    $childInvoices = $childInvoiceIds->isEmpty()
                        ? collect()
                        : Invoice::query()
                            ->where('company_id', $plan->company_id)
                            ->whereIn('id', $childInvoiceIds)
                            ->lockForUpdate()
                            ->get()
                            ->keyBy('id');

                    foreach ($installments as $installment) {
                        if ($installment->invoice_id === null) {
                            continue;
                        }

                        $childInvoice = $childInvoices->get((int) $installment->invoice_id);
                        if ($childInvoice !== null) {
                            $this->markInvoicePaid($childInvoice);
                        }
                    }
                } else {
                    $allInstallmentsPaid = $this->allInstallmentsSettled($plan, $installments);

                    if ($allInstallmentsPaid) {
                        $sourceInvoice = Invoice::query()
                            ->where('company_id', $plan->company_id)
                            ->whereKey($plan->original_invoice_id)
                            ->lockForUpdate()
                            ->first();
                        if ($sourceInvoice !== null) {
                            $this->markInvoicePaid($sourceInvoice);
                        }
                    }
                }

                $allInstallmentsPaid = $this->allInstallmentsSettled($plan, $installments);

                if ($invoiceIsSource || $allInstallmentsPaid) {
                    $plan->down_payment_collected_amount = (int) $plan->down_payment_amount;
                    $plan->requires_reconciliation_review = false;
                    $plan->reconciliation_reason = null;
                    $plan->status = PaymentPlan::STATUS_COMPLETED;
                    $plan->save();
                    $this->recordActivity($plan, 'linked_invoices_settled', [
                        'trigger_invoice_id' => (int) $invoice->id,
                        'settled_by' => $invoiceIsSource ? 'source_invoice' : 'installment_invoices',
                    ]);
                }
            });
        }
    }

    /**
     * Repair settlement mirrors for plans that were paid before the invoice
     * update listener was installed. This is safe to run repeatedly.
     */
    public function synchronizeExistingSettlements(PaymentPlan $plan): PaymentPlan
    {
        if (! in_array($plan->status, [
            PaymentPlan::STATUS_ACTIVE,
            PaymentPlan::STATUS_COMPLETED,
        ], true)) {
            return $plan;
        }

        $sourceInvoice = Invoice::query()
            ->where('company_id', $plan->company_id)
            ->whereKey($plan->original_invoice_id)
            ->first();
        if ($sourceInvoice?->paid_status === Invoice::STATUS_PAID) {
            $this->synchronizePaidInvoice($sourceInvoice);

            return $plan->fresh('installments');
        }

        $invoiceIds = $plan->installments()
            ->whereNotNull('invoice_id')
            ->pluck('invoice_id');
        $paidInvoices = Invoice::query()
            ->where('company_id', $plan->company_id)
            ->whereIn('id', $invoiceIds)
            ->where('paid_status', Invoice::STATUS_PAID)
            ->get();
        foreach ($paidInvoices as $paidInvoice) {
            $this->synchronizePaidInvoice($paidInvoice);
        }

        return $plan->fresh('installments');
    }

    private function markInvoicePaid(Invoice $invoice): void
    {
        if (
            $invoice->paid_status === Invoice::STATUS_PAID
            && (int) $invoice->due_amount === 0
        ) {
            return;
        }

        $invoice->forceFill([
            'due_amount' => 0,
            'base_due_amount' => 0,
            'status' => Invoice::STATUS_COMPLETED,
            'paid_status' => Invoice::STATUS_PAID,
            'overdue' => false,
        ])->saveQuietly();
    }

    /**
     * Treat an installment as settled only when its host invoice reports both
     * paid status and no outstanding balance. This keeps a stale paid flag from
     * completing a plan or closing its source invoice.
     *
     * @param  Collection<int, PaymentPlanInstallment>  $installments
     */
    private function allInstallmentsSettled(PaymentPlan $plan, Collection $installments): bool
    {
        $invoiceIds = $installments
            ->pluck('invoice_id')
            ->filter()
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values();

        return $installments->isNotEmpty()
            && $invoiceIds->count() === $installments->count()
            && Invoice::query()
                ->where('company_id', $plan->company_id)
                ->whereIn('id', $invoiceIds)
                ->where('paid_status', Invoice::STATUS_PAID)
                ->where('due_amount', '<=', 0)
                ->count() === $installments->count();
    }

    public function checkAndUpdateCompletion(PaymentPlan $plan): PaymentPlan
    {
        $status = $this->reconciliation->status($plan);

        if ($status['requires_review']) {
            $this->reconciliation->markForReview($plan, (string) $status['reason']);

            return $plan;
        }

        if (
            $plan->isActive()
            && $this->balanceService->checkCompletion($plan)
            && $this->charges->outstandingCharges($plan) === []
        ) {
            $plan->status = PaymentPlan::STATUS_COMPLETED;
            $plan->save();
        }

        return $plan;
    }

    private function createInstallments(PaymentPlan $plan, array $schedule, int $companyId): void
    {
        $components = $this->installmentComponents(
            $schedule,
            $this->planPrincipalAmount($plan),
            (int) $plan->interest_amount,
            0,
        );

        foreach ($schedule as $index => $installmentData) {
            $isArray = is_array($installmentData);

            PaymentPlanInstallment::create([
                'company_id' => $companyId,
                'payment_plan_id' => $plan->id,
                'installment_number' => $isArray ? $index + 1 : $installmentData->installmentNumber,
                'due_date' => $isArray ? $installmentData['due_date'] : $installmentData->dueDate,
                'amount' => $isArray ? $installmentData['amount'] : $installmentData->amount,
                'principal_amount' => $components[$index]['principal_amount'],
                'interest_amount' => $components[$index]['interest_amount'],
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
            $originalInvoice = $this->invoiceReader->getInvoiceForUpdate(
                (int) $plan->company_id,
                (int) $plan->original_invoice_id
            );
            if (! $originalInvoice) {
                throw new \InvalidArgumentException('Original invoice not found');
            }

            $this->assertSourceInvoiceSnapshotIsCurrent($plan, $originalInvoice);

            $originalAmount = (int) $plan->original_amount;
            $this->validateCompanyGuardrails(
                $data,
                $originalAmount,
                (int) $originalInvoice['due_amount'],
                $plan,
            );
            $remainingDownPayment = max(
                0,
                $data->downPaymentAmount - (int) $plan->down_payment_collected_amount,
            );
            $financedAmount = (int) $plan->outstanding_amount - $remainingDownPayment;
            if ($financedAmount < 0) {
                throw new \InvalidArgumentException('Down payment cannot exceed outstanding amount');
            }
            $this->interestService->validateInterest(
                $data->interestType,
                $data->interestRate,
                $data->interestAmount,
            );
            $interestAmount = $financedAmount > 0
                ? $this->interestService->calculateInterest(
                    $financedAmount,
                    $data->interestType,
                    $data->interestRate,
                    $data->interestAmount,
                )
                : 0;
            $financedTotal = $financedAmount + $interestAmount;
            $installmentCount = $financedTotal > 0 ? $data->installmentCount : 0;

            $plan->reference = $data->reference;
            $plan->original_amount = $originalAmount;
            $plan->interest_type = $data->interestType;
            $plan->interest_rate = $data->interestRate;
            $plan->interest_amount = $interestAmount;
            $plan->plan_principal_amount = $financedAmount;
            $plan->financed_amount = $financedAmount;
            $plan->financed_total = $financedTotal;
            $plan->down_payment_amount = $data->downPaymentAmount;
            $plan->down_payment_collected_amount = min(
                (int) $plan->down_payment_collected_amount,
                $data->downPaymentAmount,
            );
            $plan->schedule_type = $data->scheduleType;
            $plan->invoice_generation_mode = $data->invoiceGenerationMode;
            $plan->installment_count = $installmentCount;
            $plan->frequency = $financedTotal > 0 ? $data->frequency : null;
            $plan->frequency_interval_days = $financedTotal > 0
                && $data->frequency === PaymentPlanScheduleService::FREQUENCY_DAYS
                ? $data->frequencyIntervalDays
                : null;
            $schedule = [];

            if ($data->scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC && $financedTotal > 0) {
                $schedule = $this->scheduleService->generateAutomaticSchedule(
                    $financedTotal,
                    $installmentCount,
                    $data->frequency,
                    $data->firstDueDate,
                    $data->frequencyIntervalDays,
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
            && (int) $plan->down_payment_collected_amount === 0
            && ! $plan->hasGeneratedInvoices()
        ) {
            return true;
        }

        return false;
    }

    public function reconcileActivePlan(PaymentPlan $plan, ?array $installments = null): PaymentPlan
    {
        $initialReconciliation = $this->reconciliation->status($plan);
        if ($initialReconciliation['requires_review']) {
            $this->reconciliation->markForReview($plan, (string) $initialReconciliation['reason']);
        }

        return DB::transaction(function () use ($plan, $installments): PaymentPlan {
            $lockedPlan = PaymentPlan::query()->whereKey($plan->id)->lockForUpdate()->firstOrFail();

            if (! $lockedPlan->isDraft() && ! $lockedPlan->isActive()) {
                throw ValidationException::withMessages([
                    'reconciliation' => 'Only draft or active payment plans can be reconciled.',
                ]);
            }

            if ($lockedPlan->hasGeneratedInvoices()) {
                throw ValidationException::withMessages([
                    'reconciliation' => 'A plan with generated installment invoices cannot be automatically reconciled.',
                ]);
            }

            $sourceInvoice = $this->invoiceReader->getInvoiceForUpdate(
                (int) $lockedPlan->company_id,
                (int) $lockedPlan->original_invoice_id,
            );
            $status = $this->reconciliation->status($lockedPlan, $sourceInvoice);

            if (! $status['requires_review']) {
                return $lockedPlan->fresh('installments');
            }

            if ($status['reason'] !== 'source_invoice_balance_changed') {
                $this->reconciliation->markForReview($lockedPlan, (string) $status['reason']);

                throw ValidationException::withMessages([
                    'reconciliation' => 'This plan cannot be reconciled automatically because the source invoice identity changed.',
                ]);
            }

            $expectedDueAmount = (int) $status['expected_source_due_amount'];
            $currentDueAmount = (int) $status['current_source_due_amount'];
            if ($currentDueAmount > $expectedDueAmount) {
                $this->reconciliation->markForReview($lockedPlan, 'source_invoice_balance_increased');

                throw ValidationException::withMessages([
                    'reconciliation' => 'The source invoice balance increased and requires administrator review.',
                ]);
            }

            if ($lockedPlan->isDraft()) {
                return $this->reconcileDraftPlan(
                    $lockedPlan,
                    $sourceInvoice,
                    $installments,
                );
            }

            $lockedInstallments = PaymentPlanInstallment::query()
                ->where('payment_plan_id', $lockedPlan->id)
                ->lockForUpdate()
                ->orderBy('installment_number')
                ->get();
            $paidSinceSnapshot = max(0, (int) $lockedPlan->outstanding_amount - $currentDueAmount);
            $collectedDownPayment = min(
                (int) $lockedPlan->down_payment_amount,
                (int) $lockedPlan->down_payment_collected_amount + $paidSinceSnapshot,
            );
            $newCollectionTarget = max(
                0,
                $currentDueAmount - ((int) $lockedPlan->down_payment_amount - $collectedDownPayment),
            );
            $newInterestAmount = $newCollectionTarget > 0
                ? $this->interestService->calculateInterest(
                    $newCollectionTarget,
                    (string) $lockedPlan->interest_type,
                    (int) $lockedPlan->interest_rate,
                    (int) $lockedPlan->interest_amount,
                )
                : 0;
            $newFinancedTotal = $newCollectionTarget + $newInterestAmount;

            if ($installments === null) {
                if ($lockedPlan->schedule_type !== PaymentPlan::SCHEDULE_AUTOMATIC) {
                    throw ValidationException::withMessages([
                        'installments' => 'Manual schedules require revised installment amounts for reconciliation.',
                    ]);
                }

                $this->reduceAutomaticSchedule(
                    $lockedInstallments,
                    (int) $lockedPlan->financed_total - $newFinancedTotal,
                );
            } else {
                $this->applyManualReconciledSchedule(
                    $lockedInstallments,
                    $installments,
                    $newFinancedTotal,
                );
            }

            $lockedPlan->already_paid_amount = max(0, (int) $lockedPlan->original_amount - $currentDueAmount);
            $lockedPlan->outstanding_amount = $currentDueAmount;
            $lockedPlan->down_payment_collected_amount = $collectedDownPayment;
            $lockedPlan->plan_principal_amount = $newCollectionTarget;
            $lockedPlan->financed_amount = $newCollectionTarget;
            $lockedPlan->interest_amount = $newInterestAmount;
            $lockedPlan->financed_total = $newFinancedTotal;
            $lockedPlan->requires_reconciliation_review = false;
            $lockedPlan->reconciliation_reason = null;
            $this->syncScheduleSummary($lockedPlan);
            $this->syncInstallmentComponents($lockedPlan);
            $lockedPlan->save();
            $this->recordActivity($lockedPlan, 'source_invoice_reconciled', [
                'source_invoice_due_amount' => $currentDueAmount,
            ]);
            $this->checkAndUpdateCompletion($lockedPlan);

            return $lockedPlan->fresh('installments');
        });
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

    private function lockPlanForScheduleMutation(PaymentPlan $plan): PaymentPlan
    {
        $lockedPlan = PaymentPlan::query()
            ->where('company_id', $plan->company_id)
            ->whereKey($plan->id)
            ->lockForUpdate()
            ->firstOrFail();

        $this->guardScheduleMutation($lockedPlan);

        return $lockedPlan;
    }

    private function scheduleInstallmentsByIds(PaymentPlan $plan, array $ids)
    {
        $ids = array_values(array_unique(array_map('intval', $ids)));
        $installments = $plan->installments()
            ->whereIn('id', $ids)
            ->orderBy('installment_number')
            ->get();

        if ($installments->count() !== count($ids)) {
            throw new \InvalidArgumentException('Every selected installment must belong to the plan');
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

    private function syncInstallmentComponents(PaymentPlan $plan): void
    {
        $installments = $plan->installments()
            ->orderBy('installment_number')
            ->get();
        $components = $this->installmentComponents(
            $installments->map(fn (PaymentPlanInstallment $installment): array => [
                'amount' => (int) $installment->amount,
            ])->all(),
            $this->planPrincipalAmount($plan),
            (int) $plan->interest_amount,
            0,
        );

        foreach ($installments as $index => $installment) {
            $installment->principal_amount = $components[$index]['principal_amount'];
            $installment->interest_amount = $components[$index]['interest_amount'];
            $installment->save();
        }
    }

    /**
     * @param  array<string, mixed>  $sourceInvoice
     * @param  list<array{id:int, amount:int}>|null  $installments
     */
    private function reconcileDraftPlan(
        PaymentPlan $plan,
        array $sourceInvoice,
        ?array $installments,
    ): PaymentPlan {
        if (
            (int) $sourceInvoice['total'] !== (int) $plan->original_amount
            || (int) $sourceInvoice['customer_id'] !== (int) $plan->customer_id
            || (
                $plan->source_currency_id !== null
                && (int) $sourceInvoice['currency_id'] !== (int) $plan->source_currency_id
            )
        ) {
            $this->reconciliation->markForReview($plan, 'source_invoice_identity_changed');

            throw ValidationException::withMessages([
                'reconciliation' => 'The source invoice identity changed. Create a new payment plan draft.',
            ]);
        }

        $originalAmount = (int) $sourceInvoice['total'];
        $currentDueAmount = (int) $sourceInvoice['due_amount'];
        $alreadyPaidAmount = max(0, $originalAmount - $currentDueAmount);
        $paidSinceSnapshot = max(0, (int) $plan->outstanding_amount - $currentDueAmount);
        $collectedDownPayment = min(
            (int) $plan->down_payment_amount,
            (int) $plan->down_payment_collected_amount + $paidSinceSnapshot,
        );
        $financedAmount = max(
            0,
            $currentDueAmount - ((int) $plan->down_payment_amount - $collectedDownPayment),
        );
        $interestAmount = $financedAmount > 0
            ? $this->interestService->calculateInterest(
                $financedAmount,
                (string) $plan->interest_type,
                (int) $plan->interest_rate,
                (int) $plan->interest_amount,
            )
            : 0;
        $financedTotal = $financedAmount + $interestAmount;
        $lockedInstallments = PaymentPlanInstallment::query()
            ->where('payment_plan_id', $plan->id)
            ->lockForUpdate()
            ->orderBy('installment_number')
            ->get();
        $previousOutstandingAmount = (int) $plan->outstanding_amount;

        $plan->already_paid_amount = $alreadyPaidAmount;
        $plan->outstanding_amount = $currentDueAmount;
        $plan->down_payment_collected_amount = $collectedDownPayment;
        $plan->plan_principal_amount = $financedAmount;
        $plan->financed_amount = $financedAmount;
        $plan->interest_amount = $interestAmount;
        $plan->financed_total = $financedTotal;
        $plan->requires_reconciliation_review = false;
        $plan->reconciliation_reason = null;

        if ($plan->schedule_type === PaymentPlan::SCHEDULE_AUTOMATIC) {
            $schedule = $financedTotal > 0
                ? $this->scheduleService->generateAutomaticSchedule(
                    $financedTotal,
                    (int) $plan->installment_count,
                    (string) $plan->frequency,
                    $plan->first_due_date?->format('Y-m-d') ?? now()->toDateString(),
                    $plan->frequency_interval_days,
                )
                : [];

            $plan->installments()->delete();
            $this->createInstallments($plan, $schedule, (int) $plan->company_id);
        } else {
            if ($installments === null) {
                throw ValidationException::withMessages([
                    'installments' => 'Manual drafts require revised installment amounts for reconciliation.',
                ]);
            }

            $this->applyManualReconciledSchedule(
                $lockedInstallments,
                $installments,
                $financedTotal,
            );
            $this->renumberInstallments($plan);
        }

        $this->syncScheduleSummary($plan);
        $this->syncInstallmentComponents($plan);
        $plan->save();
        $this->recordActivity($plan, 'draft_source_invoice_reconciled', [
            'previous_outstanding_amount' => $previousOutstandingAmount,
            'outstanding_amount' => $currentDueAmount,
            'already_paid_amount' => $alreadyPaidAmount,
        ]);

        return $plan->fresh('installments');
    }

    /**
     * @param  Collection<int, PaymentPlanInstallment>  $installments
     */
    private function reduceAutomaticSchedule($installments, int $amountToReduce): void
    {
        if ($amountToReduce < 1) {
            return;
        }

        foreach ($installments->sortByDesc('installment_number') as $installment) {
            $reduction = min($amountToReduce, (int) $installment->amount);

            if ($reduction === 0) {
                continue;
            }

            $installment->amount = (int) $installment->amount - $reduction;
            $amountToReduce -= $reduction;

            if ((int) $installment->amount === 0) {
                $installment->delete();
            } else {
                $installment->save();
            }

            if ($amountToReduce === 0) {
                return;
            }
        }

        throw ValidationException::withMessages([
            'installments' => 'The remaining schedule cannot be reduced to the revised payment plan total.',
        ]);
    }

    /**
     * @param  Collection<int, PaymentPlanInstallment>  $installments
     * @param  list<array{id:int, amount:int}>  $revisedInstallments
     */
    private function applyManualReconciledSchedule(
        $installments,
        array $revisedInstallments,
        int $collectionTargetAmount,
    ): void {
        $proposedAmounts = collect($revisedInstallments)
            ->mapWithKeys(fn (array $installment): array => [(int) $installment['id'] => (int) $installment['amount']]);
        $existingIds = $installments->pluck('id')->map(fn ($id): int => (int) $id)->sort()->values()->all();

        if ($proposedAmounts->keys()->sort()->values()->all() !== $existingIds) {
            throw ValidationException::withMessages([
                'installments' => 'Every existing installment must be included in the reconciled schedule.',
            ]);
        }

        if ($proposedAmounts->sum() !== $collectionTargetAmount) {
            throw ValidationException::withMessages([
                'installments' => 'Reconciled installment amounts must equal the revised payment plan total.',
            ]);
        }

        foreach ($installments as $installment) {
            $amount = (int) $proposedAmounts[(int) $installment->id];

            if ($amount === 0) {
                $installment->delete();
            } else {
                $installment->amount = $amount;
                $installment->save();
            }
        }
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
        int $outstandingAmount,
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
            || $data->interestRate !== (int) $existingPlan->interest_rate
            || $data->interestAmount !== (int) $existingPlan->interest_amount;
        $installmentCountChanged = $existingPlan === null
            || $data->installmentCount !== (int) $existingPlan->installment_count;
        $frequencyChanged = $existingPlan === null
            || $data->frequency !== $existingPlan->frequency;
        $frequencyIntervalChanged = $existingPlan === null
            || $data->frequencyIntervalDays !== $existingPlan->frequency_interval_days;

        $this->scheduleService->validateFrequencyInterval(
            (string) $data->frequency,
            $data->frequencyIntervalDays,
        );

        $remainingDownPayment = max(
            0,
            $data->downPaymentAmount - (int) ($existingPlan?->down_payment_collected_amount ?? 0),
        );
        $effectiveDownPayment = ($originalAmount - $outstandingAmount) + $remainingDownPayment;

        if ($effectiveDownPayment < $minimumDownPayment) {
            throw new \InvalidArgumentException('The source payments and additional down payment are below the company minimum down payment.');
        }

        if ($downPaymentChanged && $settings['require_down_payment'] && $effectiveDownPayment <= 0) {
            throw new \InvalidArgumentException('A down payment is required for this company.');
        }

        if ($remainingDownPayment > $outstandingAmount) {
            throw new \InvalidArgumentException('Additional down payment cannot exceed outstanding amount.');
        }

        if ($interestChanged && ! in_array($data->interestType, $settings['allowed_interest_types'], true)) {
            throw new \InvalidArgumentException('The selected interest type is not allowed for this company.');
        }

        if (
            $interestChanged
            && $data->interestType === PaymentPlan::INTEREST_PERCENTAGE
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
            $frequencyIntervalChanged
            && $data->frequency === PaymentPlanScheduleService::FREQUENCY_DAYS
            && ($data->frequencyIntervalDays === null || $data->frequencyIntervalDays < 1)
        ) {
            throw new \InvalidArgumentException('A days frequency requires a positive interval.');
        }

        if (
            $data->scheduleType !== $existingPlan?->schedule_type
            && ! in_array($data->scheduleType, $settings['allowed_schedule_modes'], true)
        ) {
            throw new \InvalidArgumentException('The selected schedule mode is not allowed for this company.');
        }

        if (
            $data->invoiceGenerationMode !== $existingPlan?->invoice_generation_mode
            && ! in_array($data->invoiceGenerationMode, $settings['allowed_invoice_relationship_modes'], true)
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

    private function installmentComponents(
        array $schedule,
        int $principalTotal,
        int $interestTotal,
        int $initialPrincipalAmount,
    ): array {
        $components = [];
        $remainingPrincipal = $principalTotal;
        $remainingInterest = $interestTotal;
        $remainingAmount = $principalTotal + $interestTotal;

        foreach ($schedule as $index => $installment) {
            $amount = (int) (is_array($installment) ? $installment['amount'] : $installment->amount);
            if ($index === 0 && $initialPrincipalAmount > 0) {
                $principal = $initialPrincipalAmount;
                $interest = 0;
            } elseif ($remainingAmount === $amount) {
                $principal = $remainingPrincipal;
                $interest = $remainingInterest;
            } else {
                $principal = min(
                    $remainingPrincipal,
                    (int) round($amount * $remainingPrincipal / max(1, $remainingAmount)),
                );
                $interest = $amount - $principal;

                if ($interest > $remainingInterest) {
                    $interest = $remainingInterest;
                    $principal = $amount - $interest;
                }
            }

            $components[] = [
                'principal_amount' => $principal,
                'interest_amount' => $interest,
            ];
            $remainingPrincipal -= $principal;
            $remainingInterest -= $interest;
            $remainingAmount -= $amount;
        }

        if ($remainingPrincipal !== 0 || $remainingInterest !== 0) {
            throw new \LogicException('Installment components do not match the payment plan totals.');
        }

        return $components;
    }

    private function planPrincipalAmount(PaymentPlan $plan): int
    {
        if ((int) $plan->plan_principal_amount > 0) {
            return (int) $plan->plan_principal_amount;
        }

        if ((int) $plan->financed_amount > 0) {
            return (int) $plan->financed_amount;
        }

        return max(0, (int) $plan->financed_total - (int) $plan->interest_amount);
    }

    /**
     * @param  array<string, mixed>|null  $invoice
     */
    private function assertSourceInvoiceSnapshotIsCurrent(PaymentPlan $plan, ?array $invoice = null): void
    {
        $invoice ??= $this->invoiceReader->getInvoiceForUpdate(
            (int) $plan->company_id,
            (int) $plan->original_invoice_id,
        );

        if ((int) $plan->outstanding_amount === 0 && $plan->source_currency_id === null) {
            return;
        }

        if (
            $invoice === null
            || (int) $invoice['total'] !== (int) $plan->original_amount
            || (int) $invoice['due_amount'] !== (int) $plan->outstanding_amount
            || (int) $invoice['customer_id'] !== (int) $plan->customer_id
            || (
                $plan->source_currency_id !== null
                && (int) $invoice['currency_id'] !== (int) $plan->source_currency_id
            )
        ) {
            throw new \InvalidArgumentException(
                'Source invoice changed after this plan was drafted and must be reconciled before confirmation or editing.',
            );
        }
    }
}
