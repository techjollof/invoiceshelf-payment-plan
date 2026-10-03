<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\CompanySetting;
use Modules\PaymentPlan\Contracts\Host\SettingsStore;

final class SettingsStoreAdapter implements SettingsStore
{
    /**
     * @var array<int, array<string, mixed>>
     */
    private array $companySettings = [];

    public function getCompany(int $companyId, string $key, mixed $default = null): mixed
    {
        if (! array_key_exists($companyId, $this->companySettings)) {
            $this->companySettings[$companyId] = CompanySetting::getAllSettings($companyId)->all();
        }

        return $this->companySettings[$companyId][$key] ?? $default;
    }

    public function putCompany(int $companyId, string $key, mixed $value): void
    {
        CompanySetting::setSettings([$key => $value], $companyId);

        if (array_key_exists($companyId, $this->companySettings)) {
            $this->companySettings[$companyId][$key] = $value;
        }
    }
}
