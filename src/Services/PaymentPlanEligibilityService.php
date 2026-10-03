<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Illuminate\Validation\ValidationException;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;

final class PaymentPlanEligibilityService
{
    public function __construct(
        private readonly InvoiceReader $invoiceReader,
        private readonly PaymentPlanSettingsService $settings,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getEligibleInvoice(int $companyId, int $invoiceId): array
    {
        $invoice = $this->invoiceReader->getInvoice($companyId, $invoiceId);

        if ($invoice === null) {
            throw ValidationException::withMessages([
                'original_invoice_id' => 'The selected invoice does not belong to this company.',
            ]);
        }

        $reason = $this->ineligibilityReason($companyId, $invoiceId, $invoice);

        if ($reason !== null) {
            throw ValidationException::withMessages([
                'original_invoice_id' => $reason,
            ]);
        }

        return $invoice;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function searchEligibleInvoices(int $companyId, string $search, int $limit): array
    {
        return $this->invoiceReader->searchEligibleInvoices(
            $companyId,
            $this->settings->get($companyId, 'allowed_parent_invoice_statuses'),
            $search,
            $limit,
        );
    }

    /**
     * @param  array<string, mixed>  $invoice
     */
    public function ineligibilityReason(int $companyId, int $invoiceId, array $invoice): ?string
    {
        $existingPlan = PaymentPlan::query()
            ->where('company_id', $companyId)
            ->where('original_invoice_id', $invoiceId)
            ->latest('id')
            ->first();

        if ($existingPlan !== null) {
            return sprintf(
                'The selected invoice already has payment plan %s.',
                $existingPlan->reference
            );
        }

        if (PaymentPlan::query()
            ->where('company_id', $companyId)
            ->whereHas('installments', fn ($installments) => $installments->where('invoice_id', $invoiceId))
            ->exists()) {
            return 'A generated installment invoice cannot be used as a payment plan parent.';
        }

        if (($invoice['type'] ?? null) !== 'INVOICE') {
            return 'Credit notes and other document types cannot be used as a payment plan invoice.';
        }

        if (($invoice['paid_status'] ?? null) === 'PAID' || (int) ($invoice['due_amount'] ?? 0) <= 0) {
            return 'A fully paid invoice cannot be used for a payment plan.';
        }

        if (($invoice['related_invoice_id'] ?? null) !== null) {
            return 'An invoice that already has a parent relationship cannot be used as a payment plan parent.';
        }

        if ((int) ($invoice['total'] ?? 0) <= 0) {
            return 'An invoice with no positive total cannot be used for a payment plan.';
        }

        $allowedStatuses = $this->settings->get($companyId, 'allowed_parent_invoice_statuses');
        $invoiceStatus = strtoupper((string) ($invoice['status'] ?? ''));
        $paidStatus = strtoupper((string) ($invoice['paid_status'] ?? ''));

        if (
            ! in_array($invoiceStatus, $allowedStatuses, true)
            && ! in_array($paidStatus, $allowedStatuses, true)
        ) {
            return 'The selected invoice status is not allowed for a payment plan.';
        }

        return null;
    }

}
