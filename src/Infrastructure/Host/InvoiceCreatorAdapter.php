<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use InvoiceShelf\Modules\Contracts\Host\InvoiceCreator as GenericInvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;

final class InvoiceCreatorAdapter implements InvoiceCreator
{
    public function __construct(
        private readonly GenericInvoiceCreator $creator,
    ) {}

    public function create(array $data): array
    {
        return $this->creator->create($data);
    }
}
