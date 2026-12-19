<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use InvoiceShelf\Modules\Contracts\Host\SettingsStore;

final class PaymentPlanGlobalSettingsService
{
    private const ENABLED_KEY = 'module.payment-plan.enabled';

    public function __construct(private readonly ?SettingsStore $settings = null) {}

    public function enabled(): bool
    {
        $stored = $this->store()->getGlobal(self::ENABLED_KEY);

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
        $this->store()->putGlobal(self::ENABLED_KEY, $enabled ? '1' : '0');

        return $this->all();
    }

    private function store(): SettingsStore
    {
        return $this->settings ?? app(SettingsStore::class);
    }
}
