<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use InvoiceShelf\Modules\Contracts\Host\InvoiceReader as GenericInvoiceReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;

final class InvoiceReaderAdapter implements InvoiceReader
{
    public function __construct(
        private readonly GenericInvoiceReader $reader,
    ) {}

    public function getInvoice(int $companyId, int $invoiceId): ?array
    {
        return $this->reader->getInvoice($companyId, $invoiceId);
    }

    public function getInvoicesByIds(int $companyId, array $invoiceIds): array
    {
        return $this->reader->getInvoicesByIds($companyId, $invoiceIds);
    }
}
