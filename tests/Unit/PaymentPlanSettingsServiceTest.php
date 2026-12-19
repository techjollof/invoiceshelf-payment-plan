<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Unit;

use Carbon\CarbonImmutable;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;
use Modules\PaymentPlan\Contracts\Host\BulkSettingsReader;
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
        $this->service = new PaymentPlanSettingsService($this->store, $this->store);
    }

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();

        parent::tearDown();
    }

    public function test_it_returns_first_release_defaults(): void
    {
        $settings = $this->service->all(1);

        $this->assertTrue($settings['enable_payment_plans']);
        $this->assertSame('automatic', $settings['default_schedule_mode']);
        $this->assertTrue($settings['auto_distribute_manual_installments']);
        $this->assertSame(PaymentPlanSettingsService::SCHEDULE_MODES, $settings['allowed_schedule_modes']);
        $this->assertSame(
            PaymentPlanSettingsService::INTEREST_TYPES,
            $settings['allowed_interest_types'],
        );
        $this->assertSame('monthly', $settings['default_frequency']);
        $this->assertSame(30, $settings['default_frequency_interval_days']);
        $this->assertSame(PaymentPlanSettingsService::FREQUENCIES, $settings['allowed_frequencies']);
        $this->assertSame(
            PaymentPlanSettingsService::PARENT_STATUSES,
            $settings['allowed_parent_invoice_statuses'],
        );
        $this->assertSame(12, $settings['default_installment_count']);
        $this->assertSame(36, $settings['maximum_installment_count']);
        $this->assertSame(0, $settings['overdue_grace_period_days']);
        $this->assertFalse($settings['enable_overdue_penalties']);
        $this->assertSame('per_installment', $settings['overdue_penalty_scope']);
        $this->assertSame('installment_total', $settings['overdue_penalty_basis']);
        $this->assertSame(0.0, $settings['overdue_penalty_max_amount']);
        $this->assertSame('sent', $settings['penalty_invoice_status']);
        $this->assertFalse($settings['penalty_invoice_auto_email']);
        $this->assertTrue($settings['penalty_invoice_notify_customer']);
        $this->assertFalse($settings['penalty_invoice_notify_company_users']);
        $this->assertFalse($settings['notify_before_installment_due']);
        $this->assertFalse($settings['show_payment_plans_in_customer_portal']);
    }

    public function test_settings_are_isolated_by_company(): void
    {
        $this->service->update(1, ['default_frequency' => 'weekly']);
        $this->service->update(2, ['default_frequency' => 'quarterly']);

        $this->assertSame('weekly', $this->service->get(1, 'default_frequency'));
        $this->assertSame('quarterly', $this->service->get(2, 'default_frequency'));
    }

    public function test_manual_installment_distribution_preference_can_be_disabled(): void
    {
        $this->service->update(1, ['auto_distribute_manual_installments' => false]);

        $this->assertFalse($this->service->get(1, 'auto_distribute_manual_installments'));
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

    public function test_invalid_saved_allowed_values_and_defaults_are_normalized(): void
    {
        $this->service->update(1, [
            'allowed_schedule_modes' => ['invalid'],
            'default_schedule_mode' => 'invalid',
            'allowed_parent_invoice_statuses' => ['invalid'],
            'allowed_interest_types' => ['none'],
            'default_interest_type' => 'percentage',
            'default_installment_count' => 50,
            'maximum_installment_count' => 8,
        ]);

        $settings = $this->service->all(1);

        $this->assertSame(PaymentPlanSettingsService::SCHEDULE_MODES, $settings['allowed_schedule_modes']);
        $this->assertSame('automatic', $settings['default_schedule_mode']);
        $this->assertSame(
            PaymentPlanSettingsService::PARENT_STATUSES,
            $settings['allowed_parent_invoice_statuses'],
        );
        $this->assertSame(['none'], $settings['allowed_interest_types']);
        $this->assertSame('none', $settings['default_interest_type']);
        $this->assertSame(8, $settings['default_installment_count']);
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

    public function test_it_converts_fixed_settings_with_the_source_currency_precision(): void
    {
        $this->service->update(1, [
            'minimum_down_payment_type' => 'amount',
            'minimum_down_payment_value' => 26,
            'overdue_penalty_amount' => 25.555,
            'overdue_penalty_max_amount' => 99.999,
        ]);

        $this->assertSame(26, $this->service->minimumDownPayment(1, 1000, 0));
        $this->assertSame(25555, $this->service->overduePenaltyAmount(1, 3));
        $this->assertSame(99999, $this->service->overduePenaltyMaxAmount(1, 3));
    }

    public function test_penalty_invoice_status_is_normalized_and_delivery_requires_a_recipient(): void
    {
        $this->store->putCompany(
            1,
            PaymentPlanSettingsService::PREFIX.'penalty_invoice_status',
            'unsupported',
        );

        $this->assertSame('sent', $this->service->get(1, 'penalty_invoice_status'));

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('At least one penalty invoice notification recipient');

        $this->service->update(1, [
            'penalty_invoice_auto_email' => true,
            'penalty_invoice_notify_customer' => false,
            'penalty_invoice_notify_company_users' => false,
        ]);
    }

    public function test_it_formats_configurable_plan_references(): void
    {
        CarbonImmutable::setTestNow('2026-09-26');
        $this->service->update(1, [
            'payment_plan_reference_format' => 'PLAN-{DATE}-{INVOICE_NUMBER}-{SEQ}',
        ]);

        $planReference = $this->service->formatPlanReference(1, 'INV-000004', 2);

        $this->assertSame('PLAN-20260926-INV-000004-002', $planReference);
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

final class InMemorySettingsStore implements SettingsStore, BulkSettingsReader
{
    /**
     * @var array<int, array<string, mixed>>
     */
    private array $values = [];

    /** @var array<string, mixed> */
    private array $global = [];

    public function allCompany(int $companyId): array
    {
        return $this->values[$companyId] ?? [];
    }

    public function getCompany(int $companyId, string $key, mixed $default = null): mixed
    {
        return $this->values[$companyId][$key] ?? $default;
    }

    public function putCompany(int $companyId, string $key, mixed $value): void
    {
        $this->values[$companyId][$key] = $value;
    }

    public function getGlobal(string $key, mixed $default = null): mixed
    {
        return $this->global[$key] ?? $default;
    }

    public function putGlobal(string $key, mixed $value): void
    {
        $this->global[$key] = $value;
    }

    public function deleteGlobal(string $key): void
    {
        unset($this->global[$key]);
    }

    public function deleteCompany(int $companyId, string $key): void
    {
        unset($this->values[$companyId][$key]);
    }

    public function deleteCompanyForAll(string $key): void
    {
        foreach ($this->values as &$companyValues) {
            unset($companyValues[$key]);
        }
    }
}
