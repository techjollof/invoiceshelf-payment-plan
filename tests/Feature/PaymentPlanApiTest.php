<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Feature;

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Money\Models\Currency;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Receivables\Models\PaymentAllocation;
use App\Domains\Receivables\Models\PaymentMethod;
use App\Domains\Sales\Application\InvoiceBalanceService;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use InvoiceShelf\Modules\Registry;
use Laravel\Sanctum\Sanctum;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Infrastructure\Host\CustomerReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceCreatorAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceReaderAdapter;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Notifications\PaymentPlanEventNotification;
use Modules\PaymentPlan\PaymentPlanServiceProvider;
use Modules\PaymentPlan\Services\PaymentPlanNotificationService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;
use Silber\Bouncer\BouncerFacade;
use Tests\TestCase;

class PaymentPlanApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Company $company;

    private Customer $customer;

    private Currency $currency;

    private Invoice $invoice;

    protected function setUp(): void
    {
        parent::setUp();

        // Register the PaymentPlan module service provider for tests
        $provider = $this->app->register(PaymentPlanServiceProvider::class);
        $provider->boot();

        // Ensure bindings are available (in case service provider register() isn't called)
        $this->app->bind(
            InvoiceCreator::class,
            InvoiceCreatorAdapter::class
        );
        $this->app->bind(
            InvoiceReader::class,
            InvoiceReaderAdapter::class
        );
        $this->app->bind(
            CustomerReader::class,
            CustomerReaderAdapter::class
        );
    }

    protected function setUpTestData(): void
    {
        Artisan::call('db:seed', ['--class' => 'DatabaseSeeder', '--force' => true]);
        Artisan::call('db:seed', ['--class' => 'DemoSeeder', '--force' => true]);

        // Run PaymentPlan migrations for the test database
        Artisan::call('migrate', ['--path' => 'Modules/PaymentPlan/database/migrations', '--force' => true]);

        // Re-enable PaymentPlan module after RefreshDatabase resets the modules table
        \DB::table('modules')->updateOrInsert(
            ['name' => 'Payment Plan'],
            ['version' => '1.0.0', 'installed' => true, 'enabled' => true, 'state' => 'installed', 'created_at' => now(), 'updated_at' => now()]
        );

        $this->user = User::find(1);
        $this->company = $this->user->companies()->first();

        // Grant Payment Plan abilities to the test user (namespaced with module slug)
        BouncerFacade::allow($this->user)->to([
            'payment-plan:view',
            'payment-plan:create',
            'payment-plan:update',
            'payment-plan:cancel',
            'payment-plan:delete',
            'payment-plan:generate-invoice',
        ]);

        $this->currency = Currency::where('code', 'USD')->first();
        $this->customer = Customer::factory()->create([
            'company_id' => $this->company->id,
            'currency_id' => $this->currency->id,
        ]);
        $this->invoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 500000, // $5,000.00
            'due_amount' => 500000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        Sanctum::actingAs($this->user, ['*']);
    }

    public function test_module_registers_its_company_settings_schema(): void
    {
        $schema = Registry::settingsFor('payment-plan');

        $this->assertNotNull($schema);
        $this->assertEqualsCanonicalizing(
            array_keys(PaymentPlanSettingsService::defaults()),
            array_column($schema->fields(), 'key'),
        );
    }

    public function test_create_payment_plan_draft(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00001',
                'original_amount' => 500000,
                'down_payment_amount' => 200000,
                'interest_type' => 'percentage',
                'interest_rate' => 1000, // 10%
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 30,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'reference',
                    'status',
                    'original_amount',
                    'down_payment_amount',
                    'financed_amount',
                    'interest_amount',
                    'financed_total',
                    'installment_count',
                ],
            ]);

        $this->assertEquals('draft', $response->json('data.status'));
        $this->assertEquals(300000, $response->json('data.financed_amount'));
        $this->assertEquals(30000, $response->json('data.interest_amount'));
        $this->assertEquals(330000, $response->json('data.financed_total'));
        $this->assertSame('child', $response->json('data.invoice_generation_mode'));

        $plan = PaymentPlan::find($response->json('data.id'));
        $this->assertNotNull($plan);
        $this->assertCount(30, $plan->installments);
    }

    public function test_create_payment_plan_with_every_n_days_frequency(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 3,
                'frequency' => 'days',
                'frequency_interval_days' => 10,
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.frequency', 'days')
            ->assertJsonPath('data.frequency_interval_days', 10);

        $plan = PaymentPlan::query()
            ->with(['installments' => fn ($query) => $query->orderBy('installment_number')])
            ->findOrFail($response->json('data.id'));

        $this->assertSame(
            ['2026-10-01', '2026-10-11', '2026-10-21'],
            $plan->installments->pluck('due_date')->map(
                static fn ($date): string => $date->format('Y-m-d'),
            )->all(),
        );
    }

    public function test_days_frequency_requires_an_interval(): void
    {
        $this->setUpTestData();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 3,
                'frequency' => 'days',
                'first_due_date' => '2026-10-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('frequency_interval_days');
    }

    public function test_create_payment_plan_with_fixed_interest(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00002',
                'original_amount' => 500000,
                'down_payment_amount' => 200000,
                'interest_type' => 'fixed',
                'interest_rate' => 0,
                'interest_amount' => 50000,
                'schedule_type' => 'automatic',
                'installment_count' => 25,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201);
        $this->assertEquals(50000, $response->json('data.interest_amount'));
        $this->assertEquals(350000, $response->json('data.financed_total'));
    }

    public function test_create_payment_plan_no_interest(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00003',
                'original_amount' => 500000,
                'down_payment_amount' => 200000,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 30,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201);
        $this->assertEquals(0, $response->json('data.interest_amount'));
        $this->assertEquals(300000, $response->json('data.financed_total'));
    }

    public function test_create_payment_plan_generates_reference_from_original_invoice(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'original_amount' => 500000,
                'down_payment_amount' => 200000,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 30,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201);
        $this->assertSame('PP-'.$this->invoice->invoice_number.'-001', $response->json('data.reference'));
    }

    public function test_original_invoice_cannot_have_multiple_payment_plans(): void
    {
        $this->setUpTestData();

        $payload = [
            'original_invoice_id' => $this->invoice->id,
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'interest_type' => 'none',
            'interest_rate' => 0,
            'interest_amount' => 0,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
        ];

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', $payload)
            ->assertStatus(201);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors('original_invoice_id');
    }

    public function test_credit_note_cannot_be_used_as_payment_plan_parent(): void
    {
        $this->setUpTestData();
        $creditNote = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 100000,
            'type' => Invoice::TYPE_CREDIT_NOTE,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $creditNote->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 1,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('original_invoice_id');
    }

    public function test_fully_paid_invoice_cannot_be_used_as_payment_plan_parent(): void
    {
        $this->setUpTestData();
        $paidInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 0,
            'status' => Invoice::STATUS_COMPLETED,
            'paid_status' => Invoice::STATUS_PAID,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $paidInvoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 1,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('original_invoice_id');
    }

    public function test_unpaid_draft_invoice_cannot_be_used_as_payment_plan_parent(): void
    {
        $this->setUpTestData();
        $draftInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 100000,
            'status' => Invoice::STATUS_DRAFT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $draftInvoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 1,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['original_invoice_id']);
    }

    public function test_eligible_invoices_endpoint_returns_only_searchable_eligible_invoices(): void
    {
        $this->setUpTestData();

        $eligibleInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'invoice_number' => 'INV-ELIGIBLE-SEARCH',
            'total' => 100000,
            'due_amount' => 100000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);
        $this->customer->update([
            'company_name' => 'Northwind Traders',
            'contact_name' => 'Ada Lovelace',
            'email' => 'billing@northwind.example',
        ]);

        PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans/eligible-invoices?search=ELIGIBLE-SEARCH&limit=20')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $eligibleInvoice->id)
            ->assertJsonPath('data.0.customer.name', $this->customer->name)
            ->assertJsonPath('data.0.currency.symbol', $this->currency->symbol);

        foreach ([
            'INV-ELIGIBLE-SEARCH',
            'Northwind',
            'Ada Lovelace',
            'billing@northwind.example',
        ] as $search) {
            $this->withHeader('company', (string) $this->company->id)
                ->getJson('/api/v1/payment-plans/eligible-invoices?search='.urlencode($search))
                ->assertOk()
                ->assertJsonPath('data.0.id', $eligibleInvoice->id);
        }

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/eligible-invoices/{$eligibleInvoice->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $eligibleInvoice->id)
            ->assertJsonPath('data.customer.name', $this->customer->name);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/eligible-invoices/{$this->invoice->id}")
            ->assertStatus(422)
            ->assertJsonValidationErrors('original_invoice_id');
    }

    public function test_generated_installment_invoice_cannot_be_used_as_payment_plan_parent(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-GENERATED',
        ]);
        $generatedInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 100000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'invoice_id' => $generatedInvoice->id,
            'amount' => 100000,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $generatedInvoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 1,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('original_invoice_id');
    }

    public function test_invoice_list_metadata_returns_parent_and_installment_relationships_in_one_request(): void
    {
        $this->setUpTestData();
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 100000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
        ]);
        $planId = DB::table('payment_plans')->insertGetId([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-LIST-METADATA',
            'original_amount' => 500000,
            'financed_amount' => 500000,
            'financed_total' => 500000,
            'installment_count' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('payment_plan_installments')->insert([
            'company_id' => $this->company->id,
            'payment_plan_id' => $planId,
            'installment_number' => 3,
            'invoice_id' => $installmentInvoice->id,
            'amount' => 100000,
            'due_date' => '2026-12-31',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans/by-invoices', [
                'invoice_ids' => [$this->invoice->id, $installmentInvoice->id],
            ])
            ->assertOk()
            ->assertJsonPath('data.0.reference', 'PP-LIST-METADATA')
            ->assertJsonPath('data.0.original_invoice_id', $this->invoice->id)
            ->assertJsonPath('data.0.installments.0.invoice_id', $installmentInvoice->id)
            ->assertJsonPath('data.0.installments.0.installment_number', 3);
    }

    public function test_create_payment_plan_zero_down_payment(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00004',
                'original_amount' => 500000,
                'down_payment_amount' => 0,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 10,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201);
        $this->assertEquals(500000, $response->json('data.financed_amount'));
        $this->assertEquals(500000, $response->json('data.financed_total'));
    }

    public function test_create_payment_plan_full_down_payment(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00005',
                'original_amount' => 500000,
                'down_payment_amount' => 500000,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 1,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(201);
        $this->assertEquals(0, $response->json('data.financed_amount'));
        $this->assertEquals(0, $response->json('data.financed_total'));
    }

    public function test_create_payment_plan_exceeds_original_amount(): void
    {
        $this->setUpTestData();
        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'reference' => 'PP-00006',
                'original_amount' => 500000,
                'down_payment_amount' => 600000,
                'interest_type' => 'none',
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 10,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ]);

        $response->assertStatus(422);
    }

    public function test_get_payment_plan(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
        ]);

        // Create installments with amounts that sum to financed_total (300000)
        for ($i = 1; $i <= 30; $i++) {
            PaymentPlanInstallment::factory()->create([
                'company_id' => $this->company->id,
                'payment_plan_id' => $plan->id,
                'installment_number' => $i,
                'due_date' => now()->addMonths($i)->format('Y-m-d'),
                'amount' => 10000,
            ]);
        }

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'reference',
                    'status',
                    'customer',
                    'original_invoice',
                    'financial_progress',
                    'installment_progress',
                    'installments',
                ],
            ]);

        $this->assertEquals('PP-00001', $response->json('data.reference'));
        $this->assertCount(30, $response->json('data.installments'));
    }

    public function test_payment_plan_resource_exposes_expired_state_and_state_actions(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'financed_total' => 100000,
            'last_due_date' => now()->subDay(),
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'amount' => 100000,
            'due_date' => now()->subDays(2),
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertOk()
            ->assertJsonPath('data.state', 'expired')
            ->assertJsonPath('data.actions.generate_invoice', false)
            ->assertJsonPath('data.actions.edit', false)
            ->assertJsonPath('data.actions.cancel', false);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}", [
                'down_payment_amount' => 0,
            ])
            ->assertForbidden();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/cancel")
            ->assertForbidden();

        $installment = $plan->installments()->firstOrFail();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertForbidden();
    }

    public function test_payment_plan_resource_exposes_partially_paid_state(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'financed_total' => 100000,
            'last_due_date' => now()->addMonth(),
        ]);
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 50000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'amount' => 100000,
            'invoice_id' => $installmentInvoice->id,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 2,
            'amount' => 50000,
            'due_date' => now()->addMonth(),
            'invoice_id' => null,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertOk()
            ->assertJsonPath('data.state', 'partially_paid')
            ->assertJsonPath('data.actions.generate_invoice', true)
            ->assertJsonPath('data.actions.edit', false)
            ->assertJsonPath('data.actions.cancel', false);
    }

    public function test_installments_expose_host_payment_actions_and_live_allocation_history(): void
    {
        $this->setUpTestData();
        BouncerFacade::allow($this->user)->to('create-payment', Payment::class);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'original_amount' => 40000,
            'outstanding_amount' => 40000,
            'plan_principal_amount' => 40000,
            'financed_amount' => 40000,
            'financed_total' => 40000,
            'installment_count' => 4,
            'last_due_date' => now()->addMonth(),
        ]);

        $createInvoice = function (string $status, string $paidStatus, int $dueAmount): Invoice {
            return Invoice::factory()->create([
                'company_id' => $this->company->id,
                'customer_id' => $this->customer->id,
                'currency_id' => $this->currency->id,
                'total' => 10000,
                'due_amount' => $dueAmount,
                'status' => $status,
                'paid_status' => $paidStatus,
                'sent' => $status !== Invoice::STATUS_DRAFT,
                'type' => Invoice::TYPE_INVOICE,
            ]);
        };

        $unpaidInvoice = $createInvoice(Invoice::STATUS_SENT, Invoice::STATUS_UNPAID, 10000);
        $draftInvoice = $createInvoice(Invoice::STATUS_DRAFT, Invoice::STATUS_UNPAID, 10000);
        $partialInvoice = $createInvoice(Invoice::STATUS_SENT, Invoice::STATUS_PARTIALLY_PAID, 6000);
        $paidInvoice = $createInvoice(Invoice::STATUS_SENT, Invoice::STATUS_PAID, 0);

        foreach ([
            [$unpaidInvoice, 1],
            [$draftInvoice, 2],
            [$partialInvoice, 3],
            [$paidInvoice, 4],
        ] as [$invoice, $number]) {
            PaymentPlanInstallment::factory()->create([
                'company_id' => $this->company->id,
                'payment_plan_id' => $plan->id,
                'installment_number' => $number,
                'due_date' => now()->addMonths($number)->format('Y-m-d'),
                'amount' => 10000,
                'invoice_id' => $invoice->id,
            ]);
        }

        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'payment_method_id' => PaymentMethod::factory()->create([
                'company_id' => $this->company->id,
            ])->id,
            'payment_number' => 'PAY-PP-00001',
            'payment_date' => '2026-10-05',
            'amount' => 14000,
            'creator_id' => $this->user->id,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $partialInvoice->id,
            'amount' => 4000,
            'base_amount' => 4000,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $paidInvoice->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($partialInvoice);
        app(InvoiceBalanceService::class)->recalculate($paidInvoice);

        $sourcePayment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'payment_method_id' => $payment->payment_method_id,
            'amount' => 1000,
            'creator_id' => $this->user->id,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $sourcePayment->id,
            'invoice_id' => $this->invoice->id,
            'amount' => 1000,
            'base_amount' => 1000,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertOk()
            ->assertJsonPath('data.actions.make_payment', true)
            ->assertJsonPath('data.installments.0.actions.make_payment', true)
            ->assertJsonPath('data.installments.0.payment_url', "/admin/payments/{$unpaidInvoice->id}/create")
            ->assertJsonPath('data.installments.1.invoice_status', Invoice::STATUS_DRAFT)
            ->assertJsonPath('data.installments.1.actions.make_payment', false)
            ->assertJsonPath('data.installments.1.invoice_url', "/admin/invoices/{$draftInvoice->id}/view")
            ->assertJsonPath('data.installments.2.actions.make_payment', true)
            ->assertJsonPath('data.installments.2.outstanding_amount', 6000)
            ->assertJsonPath('data.installments.3.financial_status', 'paid')
            ->assertJsonPath('data.installments.3.actions.make_payment', false);

        $history = collect($response->json('data.payment_history'));

        $this->assertCount(2, $history);
        $this->assertSame(
            [4000, 10000],
            $history->pluck('amount')->sort()->values()->all(),
        );
        $this->assertSame(
            [$partialInvoice->id, $paidInvoice->id],
            $history->pluck('invoice_id')->sort()->values()->all(),
        );
        $this->assertSame('PAY-PP-00001', $history->firstWhere('amount', 4000)['payment_number']);
        $this->assertSame($this->user->id, $history->firstWhere('amount', 4000)['creator_id']);
        $this->assertFalse($history->pluck('invoice_id')->contains($this->invoice->id));
    }

    public function test_payment_plan_index_reads_payment_allocations_without_using_payment_columns_on_allocation_table(): void
    {
        $this->setUpTestData();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'original_amount' => 10000,
            'outstanding_amount' => 10000,
            'plan_principal_amount' => 10000,
            'financed_amount' => 10000,
            'financed_total' => 10000,
            'installment_count' => 1,
        ]);
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 5000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addMonth()->format('Y-m-d'),
            'amount' => 10000,
            'invoice_id' => $installmentInvoice->id,
        ]);
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'payment_method_id' => PaymentMethod::factory()->create([
                'company_id' => $this->company->id,
            ])->id,
            'payment_date' => '2026-10-05',
            'amount' => 5000,
            'creator_id' => $this->user->id,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $installment->invoice_id,
            'amount' => 5000,
            'base_amount' => 5000,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans')
            ->assertOk()
            ->assertJsonPath('data.0.installments.0.payments.0.amount', 5000);
    }

    public function test_payment_plan_state_becomes_completed_from_live_installment_balances(): void
    {
        $this->setUpTestData();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'original_amount' => 10000,
            'outstanding_amount' => 10000,
            'plan_principal_amount' => 10000,
            'financed_amount' => 10000,
            'financed_total' => 10000,
            'installment_count' => 1,
            'last_due_date' => now()->addMonth(),
        ]);
        $paidInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 0,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_PAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addMonth()->format('Y-m-d'),
            'amount' => 10000,
            'invoice_id' => $paidInvoice->id,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.status', PaymentPlan::STATUS_ACTIVE)
            ->assertJsonPath('data.state', PaymentPlan::STATUS_COMPLETED);
    }

    public function test_payment_plan_resource_hides_generation_when_all_installment_invoices_exist(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'financed_total' => 100000,
            'last_due_date' => now()->addMonth(),
        ]);
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 100000,
            'due_amount' => 100000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'amount' => 100000,
            'invoice_id' => $installmentInvoice->id,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.state', 'active')
            ->assertJsonPath('data.actions.generate_invoice', false);
    }

    public function test_payment_plan_resource_exposes_draft_actions(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_DRAFT,
            'financed_total' => 100000,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'amount' => 100000,
            'invoice_id' => null,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.state', 'draft')
            ->assertJsonPath('data.actions.view', true)
            ->assertJsonPath('data.actions.edit', true)
            ->assertJsonPath('data.actions.confirm', true)
            ->assertJsonPath('data.actions.cancel', true)
            ->assertJsonPath('data.actions.generate_invoice', false);
    }

    public function test_payment_plan_resource_exposes_active_actions_for_missing_invoices(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'financed_total' => 100000,
            'last_due_date' => now()->addMonth(),
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'amount' => 100000,
            'due_date' => now()->addMonth(),
            'invoice_id' => null,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.state', 'active')
            ->assertJsonPath('data.actions.view', true)
            ->assertJsonPath('data.actions.edit', true)
            ->assertJsonPath('data.actions.confirm', false)
            ->assertJsonPath('data.actions.cancel', true)
            ->assertJsonPath('data.actions.generate_invoice', true);
    }

    public function test_payment_plan_resource_exposes_read_only_terminal_actions(): void
    {
        $this->setUpTestData();

        foreach ([PaymentPlan::STATUS_COMPLETED, PaymentPlan::STATUS_CANCELLED] as $status) {
            $plan = PaymentPlan::factory()->create([
                'company_id' => $this->company->id,
                'original_invoice_id' => $this->invoice->id,
                'customer_id' => $this->customer->id,
                'reference' => 'PP-TERMINAL-'.strtoupper($status),
                'status' => $status,
                'financed_total' => 100000,
            ]);

            $this->withHeader('company', (string) $this->company->id)
                ->getJson("/api/v1/payment-plans/{$plan->id}")
                ->assertOk()
                ->assertJsonPath('data.state', $status)
                ->assertJsonPath('data.actions.view', true)
                ->assertJsonPath('data.actions.edit', false)
                ->assertJsonPath('data.actions.confirm', false)
                ->assertJsonPath('data.actions.cancel', false)
                ->assertJsonPath('data.actions.generate_invoice', false)
                ->assertJsonPath('data.actions.view_history', true);
        }
    }

    public function test_list_payment_plans(): void
    {
        $this->setUpTestData();
        PaymentPlan::factory()->count(5)->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data',
                'meta',
            ]);

        $this->assertCount(5, $response->json('data'));
    }

    public function test_list_payment_plans_with_filters(): void
    {
        $this->setUpTestData();
        PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => 'active',
        ]);

        PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => 'completed',
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans?status=active');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
        $this->assertEquals('active', $response->json('data.0.status'));
    }

    public function test_confirm_payment_plan(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'draft',
        ]);

        // Create installments with amounts that sum to financed_total (300000)
        $baseAmount = 10000; // 300000 / 30 = 10000
        for ($i = 1; $i <= 30; $i++) {
            $amount = ($i === 30) ? 10000 : 10000; // Last one gets remainder if any
            PaymentPlanInstallment::factory()->create([
                'company_id' => $this->company->id,
                'payment_plan_id' => $plan->id,
                'installment_number' => $i,
                'due_date' => now()->addMonths($i)->format('Y-m-d'),
                'amount' => $amount,
            ]);
        }

        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/confirm");

        $response->assertStatus(200);
        $this->assertEquals('active', $response->json('data.status'));
        $this->assertNotNull($response->json('data.confirmed_at'));

        $plan->refresh();
        $this->assertEquals('active', $plan->status);
    }

    public function test_generate_installment_invoice(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00007',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'active',
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => '2026-10-01',
            'amount' => 12345,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice");

        $response->assertStatus(200)
            ->assertJsonPath('invoice.total', 12345)
            ->assertJsonPath('invoice.due_amount', 12345);

        $installment->refresh();
        $invoice = Invoice::with('items')->findOrFail($installment->invoice_id);

        $this->assertSame($this->company->id, $invoice->company_id);
        $this->assertSame($this->customer->id, $invoice->customer_id);
        $this->assertSame($this->currency->id, $invoice->currency_id);
        $this->assertSame('2026-10-01', substr((string) $invoice->due_date, 0, 10));
        $this->assertSame(12345, $invoice->total);
        $this->assertSame(12345, $invoice->due_amount);
        $this->assertNotNull($invoice->invoice_number);
        $this->assertNotSame($plan->reference.'-I01', $invoice->invoice_number);
        $this->assertSame($plan->reference.'-I01', $invoice->reference_number);
        $this->assertSame($this->invoice->id, $invoice->related_invoice_id);
        $this->assertSame($plan->original_invoice_id, $plan->fresh()->original_invoice_id);
        $this->assertCount(1, $invoice->items);
        $this->assertSame(12345, $invoice->items->first()->price);
        $this->assertSame(
            "Payment Plan Installment 1 of {$plan->installment_count}",
            $invoice->items->first()->name,
        );
        $this->assertSame(
            "Parent Invoice: {$this->invoice->invoice_number}\n"
                ."Relationship: Child invoice of parent\n"
                ."Payment Plan: {$plan->reference}",
            $invoice->items->first()->description,
        );
        $this->assertSame(
            1,
            substr_count(
                $invoice->items->first()->name,
                "Payment Plan Installment 1 of {$plan->installment_count}",
            ),
        );
        $this->assertStringNotContainsString('Original Invoice:', $invoice->items->first()->description);

        $secondResponse = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice");

        $secondResponse->assertStatus(200)
            ->assertJsonPath('invoice.id', $invoice->id);
    }

    public function test_generated_foreign_currency_installment_preserves_exchange_rate_and_base_amounts(): void
    {
        $this->setUpTestData();
        $foreignCurrency = Currency::where('code', 'EUR')->firstOrFail();
        $this->customer->update(['currency_id' => $foreignCurrency->id]);
        $this->invoice->update([
            'currency_id' => $foreignCurrency->id,
            'exchange_rate' => 1.25,
        ]);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-FOREIGN-CURRENCY',
            'original_amount' => 500000,
            'financed_amount' => 300000,
            'financed_total' => 300000,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'last_due_date' => now()->addMonth(),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => '2026-10-01',
            'amount' => 10000,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertStatus(200)
            ->assertJsonPath('invoice.total', 10000);

        $invoice = Invoice::with('items')->findOrFail($installment->fresh()->invoice_id);

        $this->assertSame(1.25, (float) $invoice->exchange_rate);
        $this->assertSame(12500, $invoice->base_total);
        $this->assertSame(12500, $invoice->base_sub_total);
        $this->assertSame(12500, $invoice->base_due_amount);
        $this->assertSame(1.25, (float) $invoice->items->first()->exchange_rate);
        $this->assertSame(12500, $invoice->items->first()->base_total);
    }

    public function test_generate_independent_installment_invoice(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-INDEPENDENT',
            'original_amount' => 500000,
            'financed_amount' => 300000,
            'financed_total' => 300000,
            'invoice_generation_mode' => PaymentPlan::INVOICE_GENERATION_INDEPENDENT,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'last_due_date' => now()->addMonth(),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addMonth(),
            'amount' => 12345,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertStatus(200);

        $invoice = Invoice::with('items')->findOrFail($installment->fresh()->invoice_id);

        $this->assertNotNull($invoice->invoice_number);
        $this->assertNotSame($plan->reference.'-I01', $invoice->invoice_number);
        $this->assertSame($plan->reference.'-I01', $invoice->reference_number);
        $this->assertNull($invoice->related_invoice_id);
        $this->assertSame(
            "Payment Plan Installment 1 of {$plan->installment_count}",
            $invoice->items->first()->name,
        );
        $this->assertSame(
            "Source Invoice: {$this->invoice->invoice_number}\n"
                ."Relationship: Independent invoice\n"
                ."Payment Plan: {$plan->reference}",
            $invoice->items->first()->description,
        );
        $this->assertStringNotContainsString('Parent Invoice:', $invoice->items->first()->description);
    }

    public function test_cancel_payment_plan(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'active',
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/cancel");

        $response->assertStatus(200);
        $plan->refresh();
        $this->assertEquals('cancelled', $plan->status);
        $this->assertNotNull($plan->cancelled_at);
    }

    public function test_delete_draft_payment_plan_removes_unguarded_installments(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_DRAFT,
            'financed_total' => 30000,
        ]);
        PaymentPlanInstallment::factory()->count(2)->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'amount' => 15000,
            'invoice_id' => null,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.actions.delete', true);

        $this->withHeader('company', (string) $this->company->id)
            ->deleteJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk();

        $this->assertDatabaseMissing('payment_plans', ['id' => $plan->id]);
        $this->assertDatabaseMissing('payment_plan_installments', ['payment_plan_id' => $plan->id]);
        $this->assertDatabaseHas('payment_plan_activities', [
            'payment_plan_id' => $plan->id,
            'action' => 'deleted',
        ]);
    }

    public function test_schedule_actions_preserve_total_and_record_activity(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_DRAFT,
            'schedule_type' => PaymentPlan::SCHEDULE_AUTOMATIC,
            'financed_total' => 30000,
            'installment_count' => 3,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
        ]);
        $first = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => '2026-10-01',
            'amount' => 10000,
        ]);
        $second = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 2,
            'due_date' => '2026-11-01',
            'amount' => 10000,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 3,
            'due_date' => '2026-12-01',
            'amount' => 10000,
        ]);

        $merge = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/merge", [
                'installment_ids' => [$first->id, $second->id],
                'due_date' => '2026-11-15',
            ])
            ->assertOk()
            ->json('data');

        $this->assertSame(2, $merge['installment_count']);
        $this->assertSame(30000, array_sum(array_column($merge['installments'], 'amount')));

        $merged = collect($merge['installments'])->firstWhere('amount', 20000);
        $split = $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$merged['id']}/split", [
                'installments' => [
                    ['due_date' => '2026-11-15', 'amount' => 12000],
                    ['due_date' => '2026-12-15', 'amount' => 8000],
                ],
            ])
            ->assertOk()
            ->json('data');

        $this->assertSame(3, $split['installment_count']);
        $this->assertSame(30000, array_sum(array_column($split['installments'], 'amount')));

        $rescheduledId = $split['installments'][0]['id'];
        $rescheduled = $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}/installments/reschedule", [
                'installments' => [
                    ['id' => $rescheduledId, 'due_date' => '2027-01-01'],
                ],
            ])
            ->assertOk()
            ->json('data.installments');

        $this->assertSame(
            '2027-01-01T00:00:00.000000Z',
            collect($rescheduled)->firstWhere('id', $rescheduledId)['due_date'],
        );

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/recalculate")
            ->assertOk()
            ->assertJsonPath('data.installment_count', 3);

        foreach (['installments_merged', 'installment_split', 'installments_rescheduled', 'schedule_recalculated'] as $action) {
            $this->assertDatabaseHas('payment_plan_activities', [
                'payment_plan_id' => $plan->id,
                'action' => $action,
            ]);
        }
    }

    public function test_generated_installment_blocks_schedule_mutations_and_plan_delete(): void
    {
        $this->setUpTestData();
        $generatedInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
        ]);
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_DRAFT,
            'financed_total' => 10000,
            'installment_count' => 1,
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'amount' => 10000,
            'invoice_id' => $generatedInvoice->id,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->deleteJson("/api/v1/payment-plans/{$plan->id}")
            ->assertForbidden();

        $this->withHeader('company', (string) $this->company->id)
            ->deleteJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}")
            ->assertForbidden();
    }

    public function test_cannot_cancel_plan_with_payments(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'active',
        ]);

        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 5000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => '2026-10-01',
            'amount' => 10000,
            'invoice_id' => $installmentInvoice->id,
        ]);

        $this->expectException(\InvalidArgumentException::class);
        app(PaymentPlanService::class)->cancel($plan);
    }

    public function test_cannot_cancel_plan_with_generated_installment_invoice(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'active',
        ]);

        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 10000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => '2026-10-01',
            'amount' => 10000,
            'invoice_id' => $installmentInvoice->id,
        ]);

        $this->expectException(\InvalidArgumentException::class);

        app(PaymentPlanService::class)->cancel($plan);
    }

    public function test_get_payment_plan_progress(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-00001',
            'original_amount' => 500000,
            'down_payment_amount' => 200000,
            'financed_amount' => 300000,
            'interest_type' => 'none',
            'interest_amount' => 0,
            'financed_total' => 300000,
            'schedule_type' => 'automatic',
            'installment_count' => 30,
            'frequency' => 'monthly',
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2029-03-01',
            'status' => 'active',
        ]);

        // Create installments with amounts that sum to financed_total (300000)
        for ($i = 1; $i <= 30; $i++) {
            PaymentPlanInstallment::factory()->create([
                'company_id' => $this->company->id,
                'payment_plan_id' => $plan->id,
                'installment_number' => $i,
                'due_date' => now()->addMonths($i)->format('Y-m-d'),
                'amount' => 10000,
            ]);
        }

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}/progress");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'financial',
                'schedule',
                'installments',
            ]);
    }

    public function test_get_payment_plans_linked_to_original_invoice(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-LINKED',
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'invoice_id' => $this->invoice->id,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/by-invoice/{$this->invoice->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [[
                    'id',
                    'reference',
                    'status',
                    'financed_total',
                    'invoice_generation_mode',
                    'original_invoice' => ['id', 'invoice_number'],
                    'actions' => ['view', 'edit'],
                    'installment_progress' => ['paid', 'total'],
                    'installments',
                ]],
            ])
            ->assertJsonPath('data.0.original_invoice.id', $this->invoice->id)
            ->assertJsonPath('data.0.installment_progress.total', 1)
            ->assertJsonPath('data.0.installments.0.invoice_id', $this->invoice->id);
        $this->assertSame([$plan->id], array_column($response->json('data'), 'id'));
    }

    public function test_get_payment_plans_linked_to_installment_invoice(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-INSTALLMENT-LINKED',
        ]);
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
        ]);
        PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'invoice_id' => $installmentInvoice->id,
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/by-invoice/{$installmentInvoice->id}");

        $response->assertStatus(200);
        $this->assertSame([$plan->id], array_column($response->json('data'), 'id'));
    }

    public function test_multi_company_isolation(): void
    {
        $this->setUpTestData();
        $otherCompany = Company::factory()->create();
        $otherUser = User::factory()->create(['company_id' => $otherCompany->id]);
        $otherCustomer = Customer::factory()->create(['company_id' => $otherCompany->id, 'currency_id' => $this->currency->id]);
        $otherInvoice = Invoice::factory()->create([
            'company_id' => $otherCompany->id,
            'customer_id' => $otherCustomer->id,
            'currency_id' => $this->currency->id,
            'total' => 500000,
            'due_amount' => 500000,
        ]);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $otherCompany->id,
            'original_invoice_id' => $otherInvoice->id,
            'customer_id' => $otherCustomer->id,
            'reference' => 'PP-OTHER',
        ]);

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertStatus(403); // Forbidden because it belongs to another company
    }

    public function test_company_owner_can_view_payment_plan_settings(): void
    {
        $this->setUpTestData();

        $response = $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans/settings');

        $response->assertOk()
            ->assertJsonPath('data.default_invoice_relationship', 'child')
            ->assertJsonPath('data.default_schedule_mode', 'automatic')
            ->assertJsonPath('data.auto_distribute_manual_installments', true)
            ->assertJsonPath('data.default_frequency', 'monthly')
            ->assertJsonPath('data.default_frequency_interval_days', 30)
            ->assertJsonPath('data.allowed_frequencies', ['weekly', 'biweekly', 'monthly', 'quarterly', 'days'])
            ->assertJsonPath('data.maximum_installment_count', 36)
            ->assertJsonPath('data.allowed_parent_invoice_statuses', ['SENT', 'VIEWED', 'PARTIALLY_PAID'])
            ->assertJsonPath('data.default_generated_invoice_status', 'sent')
            ->assertJsonPath('data.penalty_invoice_status', 'sent')
            ->assertJsonPath('data.penalty_invoice_auto_email', false);
    }

    public function test_settings_reject_invalid_penalty_invoice_delivery_configuration(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['penalty_invoice_status'] = 'unsupported';

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('penalty_invoice_status');

        $settings['penalty_invoice_status'] = 'draft';
        $settings['penalty_invoice_auto_email'] = true;
        $settings['penalty_invoice_notify_customer'] = false;
        $settings['penalty_invoice_notify_company_users'] = false;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('penalty_invoice_notify_customer');
    }

    public function test_payment_plan_settings_are_loaded_with_one_company_settings_query(): void
    {
        $this->setUpTestData();
        DB::flushQueryLog();
        DB::enableQueryLog();

        app(PaymentPlanSettingsService::class)->all($this->company->id);

        $companySettingQueries = collect(DB::getQueryLog())
            ->filter(fn (array $query): bool => str_contains($query['query'], 'company_settings'));

        $this->assertCount(1, $companySettingQueries);
    }

    public function test_company_owner_can_disable_manual_installment_auto_distribution(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['auto_distribute_manual_installments'] = false;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk()
            ->assertJsonPath('data.auto_distribute_manual_installments', false);
    }

    public function test_user_without_module_settings_permission_cannot_update_payment_plan_settings(): void
    {
        $this->setUpTestData();
        $user = User::factory()->create(['role' => 'user']);
        $user->companies()->attach($this->company->id);
        Sanctum::actingAs($user, ['*']);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $this->settingsPayload())
            ->assertForbidden();
    }

    public function test_settings_reject_default_frequency_that_is_not_allowed(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['allowed_frequencies'] = ['weekly'];
        $settings['default_frequency'] = 'monthly';

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['default_frequency']);
    }

    public function test_company_settings_are_enforced_when_creating_a_plan(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['require_down_payment'] = true;
        $settings['minimum_down_payment_type'] = 'percentage';
        $settings['minimum_down_payment_value'] = 10;
        $settings['maximum_interest_percentage'] = 5;
        $settings['maximum_installment_count'] = 2;
        $settings['default_installment_count'] = 2;
        $settings['allowed_frequencies'] = ['monthly'];

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'interest_type' => 'percentage',
                'interest_rate' => 600,
                'schedule_type' => 'automatic',
                'installment_count' => 3,
                'frequency' => 'weekly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'down_payment_amount',
                'interest_rate',
                'installment_count',
                'frequency',
            ]);
    }

    public function test_company_settings_reject_a_disallowed_invoice_relationship_when_creating_a_plan(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['allowed_invoice_relationship_modes'] = ['child'];

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 2,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
                'invoice_generation_mode' => 'independent',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('invoice_generation_mode');
    }

    public function test_company_settings_reject_a_disallowed_invoice_relationship_when_updating_a_plan(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'invoice_generation_mode' => PaymentPlan::INVOICE_GENERATION_CHILD,
        ]);
        $settings = $this->settingsPayload();
        $settings['allowed_invoice_relationship_modes'] = ['child'];

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}", [
                'invoice_generation_mode' => 'independent',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('invoice_generation_mode');
    }

    public function test_service_rejects_a_disallowed_invoice_relationship_when_updating_a_plan(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['allowed_invoice_relationship_modes'] = ['child'];
        app(PaymentPlanSettingsService::class)->update($this->company->id, $settings);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'original_amount' => $this->invoice->total,
            'outstanding_amount' => $this->invoice->due_amount,
            'plan_principal_amount' => $this->invoice->due_amount,
            'source_currency_id' => $this->currency->id,
            'financed_amount' => $this->invoice->due_amount,
            'financed_total' => $this->invoice->due_amount,
            'invoice_generation_mode' => PaymentPlan::INVOICE_GENERATION_CHILD,
            'installment_count' => 2,
            'first_due_date' => '2026-10-01',
            'last_due_date' => '2026-11-01',
        ]);

        $data = new PaymentPlanData(
            companyId: $this->company->id,
            originalInvoiceId: $this->invoice->id,
            customerId: $this->customer->id,
            reference: $plan->reference,
            status: $plan->status,
            originalAmount: $plan->original_amount,
            downPaymentAmount: $plan->down_payment_amount,
            interestType: $plan->interest_type,
            interestRate: $plan->interest_rate,
            interestAmount: $plan->interest_amount,
            financedAmount: $plan->financed_amount,
            financedTotal: $plan->financed_total,
            scheduleType: $plan->schedule_type,
            installmentCount: $plan->installment_count,
            frequency: $plan->frequency,
            frequencyIntervalDays: $plan->frequency_interval_days,
            firstDueDate: $plan->first_due_date->format('Y-m-d'),
            lastDueDate: $plan->last_due_date->format('Y-m-d'),
            invoiceGenerationMode: PaymentPlan::INVOICE_GENERATION_INDEPENDENT,
        );

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('The selected invoice relationship is not allowed for this company.');

        app(PaymentPlanService::class)->updateDraft($plan, $data);
    }

    public function test_disabled_payment_plans_block_new_plan_creation(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['enable_payment_plans'] = false;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'schedule_type' => 'automatic',
                'installment_count' => 2,
                'frequency' => 'monthly',
                'first_due_date' => '2026-10-01',
            ])
            ->assertForbidden();
    }

    public function test_disabled_company_payment_plans_lock_other_company_settings(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['enable_payment_plans'] = false;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $blocked = $settings;
        $blocked['enable_payment_plans'] = false;
        $blocked['default_installment_count'] = 24;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $blocked)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('default_installment_count');

        $reenable = $settings;
        $reenable['enable_payment_plans'] = true;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $reenable)
            ->assertOk()
            ->assertJsonPath('data.enable_payment_plans', true);
    }

    public function test_super_admin_can_disable_payment_plans_globally(): void
    {
        $this->setUpTestData();

        $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans/administration')
            ->assertOk()
            ->assertJsonPath('data.enabled', true);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/administration', ['enabled' => false])
            ->assertOk()
            ->assertJsonPath('data.enabled', false);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans/settings')
            ->assertOk()
            ->assertJsonPath('data.global_enabled', false);
    }

    public function test_global_disable_blocks_company_payment_plan_writes(): void
    {
        $this->setUpTestData();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'installment_count' => 1,
            'last_due_date' => now()->addMonth(),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addWeek(),
            'amount' => 25000,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/administration', ['enabled' => false])
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'installment_count' => 2,
            ])
            ->assertForbidden();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertForbidden();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/cancel")
            ->assertForbidden();
    }

    public function test_new_plan_uses_company_defaults_and_reference_template(): void
    {
        $this->setUpTestData();
        $this->invoice->update([
            'invoice_date' => '2026-09-24',
            'due_date' => '2026-10-15',
        ]);
        $settings = $this->settingsPayload();
        $settings['default_invoice_relationship'] = 'independent';
        $settings['default_schedule_mode'] = 'automatic';
        $settings['allowed_frequencies'] = ['weekly', 'monthly'];
        $settings['default_frequency'] = 'weekly';
        $settings['default_interest_type'] = 'none';
        $settings['payment_plan_reference_format'] = 'PLAN-{INVOICE_NUMBER}-{SEQ}';

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', [
                'original_invoice_id' => $this->invoice->id,
                'down_payment_amount' => 0,
                'installment_count' => 2,
            ])
            ->assertCreated()
            ->assertJsonPath('data.reference', 'PLAN-'.$this->invoice->invoice_number.'-001')
            ->assertJsonPath('data.interest_type', 'none')
            ->assertJsonPath('data.schedule_type', 'automatic')
            ->assertJsonPath('data.frequency', 'weekly')
            ->assertJsonPath('data.first_due_date', '2026-10-15')
            ->assertJsonPath('data.invoice_generation_mode', 'independent');
    }

    public function test_generated_invoice_uses_configured_draft_status_and_templates(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['default_generated_invoice_status'] = 'draft';
        $settings['installment_invoice_reference_format'] = '{PLAN_REFERENCE}-PART-{INSTALLMENT_NUMBER}';
        $settings['generated_invoice_item_name_template'] = '{PLAN_REFERENCE} installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}';

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'reference' => 'PP-TEMPLATE',
            'status' => PaymentPlan::STATUS_ACTIVE,
            'installment_count' => 2,
            'last_due_date' => now()->addMonth(),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addWeek(),
            'amount' => 25000,
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertOk();

        $invoice = Invoice::with('items')->findOrFail($installment->fresh()->invoice_id);

        $this->assertSame(Invoice::STATUS_DRAFT, $invoice->status);
        $this->assertFalse((bool) $invoice->sent);
        $this->assertSame('PP-TEMPLATE-PART-01', $invoice->reference_number);
        $this->assertStringContainsString(
            'PP-TEMPLATE installment 1 of 2',
            $invoice->items->first()->name,
        );
    }

    public function test_active_plan_editing_and_cancellation_can_be_disabled(): void
    {
        $this->setUpTestData();
        $settings = $this->settingsPayload();
        $settings['allow_editing_active_plans'] = false;
        $settings['allow_cancelling_active_plans'] = false;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'last_due_date' => now()->addMonth(),
        ]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.actions.edit', false)
            ->assertJsonPath('data.actions.cancel', false);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}", ['down_payment_amount' => 0])
            ->assertForbidden();

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/cancel")
            ->assertForbidden();
    }

    public function test_scheduler_respects_automatic_generation_and_lead_days(): void
    {
        $this->setUpTestData();
        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'installment_count' => 1,
            'last_due_date' => now()->addDays(3),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addDays(3),
            'amount' => 25000,
        ]);
        $settings = $this->settingsPayload();
        $settings['automatically_generate_due_invoices'] = false;
        $settings['generate_invoices_before_due_days'] = 3;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        Artisan::call('payment-plan:generate-invoices');
        $this->assertNull($installment->fresh()->invoice_id);

        $settings['automatically_generate_due_invoices'] = true;
        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/administration', ['enabled' => false])
            ->assertOk();

        Artisan::call('payment-plan:generate-invoices');
        $this->assertNull($installment->fresh()->invoice_id);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/administration', ['enabled' => true])
            ->assertOk();

        Artisan::call('payment-plan:generate-invoices');
        $this->assertNotNull($installment->fresh()->invoice_id);
    }

    public function test_due_reminders_are_delivered_once_even_when_the_invoice_was_generated_early(): void
    {
        Notification::fake();
        $this->setUpTestData();
        $this->customer->update(['email' => 'customer@example.com']);

        $settings = $this->settingsPayload();
        $settings['notify_before_installment_due'] = true;
        $settings['notify_before_installment_due_days'] = 3;

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/settings', $settings)
            ->assertOk();

        $plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $this->invoice->id,
            'customer_id' => $this->customer->id,
            'status' => PaymentPlan::STATUS_ACTIVE,
            'installment_count' => 1,
            'last_due_date' => now()->addDays(2),
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_number' => 1,
            'due_date' => now()->addDays(2),
            'amount' => 25000,
            'invoice_id' => $this->invoice->id,
        ]);

        $service = app(PaymentPlanNotificationService::class);

        $this->assertSame(1, $service->notifyDueInstallments());
        $this->assertSame(0, $service->notifyDueInstallments());
        $this->assertDatabaseHas('payment_plan_notification_deliveries', [
            'company_id' => $this->company->id,
            'payment_plan_id' => $plan->id,
            'installment_id' => $installment->id,
            'event' => 'installment_due_soon',
            'channel' => 'email',
            'recipient' => 'customer@example.com',
            'status' => 'delivered',
            'attempt_count' => 1,
        ]);
        Notification::assertSentTo($this->customer, PaymentPlanEventNotification::class);
    }

    public function test_unauthorized_access(): void
    {
        // Create test data without authentication
        Artisan::call('db:seed', ['--class' => 'DatabaseSeeder', '--force' => true]);
        Artisan::call('db:seed', ['--class' => 'DemoSeeder', '--force' => true]);
        Artisan::call('migrate', ['--path' => 'Modules/PaymentPlan/database/migrations', '--force' => true]);

        \DB::table('modules')->updateOrInsert(
            ['name' => 'Payment Plan'],
            ['version' => '1.0.0', 'installed' => true, 'enabled' => true, 'state' => 'installed', 'created_at' => now(), 'updated_at' => now()]
        );

        $user = User::find(1);
        $company = $user->companies()->first();
        $currency = Currency::where('code', 'USD')->first();
        $customer = Customer::factory()->create([
            'company_id' => $company->id,
            'currency_id' => $currency->id,
        ]);
        $invoice = Invoice::factory()->create([
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'currency_id' => $currency->id,
            'total' => 500000,
            'due_amount' => 500000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $company->id,
            'original_invoice_id' => $invoice->id,
            'customer_id' => $customer->id,
            'reference' => 'PP-00001',
        ]);

        // Make request without authentication
        $response = $this->getJson("/api/v1/payment-plans/{$plan->id}");

        $response->assertStatus(401);
    }

    /**
     * @return array<string, mixed>
     */
    private function settingsPayload(): array
    {
        return [
            'enable_payment_plans' => true,
            'default_invoice_relationship' => 'child',
            'default_schedule_mode' => 'automatic',
            'auto_distribute_manual_installments' => true,
            'allowed_schedule_modes' => ['automatic', 'manual'],
            'allowed_invoice_relationship_modes' => ['child', 'independent'],
            'allowed_interest_types' => ['none', 'percentage', 'fixed'],
            'allowed_frequencies' => ['weekly', 'biweekly', 'monthly', 'quarterly', 'days'],
            'default_frequency' => 'monthly',
            'default_frequency_interval_days' => 30,
            'default_installment_count' => 12,
            'default_first_due_date_rule' => 'invoice_due_date',
            'default_first_due_date_days' => 0,
            'default_interest_type' => 'none',
            'maximum_interest_percentage' => 100,
            'require_down_payment' => false,
            'minimum_down_payment_type' => 'amount',
            'minimum_down_payment_value' => 0,
            'maximum_installment_count' => 36,
            'payment_plan_reference_format' => 'PP-{INVOICE_NUMBER}-{SEQ}',
            'installment_invoice_reference_format' => '{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}',
            'automatically_generate_due_invoices' => true,
            'generate_invoices_before_due_days' => 0,
            'default_generated_invoice_status' => 'sent',
            'generated_invoice_item_name_template' => 'Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}',
            'allow_editing_active_plans' => true,
            'allow_cancelling_active_plans' => true,
            'allowed_parent_invoice_statuses' => ['SENT', 'VIEWED', 'PARTIALLY_PAID'],
            'show_payment_plan_panel_on_invoice_detail' => true,
            'show_create_payment_plan_on_invoice_create' => true,
            'overdue_grace_period_days' => 0,
            'enable_overdue_penalties' => false,
            'overdue_penalty_type' => 'percentage',
            'overdue_penalty_percentage' => 0,
            'overdue_penalty_amount' => 0,
            'overdue_penalty_max_amount' => 0,
            'overdue_penalty_scope' => 'per_installment',
            'overdue_penalty_basis' => 'installment_total',
            'penalty_invoice_status' => 'sent',
            'penalty_invoice_auto_email' => false,
            'penalty_invoice_notify_customer' => true,
            'penalty_invoice_notify_company_users' => false,
            'penalty_invoice_attach_pdf' => true,
            'notify_before_installment_due' => false,
            'notify_before_installment_due_days' => 3,
            'notify_before_installment_due_recipients' => ['customer'],
            'notify_before_installment_due_channels' => ['email'],
            'notify_when_installment_invoice_generated' => false,
            'notify_when_installment_invoice_generated_recipients' => ['customer'],
            'notify_when_installment_invoice_generated_channels' => ['email'],
            'generated_invoice_template_source' => 'parent',
            'automatically_email_generated_invoices' => false,
            'generated_invoice_attachment' => 'none',
            'generated_invoice_notes_template' => '',
            'show_payment_plans_in_customer_portal' => false,
            'show_future_installments_in_customer_portal' => true,
            'allow_customer_download_generated_invoices' => true,
            'show_interest_down_payment_breakdown' => true,
        ];
    }
}
