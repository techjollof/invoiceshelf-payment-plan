<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Sales\Models\Invoice;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\QueryException;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

final class PaymentPlanChargeService
{
    public function __construct(
        private readonly InvoiceCreator $invoices,
        private readonly InvoiceReader $invoiceReader,
        private readonly PaymentPlanBalanceService $balances,
        private readonly PaymentPlanSettingsService $settings,
        private readonly PaymentPlanPenaltyDeliveryService $deliveries,
    ) {}

    /**
     * @return list<PaymentPlanCharge>
     */
    public function assessOverduePenalties(PaymentPlan $plan): array
    {
        if (
            ! $plan->isActive()
            || ! $this->settings->isEnabledForCompany((int) $plan->company_id)
            || ! (bool) $this->settings->get((int) $plan->company_id, 'enable_overdue_penalties')
            || $plan->overdue_penalty_type === PaymentPlan::OVERDUE_PENALTY_NONE
        ) {
            return [];
        }

        $created = [];
        $statuses = $this->balances->getInstallmentStatuses($plan);

        $eligibleStatuses = array_values(array_filter($statuses, function (array $status) use ($plan): bool {
            $installment = $plan->installments->firstWhere('id', $status['id']);

            return $installment !== null
                && $installment->effectivePenaltyEnabled($plan)
                && $status['is_overdue']
                && (int) $status['outstanding_amount'] > 0;
        }));

        if ($plan->overdue_penalty_scope === PaymentPlan::OVERDUE_PENALTY_REMAINING_BALANCE) {
            if ($eligibleStatuses === []) {
                return [];
            }

            $basis = $this->remainingPenaltyBasis($plan, $eligibleStatuses);
            $charge = $this->createPenalty(
                $plan,
                null,
                $basis,
                'overdue:remaining-balance',
                'Overdue payment penalty on the remaining payment-plan balance',
            );

            return $charge === null ? [] : [$charge];
        }

        foreach ($eligibleStatuses as $status) {
            $installment = $plan->installments->firstWhere('id', $status['id']);
            if ($installment === null) {
                continue;
            }

            $charge = $this->createPenalty(
                $plan,
                $installment,
                $this->installmentPenaltyBasis($plan, $installment, (int) $status['outstanding_amount']),
                'overdue:installment:'.$installment->id,
                sprintf('Overdue payment penalty for payment-plan installment %d', $installment->installment_number),
            );
            if ($charge !== null) {
                $created[] = $charge;
            }
        }

        return $created;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function outstandingCharges(PaymentPlan $plan): array
    {
        return array_values(array_filter(
            $this->charges($plan),
            fn (array $charge): bool => ! $charge['is_pending_draft']
                && (int) $charge['outstanding_amount'] > 0,
        ));
    }

    /**
     * @return array{count:int, amount:int}
     */
    public function pendingDrafts(PaymentPlan $plan): array
    {
        $drafts = array_filter(
            $this->charges($plan),
            fn (array $charge): bool => $charge['is_pending_draft'],
        );

        return [
            'count' => count($drafts),
            'amount' => array_sum(array_column($drafts, 'outstanding_amount')),
        ];
    }

    /**
     * @return array<int, array{
     *     charge:PaymentPlanCharge,
     *     invoice:array<string, mixed>,
     *     paid_amount:int,
     *     outstanding_amount:int,
     *     is_pending_draft:bool
     * }>
     */
    public function charges(PaymentPlan $plan): array
    {
        $charges = $plan->charges()
            ->with(['installment', 'deliveries'])
            ->orderBy('id')
            ->get();
        $invoices = $this->invoiceReader->getInvoicesByIds(
            (int) $plan->company_id,
            $charges->pluck('invoice_id')->map(fn ($id): int => (int) $id)->all(),
        );

        return $charges
            ->map(function (PaymentPlanCharge $charge) use ($invoices): ?array {
                $invoice = $invoices[(int) $charge->invoice_id] ?? null;
                if ($invoice === null) {
                    return null;
                }

                return [
                    'charge' => $charge,
                    'invoice' => $invoice,
                    'paid_amount' => max(0, (int) $invoice['total'] - (int) $invoice['due_amount']),
                    'outstanding_amount' => (int) $invoice['due_amount'],
                    'is_pending_draft' => $invoice['status'] === Invoice::STATUS_DRAFT
                        && $charge->released_at === null
                        && $charge->waived_at === null,
                ];
            })
            ->filter()
            ->values()
            ->all();
    }

    private function createPenalty(
        PaymentPlan $plan,
        ?PaymentPlanInstallment $installment,
        int $basisAmount,
        string $key,
        string $description,
    ): ?PaymentPlanCharge {
        if ($basisAmount < 1) {
            return null;
        }

        $amount = $plan->overdue_penalty_type === PaymentPlan::OVERDUE_PENALTY_PERCENTAGE
            ? (int) round($basisAmount * (int) $plan->overdue_penalty_rate / 10000)
            : (int) $plan->overdue_penalty_amount;
        if ((int) $plan->overdue_penalty_max_amount > 0) {
            $amount = min($amount, (int) $plan->overdue_penalty_max_amount);
        }

        if ($amount < 1) {
            return null;
        }

        return $this->createCharge(
            $plan,
            $installment,
            PaymentPlanCharge::TYPE_OVERDUE_PENALTY,
            $amount,
            $basisAmount,
            $plan->overdue_penalty_type === PaymentPlan::OVERDUE_PENALTY_PERCENTAGE
                ? (int) $plan->overdue_penalty_rate
                : 0,
            $key,
            $description,
        );
    }

    private function createCharge(
        PaymentPlan $plan,
        ?PaymentPlanInstallment $installment,
        string $type,
        int $amount,
        int $basisAmount,
        int $rate,
        string $key,
        string $description,
    ): ?PaymentPlanCharge {
        try {
            $charge = DB::transaction(function () use (
            $plan,
            $installment,
            $type,
            $amount,
            $basisAmount,
            $rate,
            $key,
            $description,
            ): ?PaymentPlanCharge {
            $lockedPlan = PaymentPlan::query()
                ->where('company_id', $plan->company_id)
                ->whereKey($plan->id)
                ->lockForUpdate()
                ->firstOrFail();

            $existingCharge = $lockedPlan->charges()->where('idempotency_key', $key)->first();
            if ($existingCharge !== null) {
                return null;
            }

            $sourceInvoice = $this->invoiceReader->getInvoice(
                (int) $plan->company_id,
                (int) $plan->original_invoice_id,
            );
            if ($sourceInvoice === null) {
                throw new \RuntimeException('Original invoice not found while creating a payment plan charge.');
            }

            $today = CarbonImmutable::today()->format('Y-m-d');
            $invoiceStatus = (string) $this->settings->get(
                (int) $plan->company_id,
                'penalty_invoice_status',
            );
            $scopeLabel = $installment === null
                ? 'Remaining Balance'
                : 'Installment '.$installment->installment_number;
            $invoice = $this->invoices->createCharge([
                'company_id' => (int) $plan->company_id,
                'customer_id' => (int) $plan->customer_id,
                'currency_id' => (int) $sourceInvoice['currency_id'],
                'exchange_rate' => (float) ($sourceInvoice['exchange_rate'] ?: 1),
                'amount' => $amount,
                'invoice_date' => $today,
                'due_date' => $today,
                'reference' => substr($plan->reference.'-LATE-FEE-'.str_replace(':', '-', $key), 0, 255),
                'item_name' => 'Payment Plan Overdue Penalty - '.$scopeLabel,
                'description' => $description.' (Plan '.$plan->reference.')',
                'related_invoice_id' => (int) $plan->original_invoice_id,
                'status' => $invoiceStatus,
            ]);

            return PaymentPlanCharge::create([
                'company_id' => (int) $plan->company_id,
                'payment_plan_id' => (int) $plan->id,
                'payment_plan_installment_id' => $installment?->id,
                'invoice_id' => $invoice['id'],
                'type' => $type,
                'amount' => $amount,
                'basis_amount' => $basisAmount,
                'rate' => $rate,
                'idempotency_key' => $key,
                'assessed_on' => $today,
                'invoice_status' => $invoiceStatus,
                'released_at' => $invoiceStatus === 'sent' ? now() : null,
            ]);
            });
        } catch (QueryException $exception) {
            if (! $plan->charges()->where('idempotency_key', $key)->exists()) {
                throw $exception;
            }

            return null;
        }

        if ($charge !== null && $charge->invoice_status === 'sent') {
            $this->deliveries->queue($charge);
        }

        return $charge;
    }

    /**
     * @param  list<array<string, mixed>>  $statuses
     */
    private function remainingPenaltyBasis(PaymentPlan $plan, array $statuses): int
    {
        if ($plan->overdue_penalty_basis !== PaymentPlan::OVERDUE_PENALTY_BASIS_PRINCIPAL_ONLY) {
            return (int) $this->balances->calculateFinancialProgress($plan)['outstanding'];
        }

        return array_sum(array_map(function (array $status) use ($plan): int {
            $installment = $plan->installments->firstWhere('id', $status['id']);

            return $installment === null
                ? 0
                : $this->installmentPenaltyBasis($plan, $installment, (int) $status['outstanding_amount']);
        }, $statuses));
    }

    private function installmentPenaltyBasis(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        int $outstandingAmount,
    ): int {
        if ($installment->amount < 1 || $installment->principal_amount < 1) {
            return max(0, $outstandingAmount);
        }

        if ($plan->overdue_penalty_basis !== PaymentPlan::OVERDUE_PENALTY_BASIS_PRINCIPAL_ONLY) {
            return max(0, $outstandingAmount);
        }

        return min(
            (int) $installment->principal_amount,
            max(0, (int) round($outstandingAmount * $installment->principal_amount / $installment->amount)),
        );
    }
}
