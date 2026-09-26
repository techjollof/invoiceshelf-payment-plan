<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Unit;

use Carbon\CarbonImmutable;
use Modules\PaymentPlan\Contracts\Host\SettingsStore;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;
use PHPUnit\Framework\TestCase;

class PaymentPlanSettingsServiceTest extends TestCase
{
    private InMemorySettingsStore $store;

    private PaymentPlanSettingsService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->store = new InMemorySettingsStore;
        $this->service = new PaymentPlanSettingsService($this->store);
    }

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();

        parent::tearDown();
    }

    public function test_it_returns_first_release_defaults(): void
    {
        $settings = $this->service->all(1);

        $this->assertSame('child', $settings['default_invoice_relationship']);
        $this->assertSame('automatic', $settings['default_schedule_mode']);
        $this->assertSame('monthly', $settings['default_frequency']);
        $this->assertSame(PaymentPlanSettingsService::FREQUENCIES, $settings['allowed_frequencies']);
        $this->assertSame(36, $settings['maximum_installment_count']);
        $this->assertTrue($settings['automatically_generate_due_invoices']);
    }

    public function test_settings_are_isolated_by_company(): void
    {
        $this->service->update(1, ['default_frequency' => 'weekly']);
        $this->service->update(2, ['default_frequency' => 'quarterly']);

        $this->assertSame('weekly', $this->service->get(1, 'default_frequency'));
        $this->assertSame('quarterly', $this->service->get(2, 'default_frequency'));
    }

    public function test_invalid_saved_frequency_falls_back_to_first_allowed_frequency(): void
    {
        $this->service->update(1, [
            'allowed_frequencies' => ['weekly', 'quarterly'],
            'default_frequency' => 'monthly',
        ]);

        $settings = $this->service->all(1);

        $this->assertSame(['weekly', 'quarterly'], $settings['allowed_frequencies']);
        $this->assertSame('weekly', $settings['default_frequency']);
    }

    public function test_it_calculates_amount_and_percentage_minimum_down_payments(): void
    {
        $this->service->update(1, [
            'minimum_down_payment_type' => 'amount',
            'minimum_down_payment_value' => 25.5,
        ]);
        $this->assertSame(2550, $this->service->minimumDownPayment(1, 10000, 2));

        $this->service->update(1, [
            'minimum_down_payment_type' => 'percentage',
            'minimum_down_payment_value' => 12.5,
        ]);
        $this->assertSame(1250, $this->service->minimumDownPayment(1, 10000, 2));
    }

    public function test_it_formats_configurable_references_and_item_names(): void
    {
        CarbonImmutable::setTestNow('2026-09-26');
        $this->service->update(1, [
            'payment_plan_reference_format' => 'PLAN-{DATE}-{INVOICE_NUMBER}-{SEQ}',
            'installment_invoice_reference_format' => '{PLAN_REFERENCE}-PART-{INSTALLMENT_NUMBER}',
            'generated_invoice_item_name_template' => '{PLAN_REFERENCE}: installment {INSTALLMENT_NUMBER}/{INSTALLMENT_COUNT} for {PARENT_INVOICE_NUMBER}',
        ]);

        $planReference = $this->service->formatPlanReference(1, 'INV-000004', 2);

        $this->assertSame('PLAN-20260926-INV-000004-002', $planReference);
        $this->assertSame(
            'PLAN-20260926-INV-000004-002-PART-03',
            $this->service->formatInstallmentReference(1, $planReference, 3),
        );
        $this->assertSame(
            'PLAN-20260926-INV-000004-002: installment 3/6 for INV-000004',
            $this->service->formatInstallmentItemName(1, $planReference, 'INV-000004', 3, 6),
        );
    }

    public function test_it_calculates_first_due_date_from_invoice_and_offset_rules(): void
    {
        CarbonImmutable::setTestNow('2026-09-26');

        $this->assertSame(
            '2026-10-15',
            $this->service->firstDueDate(1, ['due_date' => '2026-10-15']),
        );

        $this->service->update(1, [
            'default_first_due_date_rule' => 'days_after_invoice_date',
            'default_first_due_date_days' => 10,
        ]);

        $this->assertSame(
            '2026-10-04',
            $this->service->firstDueDate(1, ['invoice_date' => '2026-09-24']),
        );
    }
}

final class InMemorySettingsStore implements SettingsStore
{
    /**
     * @var array<int, array<string, mixed>>
     */
    private array $values = [];

    public function getCompany(int $companyId, string $key, mixed $default = null): mixed
    {
        return $this->values[$companyId][$key] ?? $default;
    }

    public function putCompany(int $companyId, string $key, mixed $value): void
    {
        $this->values[$companyId][$key] = $value;
    }
}
