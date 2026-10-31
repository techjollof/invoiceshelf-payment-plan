<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\CompanySetting;
use Modules\PaymentPlan\Contracts\Host\CompanyContext;

final class CompanyContextAdapter implements CompanyContext
{
    public function companyId(string $slug): int
    {
        $company = Company::query()
            ->where('slug', $slug)
            ->firstOrFail(['id']);

        return (int) $company->id;
    }

    public function authenticatedCustomerId(): ?int
    {
        $id = auth()->guard('customer')->id();

        return $id === null ? null : (int) $id;
    }

    public function timeZone(int $companyId): string
    {
        return CompanySetting::getSetting('time_zone', $companyId) ?: config('app.timezone');
    }
}
