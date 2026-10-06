<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Carbon\Carbon;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanBalanceService
{
    private const PAID = 'PAID';

    private const UNPAID = 'UNPAID';

    public function __construct(
        private readonly ?PaymentPlanSettingsService $settings = null,
    ) {}

    public function calculateFinancialProgress(PaymentPlan $plan): array
    {
        $paid = array_sum(array_column($this->getInstallmentStatuses($plan), 'paid_amount'));
        $total = (int) $plan->financed_total;

        return [
            'financed_total' => $total,
            'paid' => $paid,
            'outstanding' => max(0, $total - $paid),
            'percentage' => $total > 0
                ? round(($paid / $total) * 100, 2)
                : 0,
        ];
    }

    public function calculateInstallmentProgress(PaymentPlan $plan): array
    {
        $statuses = $this->getInstallmentStatuses($plan);
        $total = count($statuses);
        $paid = count(array_filter($statuses, fn (array $status): bool => $status['financial_status'] === 'paid'));

        return [
            'total' => $total,
            'paid' => $paid,
            'percentage' => $total > 0
                ? round(($paid / $total) * 100, 2)
                : 0,
        ];
    }

    public function getInstallmentStatuses(PaymentPlan $plan): array
    {
        $installments = $plan->installments()->orderBy('installment_number')->get();
        $settings = $this->settings ?? app(PaymentPlanSettingsService::class);
        $invoices = app(InvoiceReader::class)->getInvoicesByIds(
            (int) $plan->company_id,
            $installments->pluck('invoice_id')->filter()->all(),
        );

        return $installments->map(function (PaymentPlanInstallment $installment) use ($invoices, $plan, $settings): array {
            $invoice = $installment->invoice_id === null
                ? null
                : ($invoices[(int) $installment->invoice_id] ?? null);
            $paidAmount = $invoice === null
                ? 0
                : max(0, (int) $invoice['total'] - (int) $invoice['due_amount']);
            $outstandingAmount = $invoice === null
                ? (int) $installment->amount
                : max(0, (int) $invoice['due_amount']);
            $financialStatus = $invoice === null
                ? 'scheduled'
                : match ($invoice['paid_status']) {
                    self::PAID => 'paid',
                    'PARTIALLY_PAID' => 'partially_paid',
                    self::UNPAID => 'unpaid',
                    default => 'unknown',
                };

            return [
                'id' => $installment->id,
                'installment_number' => $installment->installment_number,
                'due_date' => $installment->due_date,
                'amount' => $installment->amount,
                'principal_amount' => (int) $installment->principal_amount,
                'interest_amount' => (int) $installment->interest_amount,
                'invoice_id' => $installment->invoice_id,
                'invoice_number' => $invoice['invoice_number'] ?? null,
                'invoice_reference' => $invoice['reference_number'] ?? null,
                'invoice_status' => $invoice['status'] ?? null,
                'paid_status' => $invoice['paid_status'] ?? null,
                'paid_amount' => $paidAmount,
                'penalty_paid_amount' => 0,
                'outstanding_amount' => $outstandingAmount,
                'financial_status' => $financialStatus,
                'is_overdue' => $invoice !== null
                    && $invoice['paid_status'] !== self::PAID
                    && Carbon::parse($installment->due_date)
                        ->addDays((int) $settings->get(
                            (int) $plan->company_id,
                            'overdue_grace_period_days',
                        ))
                        ->isPast(),
                'is_generated' => $installment->isInvoiceGenerated(),
            ];
        })->toArray();
    }

    public function getInstallmentStatus(PaymentPlanInstallment $installment): array
    {
        $plan = $installment->paymentPlan;

        if ($plan === null) {
            return [
                'id' => $installment->id,
                'installment_number' => $installment->installment_number,
                'due_date' => $installment->due_date,
                'amount' => $installment->amount,
                'principal_amount' => (int) $installment->principal_amount,
                'interest_amount' => (int) $installment->interest_amount,
                'invoice_id' => $installment->invoice_id,
                'invoice_number' => null,
                'invoice_reference' => null,
                'financial_status' => 'scheduled',
                'paid_amount' => 0,
                'penalty_paid_amount' => 0,
                'outstanding_amount' => (int) $installment->amount,
                'is_overdue' => false,
                'is_generated' => $installment->isInvoiceGenerated(),
            ];
        }

        foreach ($this->getInstallmentStatuses($plan) as $status) {
            if ((int) $status['id'] === (int) $installment->id) {
                return $status;
            }
        }

        throw new \RuntimeException('Installment status not found');
    }

    public function hasPayments(PaymentPlan $plan): bool
    {
        return collect($this->getInstallmentStatuses($plan))
            ->contains(fn (array $status): bool => $status['paid_amount'] > 0);
    }

    public function hasOriginalInvoicePayment(PaymentPlan $plan): bool
    {
        return (int) $plan->already_paid_amount > 0;
    }

    public function checkCompletion(PaymentPlan $plan): bool
    {
        if ($plan->financed_total === 0) {
            return true;
        }

        $statuses = $this->getInstallmentStatuses($plan);

        if ($statuses === []) {
            return false;
        }

        if (count(array_filter($statuses, fn (array $status): bool => ! $status['is_generated'])) > 0) {
            return false;
        }

        return $this->calculateFinancialProgress($plan)['outstanding'] === 0;
    }

    public function getOverdueInstallments(PaymentPlan $plan): array
    {
        $statuses = $this->getInstallmentStatuses($plan);

        return array_filter($statuses, fn ($s) => $s['is_overdue']);
    }
}
