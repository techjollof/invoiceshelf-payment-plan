<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for company-scoped invoice reads.
 */
interface InvoiceReader
{
    /** @return array<string, mixed>|null */
    public function getInvoice(int $companyId, int $invoiceId): ?array;

    /**
     * @param  list<int>  $invoiceIds
     * @return array<int, array<string, mixed>>
     */
    public function getInvoicesByIds(int $companyId, array $invoiceIds): array;
}
