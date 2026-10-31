<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Platform\Operations\Models\Setting;

final class PaymentPlanGlobalSettingsService
{
    private const ENABLED_KEY = 'module.payment-plan.enabled';

    public function enabled(): bool
    {
        $stored = Setting::getSetting(self::ENABLED_KEY);

        return $stored === null || filter_var($stored, FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * @return array{enabled: bool}
     */
    public function all(): array
    {
        return ['enabled' => $this->enabled()];
    }

    /**
     * @return array{enabled: bool}
     */
    public function update(bool $enabled): array
    {
        Setting::setSetting(self::ENABLED_KEY, $enabled ? '1' : '0');

        return $this->all();
    }
}
