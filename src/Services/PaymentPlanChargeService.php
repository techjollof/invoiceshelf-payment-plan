<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Carbon\CarbonImmutable;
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
    ) {}

    /**
     * @return list<PaymentPlanCharge>
     */
    public function assessOverduePenalties(PaymentPlan $plan): array
    {
        if (
            ! $plan->isActive()
            || ! $plan->overdue_penalty_enabled
            || $plan->overdue_penalty_type === PaymentPlan::OVERDUE_PENALTY_NONE
        ) {
            return [];
        }

        $created = [];
        $statuses = $this->balances->getInstallmentStatuses($plan);

        if ($plan->overdue_penalty_scope === PaymentPlan::OVERDUE_PENALTY_REMAINING_BALANCE) {
            if (! collect($statuses)->contains(fn (array $status): bool => $status['is_overdue'])) {
                return [];
            }

            $basis = (int) $this->balances->calculateFinancialProgress($plan)['outstanding'];
            $charge = $this->createPenalty(
                $plan,
                null,
                $basis,
                'overdue:remaining-balance',
                'Payment plan overdue penalty',
            );

            return $charge === null ? [] : [$charge];
        }

        foreach ($statuses as $status) {
            if (! $status['is_overdue'] || (int) $status['outstanding_amount'] === 0) {
                continue;
            }

            $installment = $plan->installments->firstWhere('id', $status['id']);
            if ($installment === null) {
                continue;
            }

            $charge = $this->createPenalty(
                $plan,
                $installment,
                (int) $status['outstanding_amount'],
                'overdue:installment:'.$installment->id,
                sprintf('Payment plan overdue penalty for installment %d', $installment->installment_number),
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
        $charges = $plan->charges()
            ->orderBy('id')
            ->get();
        $invoices = $this->invoiceReader->getInvoicesByIds(
            (int) $plan->company_id,
            $charges->pluck('invoice_id')->map(fn ($id): int => (int) $id)->all(),
        );

        return $charges
            ->map(function (PaymentPlanCharge $charge) use ($invoices): ?array {
                $invoice = $invoices[(int) $charge->invoice_id] ?? null;
                if ($invoice === null || (int) $invoice['due_amount'] < 1) {
                    return null;
                }

                return [
                    'charge' => $charge,
                    'invoice' => $invoice,
                    'outstanding_amount' => (int) $invoice['due_amount'],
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
    ): PaymentPlanCharge {
        $existing = $plan->charges()
            ->where('idempotency_key', $key)
            ->first();
        if ($existing !== null) {
            return $existing;
        }

        $sourceInvoice = $this->invoiceReader->getInvoice(
            (int) $plan->company_id,
            (int) $plan->original_invoice_id,
        );
        if ($sourceInvoice === null) {
            throw new \RuntimeException('Original invoice not found while creating a payment plan charge.');
        }

        $today = CarbonImmutable::today()->format('Y-m-d');
        $invoice = $this->invoices->createCharge([
            'company_id' => (int) $plan->company_id,
            'customer_id' => (int) $plan->customer_id,
            'currency_id' => (int) $sourceInvoice['currency_id'],
            'exchange_rate' => (float) ($sourceInvoice['exchange_rate'] ?: 1),
            'amount' => $amount,
            'invoice_date' => $today,
            'due_date' => $today,
            'reference' => substr($plan->reference.'-'.strtoupper($type).'-'.str_replace(':', '-', $key), 0, 255),
            'description' => $description.' for plan '.$plan->reference,
            'related_invoice_id' => (int) $plan->original_invoice_id,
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
        ]);
    }
}
