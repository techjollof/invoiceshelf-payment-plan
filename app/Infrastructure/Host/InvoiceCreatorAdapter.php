<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Sales\Application\InvoiceService;
use App\Domains\Sales\Application\SerialNumberService;
use App\Domains\Sales\Models\Invoice;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;

final class InvoiceCreatorAdapter implements InvoiceCreator
{
    public function __construct(
        private readonly InvoiceService $invoices,
    ) {}

    public function create(array $data): array
    {
        $isSent = ($data['status'] ?? 'sent') === 'sent';
        $exchangeRate = (float) ($data['exchange_rate'] ?? 1);
        $baseAmount = (int) round($data['amount'] * $exchangeRate);
        $invoiceNumber = (new SerialNumberService)
            ->setCompany($data['company_id'])
            ->setCustomer($data['customer_id'])
            ->setSequenceScope(['type' => Invoice::TYPE_INVOICE])
            ->setModel(Invoice::class)
            ->getNextNumber();

        $invoice = $this->invoices->create(
            attributes: [
                'company_id' => $data['company_id'],
                'customer_id' => $data['customer_id'],
                'invoice_date' => $data['invoice_date'],
                'due_date' => $data['due_date'],
                'currency_id' => $data['currency_id'],
                'invoice_number' => $invoiceNumber,
                'reference_number' => $data['reference'],
                'discount' => 0,
                'discount_val' => 0,
                'sub_total' => $data['amount'],
                'total' => $data['amount'],
                'tax' => 0,
                'tax_per_item' => 'NO',
                'discount_per_item' => 'NO',
                'tax_included' => false,
                'due_amount' => $data['amount'],
                'base_total' => $baseAmount,
                'base_discount_val' => 0,
                'base_sub_total' => $baseAmount,
                'base_tax' => 0,
                'base_due_amount' => $baseAmount,
                'exchange_rate' => $exchangeRate,
                'status' => $isSent ? Invoice::STATUS_SENT : Invoice::STATUS_DRAFT,
                'paid_status' => Invoice::STATUS_UNPAID,
                'type' => Invoice::TYPE_INVOICE,
                'related_invoice_id' => ($data['invoice_generation_mode'] ?? 'child') === 'child'
                    ? ($data['parent_invoice_id'] ?? null)
                    : null,
                'credit_reason' => null,
                'sent' => $isSent,
                'viewed' => false,
                'creator_id' => auth()->id(),
                'template_name' => $data['template_name'] ?? 'invoice1',
                'notes' => $data['notes'] ?? null,
            ],
            items: [[
                'name' => $data['item_name'] ?? $data['description'],
                'description' => $data['description'],
                'quantity' => 1,
                'price' => $data['amount'],
                'discount_type' => 'fixed',
                'discount' => 0,
                'discount_val' => 0,
                'tax' => 0,
            ]],
        );

        return [
            'id' => (int) $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'reference_number' => $invoice->reference_number,
            'total' => (int) $invoice->total,
            'due_amount' => (int) $invoice->due_amount,
        ];
    }

    public function createCharge(array $data): array
    {
        $amount = (int) $data['amount'];
        $isSent = ($data['status'] ?? 'sent') === 'sent';
        $exchangeRate = (float) ($data['exchange_rate'] ?: 1);
        $invoiceNumber = (new SerialNumberService)
            ->setCompany($data['company_id'])
            ->setCustomer($data['customer_id'])
            ->setSequenceScope(['type' => Invoice::TYPE_INVOICE])
            ->setModel(Invoice::class)
            ->getNextNumber();

        $invoice = $this->invoices->create(
            attributes: [
                'company_id' => $data['company_id'],
                'customer_id' => $data['customer_id'],
                'invoice_date' => $data['invoice_date'],
                'due_date' => $data['due_date'],
                'currency_id' => $data['currency_id'],
                'invoice_number' => $invoiceNumber,
                'reference_number' => $data['reference'],
                'discount' => 0,
                'discount_val' => 0,
                'sub_total' => $amount,
                'total' => $amount,
                'tax' => 0,
                'tax_per_item' => 'NO',
                'discount_per_item' => 'NO',
                'tax_included' => false,
                'due_amount' => $amount,
                'base_total' => (int) round($amount * $exchangeRate),
                'base_discount_val' => 0,
                'base_sub_total' => (int) round($amount * $exchangeRate),
                'base_tax' => 0,
                'base_due_amount' => (int) round($amount * $exchangeRate),
                'exchange_rate' => $exchangeRate,
                'status' => $isSent ? Invoice::STATUS_SENT : Invoice::STATUS_DRAFT,
                'paid_status' => Invoice::STATUS_UNPAID,
                'type' => Invoice::TYPE_INVOICE,
                'related_invoice_id' => $data['related_invoice_id'],
                'credit_reason' => null,
                'sent' => $isSent,
                'viewed' => false,
                'creator_id' => auth()->id(),
                'template_name' => 'invoice1',
                'notes' => null,
            ],
            items: [[
                'name' => $data['item_name'] ?? $data['description'],
                'description' => $data['description'],
                'quantity' => 1,
                'price' => $amount,
                'discount_type' => 'fixed',
                'discount' => 0,
                'discount_val' => 0,
                'tax' => 0,
            ]],
        );

        return [
            'id' => (int) $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'reference_number' => $invoice->reference_number,
            'total' => (int) $invoice->total,
            'due_amount' => (int) $invoice->due_amount,
        ];
    }
}
