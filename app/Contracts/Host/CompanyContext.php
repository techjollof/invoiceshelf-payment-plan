<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for company and customer-portal context.
 */
interface CompanyContext
{
    public function companyId(string $slug): int;

    public function authenticatedCustomerId(): ?int;

    public function timeZone(int $companyId): string;
}
