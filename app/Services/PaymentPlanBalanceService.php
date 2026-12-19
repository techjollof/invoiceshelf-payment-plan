<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Accounts\Models\User;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Sales\Models\Invoice;
use Carbon\Carbon;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Gate;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Contracts\Host\PaymentReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanBalanceService
{
    private const PAID = 'PAID';

    private const UNPAID = 'UNPAID';

    public function __construct(
        private readonly ?PaymentPlanSettingsService $settings = null,
        private readonly ?PaymentReader $payments = null,
    ) {}

    public function calculateFinancialProgress(PaymentPlan $plan, ?array $statuses = null): array
    {
        $paid = array_sum(array_column($statuses ?? $this->getInstallmentStatuses($plan), 'paid_amount'));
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

    public function calculateInstallmentProgress(PaymentPlan $plan, ?array $statuses = null): array
    {
        $statuses ??= $this->getInstallmentStatuses($plan);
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

    public function getInstallmentStatuses(
        PaymentPlan $plan,
        ?Authenticatable $user = null,
        ?array $preloadedInvoices = null,
        ?array $preloadedPayments = null,
    ): array {
        $installments = $plan->relationLoaded('installments')
            ? $plan->installments->sortBy('installment_number')->values()
            : $plan->installments()->orderBy('installment_number')->get();
        $paymentReader = $this->payments ?? app(PaymentReader::class);
        $invoiceIds = $installments->pluck('invoice_id')->filter()->all();
        $invoices = $preloadedInvoices === null
            ? app(InvoiceReader::class)->getInvoicesByIds((int) $plan->company_id, $invoiceIds)
            : array_intersect_key($preloadedInvoices, array_fill_keys($invoiceIds, true));
        $payments = $preloadedPayments === null
            ? $paymentReader->getAllocationsByInvoiceIds((int) $plan->company_id, $invoiceIds)
            : array_intersect_key($preloadedPayments, array_fill_keys($invoiceIds, true));
        $canMakePayment = $this->canMakePayment($user);

        return $installments->map(function (PaymentPlanInstallment $installment) use (
            $invoices,
            $payments,
            $plan,
            $canMakePayment,
        ): array {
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
            $invoiceStatus = $invoice['status'] ?? null;
            $invoiceId = $installment->invoice_id === null
                ? null
                : (int) $installment->invoice_id;
            $canPayInvoice = $canMakePayment
                && $invoiceId !== null
                && strtoupper((string) $invoiceStatus) !== Invoice::STATUS_DRAFT
                && $outstandingAmount > 0;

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
                'invoice_status' => $invoiceStatus,
                'paid_status' => $invoice['paid_status'] ?? null,
                'paid_amount' => $paidAmount,
                'penalty_paid_amount' => 0,
                'penalty_enabled' => $installment->effectivePenaltyEnabled($plan),
                'penalty_override' => $installment->overdue_penalty_enabled,
                'outstanding_amount' => $outstandingAmount,
                'financial_status' => $financialStatus,
                'payments' => $invoiceId === null
                    ? []
                    : ($payments[$invoiceId] ?? []),
                'invoice_url' => $invoiceId === null
                    ? null
                    : '/admin/invoices/'.$invoiceId.'/view',
                'payment_url' => $canPayInvoice
                    ? '/admin/payments/'.$invoiceId.'/create'
                    : null,
                'actions' => [
                    'view_invoice' => $invoiceId !== null,
                    'make_payment' => $canPayInvoice,
                ],
                'is_overdue' => $invoice !== null
                    && $invoice['paid_status'] !== self::PAID
                    && Carbon::parse($installment->due_date)
                        ->addDays((int) $plan->overdue_grace_period_days)
                        ->isPast(),
                'is_generated' => $installment->isInvoiceGenerated(),
            ];
        })->toArray();
    }

    public function getInstallmentStatus(
        PaymentPlanInstallment $installment,
        ?Authenticatable $user = null,
    ): array {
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
                'invoice_status' => null,
                'financial_status' => 'scheduled',
                'paid_amount' => 0,
                'penalty_paid_amount' => 0,
                'penalty_enabled' => false,
                'penalty_override' => $installment->overdue_penalty_enabled,
                'outstanding_amount' => (int) $installment->amount,
                'payments' => [],
                'invoice_url' => null,
                'payment_url' => null,
                'actions' => [
                    'view_invoice' => false,
                    'make_payment' => false,
                ],
                'is_overdue' => false,
                'is_generated' => $installment->isInvoiceGenerated(),
            ];
        }

        foreach ($this->getInstallmentStatuses($plan, $user) as $status) {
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

    public function checkCompletion(PaymentPlan $plan, ?array $statuses = null): bool
    {
        if ((int) $plan->down_payment_collected_amount < (int) $plan->down_payment_amount) {
            return false;
        }

        if ($plan->financed_total === 0) {
            return true;
        }

        $statuses ??= $this->getInstallmentStatuses($plan);

        if ($statuses === []) {
            return false;
        }

        if (count(array_filter($statuses, fn (array $status): bool => ! $status['is_generated'])) > 0) {
            return false;
        }

        return $this->calculateFinancialProgress($plan, $statuses)['outstanding'] === 0;
    }

    public function getOverdueInstallments(PaymentPlan $plan): array
    {
        $statuses = $this->getInstallmentStatuses($plan);

        return array_filter($statuses, fn ($s) => $s['is_overdue']);
    }

    private function canMakePayment(?Authenticatable $user): bool
    {
        return $user instanceof User
            && Gate::forUser($user)->allows('create', Payment::class);
    }
}
