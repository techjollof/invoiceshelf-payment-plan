<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for company-scoped customer reads.
 */
interface CustomerReader
{
    /** @return array<string, mixed>|null */
    public function getCustomer(int $companyId, int $customerId): ?array;

    /** @param list<int> $customerIds
     *  @return array<int, array<string, mixed>>
     */
    public function getCustomersByIds(int $companyId, array $customerIds): array;

    /** @return list<int> */
    public function searchCustomerIds(int $companyId, string $query): array;
}
