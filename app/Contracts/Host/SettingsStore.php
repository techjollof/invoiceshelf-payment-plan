<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for company-scoped settings.
 */
interface SettingsStore
{
    /**
     * @return array<string, mixed>
     */
    public function allCompany(int $companyId): array;

    public function getCompany(int $companyId, string $key, mixed $default = null): mixed;

    public function putCompany(int $companyId, string $key, mixed $value): void;
}
