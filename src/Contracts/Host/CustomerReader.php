<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

interface CustomerReader
{
    public function getCustomer(int $companyId, int $customerId): ?array;

    /**
     * @return list<int>
     */
    public function searchCustomerIds(int $companyId, string $query): array;
}
