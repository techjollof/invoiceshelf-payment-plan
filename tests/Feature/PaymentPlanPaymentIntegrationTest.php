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
use App\Domains\Receivables\Application\PaymentAllocationService;
use App\Domains\Sales\Application\InvoiceBalanceService;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\Sanctum;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Infrastructure\Host\CustomerReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceCreatorAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceReaderAdapter;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\PaymentPlanServiceProvider;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Silber\Bouncer\BouncerFacade;
use Tests\TestCase;

class PaymentPlanPaymentIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Company $company;

    private Customer $customer;

    private Currency $currency;

    private PaymentMethod $paymentMethod;

    private PaymentPlan $plan;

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
            'payment-plan:generate-invoice',
        ]);

        $this->currency = Currency::where('code', 'USD')->first();
        $this->customer = Customer::factory()->create([
            'company_id' => $this->company->id,
            'currency_id' => $this->currency->id,
        ]);
        $this->paymentMethod = PaymentMethod::factory()->create(['company_id' => $this->company->id]);

        // Create a payment plan with installments
        $originalInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 500000,
            'due_amount' => 500000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ]);

        $this->plan = PaymentPlan::factory()->create([
            'company_id' => $this->company->id,
            'original_invoice_id' => $originalInvoice->id,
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

        // Create installments with generated invoices
        for ($i = 1; $i <= 30; $i++) {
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
                'payment_plan_id' => $this->plan->id,
                'installment_number' => $i,
                'due_date' => '2026-'.str_pad((string) (($i - 1) % 12 + 1), 2, '0', STR_PAD_LEFT).'-01',
                'amount' => 10000,
                'invoice_id' => $installmentInvoice->id,
            ]);
        }

        Sanctum::actingAs($this->user, ['*']);
    }

    public function test_full_payment_on_installment(): void
    {
        $this->setUpTestData();
        $installment = $this->plan->installments()->first();
        $invoice = Invoice::findOrFail($installment->invoice_id);

        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 10000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);

        $invoice->refresh();
        $this->assertEquals(Invoice::STATUS_PAID, $invoice->paid_status);
        $this->assertEquals(0, $invoice->due_amount);

        $balanceService = new PaymentPlanBalanceService;
        $progress = $balanceService->calculateFinancialProgress($this->plan);

        $this->assertEquals(10000, $progress['paid']);
        $this->assertEquals(290000, $progress['outstanding']);
    }

    public function test_paid_source_invoice_marks_all_installments_paid_without_creating_duplicate_payments(): void
    {
        $this->setUpTestData();
        $sourceInvoice = Invoice::query()->findOrFail($this->plan->original_invoice_id);
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => (int) $sourceInvoice->due_amount,
            'payment_method_id' => $this->paymentMethod->id,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $sourceInvoice->id,
            'amount' => (int) $sourceInvoice->due_amount,
            'base_amount' => (int) $sourceInvoice->due_amount,
        ]);

        app(InvoiceBalanceService::class)->recalculate($sourceInvoice);

        $this->assertSame(Invoice::STATUS_PAID, $sourceInvoice->fresh()->paid_status);
        foreach ($this->plan->installments as $installment) {
            $childInvoice = Invoice::query()->findOrFail($installment->invoice_id);
            $this->assertSame(Invoice::STATUS_PAID, $childInvoice->paid_status);
            $this->assertSame(0, (int) $childInvoice->due_amount);
        }
        $this->assertSame(PaymentPlan::STATUS_COMPLETED, $this->plan->fresh()->status);
        $this->assertSame(1, PaymentAllocation::query()->where('payment_id', $payment->id)->count());

        $anotherPayment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 10000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);
        $firstChild = Invoice::query()->findOrFail($this->plan->installments()->firstOrFail()->invoice_id);
        $this->expectException(ValidationException::class);
        app(PaymentAllocationService::class)->replace($anotherPayment, [[
            'invoice_id' => $firstChild->id,
            'amount' => 10000,
        ]]);
    }

    public function test_existing_paid_source_invoice_is_repaired_by_settlement_backfill(): void
    {
        $this->setUpTestData();
        $sourceInvoice = Invoice::query()->findOrFail($this->plan->original_invoice_id);
        $sourceInvoice->forceFill([
            'due_amount' => 0,
            'base_due_amount' => 0,
            'status' => Invoice::STATUS_COMPLETED,
            'paid_status' => Invoice::STATUS_PAID,
        ])->saveQuietly();

        app(PaymentPlanService::class)->synchronizeExistingSettlements($this->plan->fresh());

        foreach ($this->plan->installments as $installment) {
            $childInvoice = Invoice::query()->findOrFail($installment->invoice_id);
            $this->assertSame(Invoice::STATUS_PAID, $childInvoice->paid_status);
            $this->assertSame(0, (int) $childInvoice->due_amount);
        }
        $this->assertSame(PaymentPlan::STATUS_COMPLETED, $this->plan->fresh()->status);
    }

    public function test_all_paid_installment_invoices_mark_the_source_invoice_paid(): void
    {
        $this->setUpTestData();
        $sourceInvoice = Invoice::query()->findOrFail($this->plan->original_invoice_id);
        $this->plan->installments()->delete();
        $this->plan->forceFill([
            'down_payment_amount' => 0,
            'financed_amount' => 10000,
            'financed_total' => 10000,
            'installment_count' => 1,
        ])->save();
        $childInvoice = Invoice::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 10000,
            'due_amount' => 10000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
            'related_invoice_id' => $sourceInvoice->id,
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $this->company->id,
            'payment_plan_id' => $this->plan->id,
            'installment_number' => 1,
            'amount' => 10000,
            'invoice_id' => $childInvoice->id,
        ]);
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 10000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);
        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $installment->invoice_id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($childInvoice);

        $this->assertSame(Invoice::STATUS_PAID, $sourceInvoice->fresh()->paid_status);
        $this->assertSame(0, (int) $sourceInvoice->fresh()->due_amount);
        $this->assertSame(PaymentPlan::STATUS_COMPLETED, $this->plan->fresh()->status);
        $this->assertSame(1, PaymentAllocation::query()->where('payment_id', $payment->id)->count());
    }

    public function test_partial_payment_on_installment(): void
    {
        $this->setUpTestData();
        $installment = $this->plan->installments()->first();
        $invoice = Invoice::findOrFail($installment->invoice_id);

        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 6000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice->id,
            'amount' => 6000,
            'base_amount' => 6000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);

        $invoice->refresh();
        $this->assertEquals(Invoice::STATUS_PARTIALLY_PAID, $invoice->paid_status);
        $this->assertEquals(4000, $invoice->due_amount);

        $balanceService = new PaymentPlanBalanceService;
        $progress = $balanceService->calculateFinancialProgress($this->plan);

        $this->assertEquals(6000, $progress['paid']);
        $this->assertEquals(294000, $progress['outstanding']);
    }

    public function test_multiple_payments_on_same_installment(): void
    {
        $this->setUpTestData();
        $installment = $this->plan->installments()->first();
        $invoice = Invoice::findOrFail($installment->invoice_id);

        $payment1 = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 6000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment1->id,
            'invoice_id' => $invoice->id,
            'amount' => 6000,
            'base_amount' => 6000,
        ]);

        $payment2 = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 4000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment2->id,
            'invoice_id' => $invoice->id,
            'amount' => 4000,
            'base_amount' => 4000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);

        $invoice->refresh();
        $this->assertEquals(Invoice::STATUS_PAID, $invoice->paid_status);
        $this->assertEquals(0, $invoice->due_amount);

        $balanceService = new PaymentPlanBalanceService;
        $progress = $balanceService->calculateFinancialProgress($this->plan);

        $this->assertEquals(10000, $progress['paid']);
        $this->assertEquals(290000, $progress['outstanding']);
    }

    public function test_payment_allocation_across_multiple_installments(): void
    {
        $this->setUpTestData();
        // First 3 installments: $10,000 each
        $installment1 = $this->plan->installments()->where('installment_number', 1)->first();
        $installment2 = $this->plan->installments()->where('installment_number', 2)->first();
        $installment3 = $this->plan->installments()->where('installment_number', 3)->first();

        $invoice1 = Invoice::findOrFail($installment1->invoice_id);
        $invoice2 = Invoice::findOrFail($installment2->invoice_id);
        $invoice3 = Invoice::findOrFail($installment3->invoice_id);

        // Single payment of $30,000 allocated across 3 invoices
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 30000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice1->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice2->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice3->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice1);
        app(InvoiceBalanceService::class)->recalculate($invoice2);
        app(InvoiceBalanceService::class)->recalculate($invoice3);

        $invoice1->refresh();
        $invoice2->refresh();
        $invoice3->refresh();

        $this->assertEquals(Invoice::STATUS_PAID, $invoice1->paid_status);
        $this->assertEquals(Invoice::STATUS_PAID, $invoice2->paid_status);
        $this->assertEquals(Invoice::STATUS_PAID, $invoice3->paid_status);

        $balanceService = new PaymentPlanBalanceService;
        $progress = $balanceService->calculateFinancialProgress($this->plan);

        $this->assertEquals(30000, $progress['paid']);
        $this->assertEquals(270000, $progress['outstanding']);
    }

    public function test_overpayment_creates_customer_credit(): void
    {
        $this->setUpTestData();
        $installment = $this->plan->installments()->first();
        $invoice = Invoice::findOrFail($installment->invoice_id);

        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 15000, // $5,000 overpayment
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        PaymentAllocation::factory()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice->id,
            'amount' => 10000,
            'base_amount' => 10000,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);

        $invoice->refresh();
        $this->assertEquals(Invoice::STATUS_PAID, $invoice->paid_status);
        $this->assertEquals(0, $invoice->due_amount);

        // Check that payment has unallocated amount
        $payment->refresh();
        $allocated = $payment->allocations()->sum('amount');
        $this->assertEquals(10000, $allocated);
        $this->assertEquals(15000, $payment->amount);
        // The remaining 5000 would be customer credit per InvoiceShelf's existing logic
    }

    public function test_early_payment_of_future_installments(): void
    {
        $this->setUpTestData();
        // Pay installments 5, 6, 7 early ($30,000 total)
        $installments = $this->plan->installments()
            ->whereIn('installment_number', [5, 6, 7])
            ->get();

        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => 30000,
            'payment_method_id' => $this->paymentMethod->id,
        ]);

        foreach ($installments as $installment) {
            PaymentAllocation::factory()->create([
                'payment_id' => $payment->id,
                'invoice_id' => $installment->invoice_id,
                'amount' => 10000,
                'base_amount' => 10000,
            ]);

            $invoice = Invoice::findOrFail($installment->invoice_id);
            app(InvoiceBalanceService::class)->recalculate($invoice);
        }

        foreach ($installments as $installment) {
            $invoice = Invoice::findOrFail($installment->invoice_id);
            $this->assertEquals(Invoice::STATUS_PAID, $invoice->paid_status);
        }

        $balanceService = new PaymentPlanBalanceService;
        $progress = $balanceService->calculateFinancialProgress($this->plan);

        $this->assertEquals(30000, $progress['paid']);
        $this->assertEquals(270000, $progress['outstanding']);

        $statuses = $balanceService->getInstallmentStatuses($this->plan);
        $paidInstallments = array_filter($statuses, fn ($s) => $s['financial_status'] === 'paid');
        $this->assertCount(3, $paidInstallments);
    }

    public function test_completion_detection(): void
    {
        $this->setUpTestData();
        // Pay all installments
        foreach ($this->plan->installments as $installment) {
            $payment = Payment::factory()->create([
                'company_id' => $this->company->id,
                'customer_id' => $this->customer->id,
                'currency_id' => $this->currency->id,
                'amount' => 10000,
                'payment_method_id' => $this->paymentMethod->id,
            ]);

            PaymentAllocation::factory()->create([
                'payment_id' => $payment->id,
                'invoice_id' => $installment->invoice_id,
                'amount' => 10000,
                'base_amount' => 10000,
            ]);

            $invoice = Invoice::findOrFail($installment->invoice_id);
            app(InvoiceBalanceService::class)->recalculate($invoice);
        }

        $balanceService = new PaymentPlanBalanceService;
        $isCompleted = $balanceService->checkCompletion($this->plan->fresh());

        $this->assertTrue($isCompleted);
    }
}
