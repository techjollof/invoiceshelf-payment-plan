<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for company-scoped invoice reads.
 */
interface InvoiceReader
{
    /**
     * @return array{
     *     id:int,
     *     company_id:int,
     *     customer_id:int,
     *     invoice_number:string|null,
     *     reference_number:string|null,
     *     invoice_date:string|null,
     *     due_date:string|null,
     *     currency_id:int,
     *     currency_precision:int,
     *     exchange_rate:float|null,
     *     template_name:string|null,
     *     type:string|null,
     *     status:string|null,
     *     paid_status:string|null,
     *     related_invoice_id:int|null,
     *     invoice_pdf_url:string|null,
     *     total:int,
     *     due_amount:int
     * }|null
     */
    public function getInvoice(int $companyId, int $invoiceId): ?array;

    /**
     * Read the invoice while retaining its row lock for the surrounding
     * transaction.
     *
     * @return array<string, mixed>|null
     */
    public function getInvoiceForUpdate(int $companyId, int $invoiceId): ?array;

    /**
     * @param  list<int>  $invoiceIds
     * @return array<int, array<string, mixed>>
     */
    public function getInvoicesByIds(int $companyId, array $invoiceIds): array;

    /**
     * @param  list<string>  $allowedStatuses
     * @return list<array<string, mixed>>
     */
    public function searchEligibleInvoices(
        int $companyId,
        array $allowedStatuses,
        string $search,
        int $limit,
    ): array;
}
