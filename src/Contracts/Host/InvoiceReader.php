<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

interface InvoiceReader
{
    public function getInvoice(int $companyId, int $invoiceId): ?array;

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getInvoicesByIds(int $companyId, array $invoiceIds): array;
}
