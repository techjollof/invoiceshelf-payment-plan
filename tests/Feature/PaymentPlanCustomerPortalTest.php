<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Feature;

use App\Domains\Accounts\Models\Company;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Money\Models\Currency;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Laravel\Sanctum\Sanctum;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\PaymentPlanServiceProvider;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;
use Tests\TestCase;

final class PaymentPlanCustomerPortalTest extends TestCase
{
    use RefreshDatabase;

    private Company $company;

    private Customer $customer;

    private Customer $otherCustomer;

    private Currency $currency;

    protected function setUp(): void
    {
        parent::setUp();

        $provider = $this->app->register(PaymentPlanServiceProvider::class);
        $provider->boot();

        Artisan::call('db:seed', ['--class' => 'DatabaseSeeder', '--force' => true]);
        Artisan::call('db:seed', ['--class' => 'DemoSeeder', '--force' => true]);
        Artisan::call('migrate', [
            '--path' => 'Modules/PaymentPlan/database/migrations',
            '--force' => true,
        ]);

        $this->company = Company::query()->firstOrFail();
        $this->currency = Currency::query()->where('code', 'USD')->firstOrFail();
        $this->customer = Customer::factory()->create([
            'company_id' => $this->company->id,
            'currency_id' => $this->currency->id,
            'enable_portal' => true,
        ]);
        $this->otherCustomer = Customer::factory()->create([
            'company_id' => $this->company->id,
            'currency_id' => $this->currency->id,
            'enable_portal' => true,
        ]);

        Sanctum::actingAs($this->customer, ['*'], 'customer');
    }

    public function test_customer_portal_returns_only_the_authenticated_customers_plans(): void
    {
        $this->updateSettings([
            'show_payment_plans_in_customer_portal' => true,
        ]);

        $ownPlan = $this->createPlan($this->customer);
        $otherPlan = $this->createPlan($this->otherCustomer);

        $this->getJson($this->portalUrl())
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $ownPlan->id)
            ->assertJsonMissing(['id' => $otherPlan->id]);

        $this->getJson($this->portalUrl($otherPlan->id))
            ->assertNotFound();
    }

    public function test_customer_portal_feature_setting_hides_plan_data(): void
    {
        $plan = $this->createPlan($this->customer);

        $this->getJson($this->portalUrl())
            ->assertOk()
            ->assertJsonPath('data', []);

        $this->getJson($this->portalUrl($plan->id))
            ->assertNotFound();
    }

    public function test_customer_portal_respects_future_download_and_breakdown_settings(): void
    {
        $this->updateSettings([
            'show_payment_plans_in_customer_portal' => true,
            'show_future_installments_in_customer_portal' => false,
            'allow_customer_download_generated_invoices' => false,
            'show_interest_down_payment_breakdown' => false,
        ]);

        $plan = $this->createPlan($this->customer);
        $generatedInvoice = $this->createInvoice($this->customer);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addMonth(),
            'amount' => 5000,
            'invoice_id' => null,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 2,
            'due_date' => now()->addMonths(2),
            'amount' => 5000,
            'invoice_id' => $generatedInvoice->id,
        ]);

        $this->getJson($this->portalUrl($plan->id))
            ->assertOk()
            ->assertJsonCount(1, 'data.installments')
            ->assertJsonPath('data.installments.0.invoice.id', $generatedInvoice->id)
            ->assertJsonPath('data.installments.0.invoice.download_url', null)
            ->assertJsonMissingPath('data.breakdown');
    }

    private function createPlan(Customer $customer): PaymentPlan
    {
        $invoice = $this->createInvoice($customer);

        return PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $invoice->id,
            'customer_id' => $customer->id,
            'original_amount' => 10000,
            'down_payment_amount' => 1000,
            'financed_amount' => 9000,
            'interest_type' => PaymentPlan::INTEREST_PERCENTAGE,
            'interest_rate' => 1000,
            'interest_amount' => 900,
            'financed_total' => 9900,
            'installment_count' => 2,
            'status' => PaymentPlan::STATUS_ACTIVE,
        ]);
    }

    private function createInvoice(Customer $customer): Invoice
    {
        return Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 10000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function updateSettings(array $overrides): void
    {
        $settings = app(PaymentPlanSettingsService::class);
        $settings->update(
            (int) $this->company->id,
            array_merge($settings->all((int) $this->company->id), $overrides),
        );
    }

    private function portalUrl(?int $paymentPlanId = null): string
    {
        $url = "/api/v1/{$this->company->slug}/customer/payment-plans";

        return $paymentPlanId === null ? $url : "{$url}/{$paymentPlanId}";
    }
}
