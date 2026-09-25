<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Illuminate\Support\Facades\DB;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanInvoiceService
{
    public function __construct(
        private readonly InvoiceCreator $invoiceCreator,
        private readonly InvoiceReader $invoiceReader,
    ) {}

    public function generateInstallmentInvoice(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment
    ): array {
        if ((int) $installment->payment_plan_id !== (int) $plan->id || (int) $installment->company_id !== (int) $plan->company_id) {
            throw new \InvalidArgumentException('Installment does not belong to this payment plan');
        }

        return DB::transaction(function () use ($plan, $installment) {
            $installment = PaymentPlanInstallment::query()
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($installment->isInvoiceGenerated()) {
                return $this->existingInvoiceData($installment);
            }

            $invoice = $this->invoiceCreator->create($this->buildInvoiceData($plan, $installment));

            $installment->invoice_id = $invoice['id'];
            $installment->save();

            return $invoice;
        });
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
            } catch (\Exception $e) {
                $generated[] = [
                    'installment_id' => $installment->id,
                    'installment_number' => $installment->installment_number,
                    'error' => $e->getMessage(),
                ];
            }
        }

        return $generated;
    }

    private function buildInvoiceData(PaymentPlan $plan, PaymentPlanInstallment $installment): array
    {
        return [
            'company_id' => $plan->company_id,
            'customer_id' => $plan->customer_id,
            'invoice_date' => $installment->due_date,
            'due_date' => $installment->due_date,
            'amount' => $installment->amount,
            'currency_id' => $this->getCurrencyId($plan),
            'description' => $this->getInstallmentDescription($plan, $installment),
            'reference' => $plan->reference.'-I'.str_pad(
                (string) $installment->installment_number,
                2,
                '0',
                STR_PAD_LEFT
            ),
            'template_name' => $this->originalInvoice($plan)['template_name'] ?? 'invoice1',
            'invoice_generation_mode' => $plan->invoice_generation_mode,
            'parent_invoice_id' => $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
                ? (int) $plan->original_invoice_id
                : null,
        ];
    }

    private function getInstallmentDescription(PaymentPlan $plan, PaymentPlanInstallment $installment): string
    {
        $originalInvoice = $this->originalInvoice($plan);
        $relationship = $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
            ? 'Child invoice of parent'
            : 'Independent invoice';

        $invoiceLabel = $plan->invoice_generation_mode === PaymentPlan::INVOICE_GENERATION_CHILD
            ? 'Parent Invoice'
            : 'Source Invoice';

        return "Payment Plan Installment {$installment->installment_number} of {$plan->installment_count}\n"
            ."{$invoiceLabel}: ".$originalInvoice['invoice_number']."\n"
            ."Relationship: {$relationship}\n"
            ."Payment Plan: {$plan->reference}";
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
}
