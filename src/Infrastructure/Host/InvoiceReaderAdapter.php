<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Sales\Models\Invoice;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;

final class InvoiceReaderAdapter implements InvoiceReader
{
    public function getInvoice(int $companyId, int $invoiceId): ?array
    {
        $invoice = Invoice::query()
            ->with('currency')
            ->where('company_id', $companyId)
            ->whereKey($invoiceId)
            ->first();

        return $invoice === null ? null : $this->toArray($invoice);
    }

    public function getInvoicesByIds(int $companyId, array $invoiceIds): array
    {
        $ids = array_values(array_unique(array_map('intval', $invoiceIds)));

        if ($ids === []) {
            return [];
        }

        return Invoice::query()
            ->with('currency')
            ->where('company_id', $companyId)
            ->whereIn('id', $ids)
            ->get()
            ->mapWithKeys(fn (Invoice $invoice): array => [$invoice->id => $this->toArray($invoice)])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(Invoice $invoice): array
    {
        return [
            'id' => (int) $invoice->id,
            'company_id' => (int) $invoice->company_id,
            'customer_id' => (int) $invoice->customer_id,
            'invoice_number' => $invoice->invoice_number,
            'reference_number' => $invoice->reference_number,
            'invoice_date' => $this->formatDate($invoice->invoice_date),
            'due_date' => $this->formatDate($invoice->due_date),
            'currency_id' => (int) $invoice->currency_id,
            'currency_precision' => (int) ($invoice->currency?->precision ?? 2),
            'exchange_rate' => $invoice->exchange_rate === null
                ? null
                : (float) $invoice->exchange_rate,
            'template_name' => $invoice->template_name,
            'type' => $invoice->type,
            'status' => $invoice->status,
            'paid_status' => $invoice->paid_status,
            'related_invoice_id' => $invoice->related_invoice_id === null
                ? null
                : (int) $invoice->related_invoice_id,
            'invoice_pdf_url' => $invoice->invoice_pdf_url,
            'total' => (int) $invoice->total,
            'due_amount' => (int) $invoice->due_amount,
        ];
    }

    private function formatDate(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return $value instanceof \DateTimeInterface
            ? $value->format('Y-m-d')
            : substr((string) $value, 0, 10);
    }
}
