<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Temporary module-owned fallback for the missing SDK customer capability.
 */
interface CustomerReader extends \InvoiceShelf\Modules\Contracts\Host\CustomerReader
{
    /** @return array<string, mixed>|null */
    public function getCustomer(int $companyId, int $customerId): ?array;

    /** @return list<int> */
    public function searchCustomerIds(int $companyId, string $query): array;
}
