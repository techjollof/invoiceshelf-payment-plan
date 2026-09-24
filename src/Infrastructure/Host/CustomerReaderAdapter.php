<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use InvoiceShelf\Modules\Contracts\Host\CustomerReader as GenericCustomerReader;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;

final class CustomerReaderAdapter implements CustomerReader
{
    public function __construct(
        private readonly GenericCustomerReader $reader,
    ) {}

    public function getCustomer(int $companyId, int $customerId): ?array
    {
        return $this->reader->getCustomer($companyId, $customerId);
    }

    public function searchCustomerIds(int $companyId, string $query): array
    {
        return $this->reader->searchCustomerIds($companyId, $query);
    }
}
