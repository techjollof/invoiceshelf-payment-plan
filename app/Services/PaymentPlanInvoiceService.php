<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceDelivery;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanInvoiceService
{
    public function __construct(
        private readonly InvoiceCreator $invoiceCreator,
        private readonly InvoiceDelivery $invoiceDelivery,
        private readonly InvoiceReader $invoiceReader,
        private readonly PaymentPlanSettingsService $settings,
        private readonly PaymentPlanNotificationService $notifications,
    ) {}

    public function generateInstallmentInvoice(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment
    ): array {
        if ((int) $installment->payment_plan_id !== (int) $plan->id || (int) $installment->company_id !== (int) $plan->company_id) {
            throw new \InvalidArgumentException('Installment does not belong to this payment plan');
        }

        $invoice = DB::transaction(function () use ($plan, $installment) {
            $installment = PaymentPlanInstallment::query()
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($installment->isInvoiceGenerated()) {
                return $this->existingInvoiceData($installment);
            }

            $this->assertSourceInvoiceSnapshot($plan);

            $invoice = $this->invoiceCreator->create($this->buildInvoiceData($plan, $installment));

            $installment->invoice_id = $invoice['id'];
            $installment->save();

            return $invoice;
        });

        try {
            $this->applyGeneratedInvoiceNotes($plan, $installment, $invoice);
        } catch (\Throwable $exception) {
            Log::warning('Payment Plan generated invoice notes could not be applied.', [
                'payment_plan_id' => $plan->id,
                'installment_id' => $installment->id,
                'invoice_id' => $invoice['id'] ?? null,
                'message' => $exception->getMessage(),
            ]);
        }

        $this->notifications->installmentInvoiceGenerated($plan, $installment, $invoice);

        return $invoice;
    }

    public function generateInstallmentInvoices(
        PaymentPlan $plan,
        array $installmentIds = []
    ): array {
        $query = $plan->installments()->whereNull('invoice_id');

        if (! empty($installmentIds)) {
            $query->whereIn('id', $installmentIds);
        }

        $installments = $query->orderBy('installment_number')->get();
        $generated = [];

        foreach ($installments as $installment) {
            try {
                $invoice = $this->generateInstallmentInvoice($plan, $installment);
                $generated[] = [
                    'installment_id' => $installment->id,
                    'installment_number' => $installment->installment_number,
                    'invoice' => $invoice,
                ];
            } catch (\Throwable $e) {
                Log::warning('Payment Plan installment invoice generation failed.', [
                    'payment_plan_id' => $plan->id,
                    'installment_id' => $installment->id,
                    'message' => $e->getMessage(),
                ]);
                $generated[] = [
                    'installment_id' => $installment->id,
                    'installment_number' => $installment->installment_number,
                    'error' => 'Invoice generation failed. Review the server log for details.',
                ];
            }
        }

        return $generated;
    }

    private function buildInvoiceData(PaymentPlan $plan, PaymentPlanInstallment $installment): array
    {
        $originalInvoice = $this->originalInvoice($plan);
        $itemName = $this->settings->formatInstallmentItemName(
            (int) $plan->company_id,
            $plan->reference,
            (string) $originalInvoice['invoice_number'],
            (int) $installment->installment_number,
            (int) $plan->installment_count,
        );
        $relationship = $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
            ? 'Child invoice of parent'
            : 'Independent invoice';
        $invoiceLabel = $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
            ? 'Parent Invoice'
            : 'Source Invoice';
        $description = $invoiceLabel.': '.$originalInvoice['invoice_number']."\n"
            .'Relationship: '.$relationship."\n"
            .'Payment Plan: '.$plan->reference;
        $templateSource = $this->settings->get(
            (int) $plan->company_id,
            'generated_invoice_template_source',
        );

        return [
            'company_id' => $plan->company_id,
            'customer_id' => $plan->customer_id,
            'invoice_date' => $installment->due_date,
            'due_date' => $installment->due_date,
            'amount' => $installment->amount,
            'currency_id' => $this->getCurrencyId($plan),
            'exchange_rate' => (float) (($originalInvoice['exchange_rate'] ?? null) ?: 1),
            'item_name' => $itemName,
            'description' => $description,
            'reference' => $this->settings->formatInstallmentReference(
                (int) $plan->company_id,
                $plan->reference,
                (int) $installment->installment_number,
            ),
            'status' => $this->settings->get((int) $plan->company_id, 'default_generated_invoice_status'),
            'template_name' => $templateSource === 'company_default'
                ? $this->invoiceDelivery->companyDefaultTemplate(
                    (int) $plan->company_id,
                    auth()->id(),
                )
                : ($originalInvoice['template_name'] ?? 'invoice1'),
            'notes' => null,
            'invoice_generation_mode' => $plan->invoice_generation_mode,
            'parent_invoice_id' => $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
                ? (int) $plan->original_invoice_id
                : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $invoice
     */
    private function applyGeneratedInvoiceNotes(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        array $invoice,
    ): void {
        $template = trim((string) $this->settings->get(
            (int) $plan->company_id,
            'generated_invoice_notes_template',
        ));

        if ($template === '') {
            return;
        }

        $originalInvoice = $this->originalInvoice($plan);
        $notes = $this->settings->formatGeneratedInvoiceNotes(
            (int) $plan->company_id,
            $plan->reference,
            (string) $originalInvoice['invoice_number'],
            (string) ($invoice['invoice_number'] ?? ''),
            (int) $installment->installment_number,
            (int) $plan->installment_count,
        );

        $this->invoiceDelivery->applyNotes(
            (int) $plan->company_id,
            (int) $invoice['id'],
            $notes,
        );
    }

    private function getCurrencyId(PaymentPlan $plan): int
    {
        $originalInvoice = $this->originalInvoice($plan);

        return (int) ($originalInvoice['currency_id'] ?? 0);
    }

    private function existingInvoiceData(PaymentPlanInstallment $installment): array
    {
        $invoice = $this->invoiceReader->getInvoice((int) $installment->company_id, (int) $installment->invoice_id);

        if (! $invoice) {
            throw new \RuntimeException('Generated invoice not found');
        }

        return [
            'id' => $invoice['id'],
            'invoice_number' => $invoice['invoice_number'],
            'reference_number' => $invoice['reference_number'] ?? null,
            'total' => $invoice['total'],
            'due_amount' => $invoice['due_amount'],
        ];
    }

    private function originalInvoice(PaymentPlan $plan): array
    {
        $invoice = $this->invoiceReader->getInvoice(
            (int) $plan->company_id,
            (int) $plan->original_invoice_id
        );

        if ($invoice === null) {
            throw new \RuntimeException('Original invoice not found');
        }

        return $invoice;
    }

    private function assertSourceInvoiceSnapshot(PaymentPlan $plan): void
    {
        $invoice = $this->originalInvoice($plan);

        if ((int) $plan->outstanding_amount === 0 && $plan->source_currency_id === null) {
            return;
        }

        if (
            (int) $invoice['total'] !== (int) $plan->original_amount
            || (int) $invoice['due_amount'] !== (int) $plan->outstanding_amount
            || (int) $invoice['customer_id'] !== (int) $plan->customer_id
            || (
                $plan->source_currency_id !== null
                && (int) $invoice['currency_id'] !== (int) $plan->source_currency_id
            )
        ) {
            $plan->requires_reconciliation_review = true;
            $plan->reconciliation_reason = 'source_invoice_changed';
            $plan->save();

            throw new \InvalidArgumentException(
                'Source invoice changed and must be reconciled before generating installment invoices.',
            );
        }
    }
}
