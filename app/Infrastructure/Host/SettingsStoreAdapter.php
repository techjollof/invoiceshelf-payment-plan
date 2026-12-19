<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\CompanySetting;
use Modules\PaymentPlan\Contracts\Host\BulkSettingsReader;

final class SettingsStoreAdapter implements BulkSettingsReader
{
    public function allCompany(int $companyId): array
    {
        return CompanySetting::getAllSettings($companyId)->all();
    }

}
