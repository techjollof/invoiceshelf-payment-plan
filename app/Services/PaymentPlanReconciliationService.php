<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;

class PaymentPlanReconciliationService
{
    public function __construct(
        private readonly InvoiceReader $invoiceReader,
    ) {}

    /**
     * @param  array<string, mixed>|null  $sourceInvoice
     * @return array{
     *     requires_review:bool,
     *     reason:string|null,
     *     expected_source_due_amount:int|null,
     *     current_source_due_amount:int|null,
     * }
     */
    public function status(PaymentPlan $plan, ?array $sourceInvoice = null): array
    {
        $sourceInvoice ??= $this->invoiceReader->getInvoice(
            (int) $plan->company_id,
            (int) $plan->original_invoice_id,
        );

        if ($plan->isCompleted()) {
            return [
                'requires_review' => false,
                'reason' => null,
                'expected_source_due_amount' => null,
                'current_source_due_amount' => $sourceInvoice === null
                    ? null
                    : (int) $sourceInvoice['due_amount'],
            ];
        }

        if ($sourceInvoice === null) {
            return $this->reviewStatus(
                'source_invoice_missing',
                null,
                null,
            );
        }

        if ((int) $plan->outstanding_amount === 0 && $plan->source_currency_id === null) {
            return [
                'requires_review' => false,
                'reason' => null,
                'expected_source_due_amount' => null,
                'current_source_due_amount' => (int) $sourceInvoice['due_amount'],
            ];
        }

        $expectedDueAmount = (int) $plan->outstanding_amount;
        $currentDueAmount = (int) $sourceInvoice['due_amount'];
        $reason = match (true) {
            (int) $sourceInvoice['total'] !== (int) $plan->original_amount => 'source_invoice_total_changed',
            (int) $sourceInvoice['customer_id'] !== (int) $plan->customer_id => 'source_invoice_customer_changed',
            $plan->source_currency_id !== null
                && (int) $sourceInvoice['currency_id'] !== (int) $plan->source_currency_id => 'source_invoice_currency_changed',
            $currentDueAmount !== $expectedDueAmount => 'source_invoice_balance_changed',
            default => null,
        };

        return $reason === null
            ? [
                'requires_review' => false,
                'reason' => null,
                'expected_source_due_amount' => $expectedDueAmount,
                'current_source_due_amount' => $currentDueAmount,
            ]
            : $this->reviewStatus(
                $reason,
                $expectedDueAmount,
                $currentDueAmount,
            );
    }

    public function markForReview(PaymentPlan $plan, string $reason): void
    {
        if (
            (bool) $plan->requires_reconciliation_review
            && $plan->reconciliation_reason === $reason
        ) {
            return;
        }

        $plan->requires_reconciliation_review = true;
        $plan->reconciliation_reason = $reason;
        $plan->save();
    }

    /**
     * @return array{
     *     requires_review:bool,
     *     reason:string,
     *     expected_source_due_amount:int|null,
     *     current_source_due_amount:int|null,
     * }
     */
    private function reviewStatus(
        string $reason,
        ?int $expectedDueAmount,
        ?int $currentDueAmount,
    ): array {
        return [
            'requires_review' => true,
            'reason' => $reason,
            'expected_source_due_amount' => $expectedDueAmount,
            'current_source_due_amount' => $currentDueAmount,
        ];
    }
}
