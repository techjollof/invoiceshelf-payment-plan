<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Sales\Models\Invoice;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;

final class InvoiceReaderAdapter implements InvoiceReader
{
    public function getInvoice(int $companyId, int $invoiceId): ?array
    {
        $invoice = Invoice::query()
            ->with([
                'customer:id,name,currency_id',
                'currency',
            ])
            ->where('company_id', $companyId)
            ->whereKey($invoiceId)
            ->first();

        return $invoice === null ? null : $this->toArray($invoice);
    }

    public function getInvoiceForUpdate(int $companyId, int $invoiceId): ?array
    {
        $invoice = Invoice::query()
            ->with([
                'customer:id,name,currency_id',
                'currency',
            ])
            ->where('company_id', $companyId)
            ->whereKey($invoiceId)
            ->lockForUpdate()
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

    public function searchEligibleInvoices(
        int $companyId,
        array $allowedStatuses,
        string $search,
        int $limit,
    ): array {
        $query = Invoice::query()
            ->select([
                'id',
                'company_id',
                'customer_id',
                'invoice_number',
                'reference_number',
                'invoice_date',
                'due_date',
                'currency_id',
                'exchange_rate',
                'template_name',
                'type',
                'status',
                'paid_status',
                'related_invoice_id',
                'total',
                'due_amount',
            ])
            ->with([
                'customer:id,name,currency_id',
                'currency:id,precision,thousand_separator,decimal_separator,symbol,swap_currency_symbol',
            ])
            ->where('company_id', $companyId)
            ->where('type', Invoice::TYPE_INVOICE)
            ->where('due_amount', '>', 0)
            ->whereIn('paid_status', [Invoice::STATUS_UNPAID, Invoice::STATUS_PARTIALLY_PAID])
            ->whereNull('related_invoice_id')
            ->where(function ($query) use ($allowedStatuses): void {
                $query->whereIn('status', $allowedStatuses)
                    ->orWhereIn('paid_status', $allowedStatuses);
            })
            ->whereNotIn(
                'id',
                PaymentPlan::query()
                    ->where('company_id', $companyId)
                    ->select('original_invoice_id'),
            );

        if ($search !== '') {
            foreach (preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY) as $term) {
                $needle = "%{$term}%";

                $query->where(fn ($invoiceQuery) => $invoiceQuery
                    ->where('invoice_number', 'like', $needle)
                    ->orWhere('reference_number', 'like', $needle)
                    ->orWhereHas('customer', fn ($customerQuery) => $customerQuery
                        ->where('name', 'like', $needle)
                        ->orWhere('company_name', 'like', $needle)
                        ->orWhere('contact_name', 'like', $needle)
                        ->orWhere('email', 'like', $needle)));
            }
        }

        return $query
            ->orderByDesc('invoice_date')
            ->orderByDesc('id')
            ->limit($limit)
            ->get()
            ->map(fn (Invoice $invoice): array => $this->toArray($invoice))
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
            'customer' => $invoice->relationLoaded('customer') && $invoice->customer !== null
                ? [
                    'name' => $invoice->customer->name,
                ]
                : null,
            'currency' => $invoice->relationLoaded('currency') && $invoice->currency !== null
                ? [
                    'precision' => (int) $invoice->currency->precision,
                    'thousand_separator' => $invoice->currency->thousand_separator,
                    'decimal_separator' => $invoice->currency->decimal_separator,
                    'symbol' => $invoice->currency->symbol,
                    'swap_currency_symbol' => (bool) $invoice->currency->swap_currency_symbol,
                ]
                : null,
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
