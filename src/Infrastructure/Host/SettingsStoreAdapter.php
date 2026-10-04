<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\CompanySetting;
use Modules\PaymentPlan\Contracts\Host\SettingsStore;

final class SettingsStoreAdapter implements SettingsStore
{
    public function allCompany(int $companyId): array
    {
        return CompanySetting::getAllSettings($companyId)->all();
    }

    public function getCompany(int $companyId, string $key, mixed $default = null): mixed
    {
        return CompanySetting::getSetting($key, $companyId) ?? $default;
    }

    public function putCompany(int $companyId, string $key, mixed $value): void
    {
        CompanySetting::setSettings([$key => $value], $companyId);
    }
}
