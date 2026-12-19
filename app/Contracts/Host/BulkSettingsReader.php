<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * PaymentPlan-only extension for the SDK settings boundary.
 *
 * The module SDK intentionally exposes one-key reads and writes. Loading the
 * complete company settings map is kept as a narrow host adapter so the
 * settings page can hydrate in one query.
 */
interface BulkSettingsReader
{
    /**
     * @return array<string, mixed>
     */
    public function allCompany(int $companyId): array;
}
