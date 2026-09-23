<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Feature;

use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Money\Models\Currency;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Mockery\MockInterface;
use Modules\PaymentPlan\Contracts\Host\PaymentPlanInvoiceCreator;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\PaymentPlanServiceProvider;
use Modules\PaymentPlan\Services\PaymentPlanInvoiceService;
use Tests\TestCase;

class PaymentPlanInvoiceServiceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->app->register(PaymentPlanServiceProvider::class);
        Artisan::call('db:seed', ['--class' => 'DatabaseSeeder', '--force' => true]);
        Artisan::call('db:seed', ['--class' => 'DemoSeeder', '--force' => true]);
        Artisan::call('migrate', ['--path' => 'Modules/PaymentPlan/database/migrations', '--force' => true]);
    }

    public function test_existing_installment_invoice_is_returned_without_creating_another_invoice(): void
    {
        $user = User::findOrFail(1);
        $company = $user->companies()->firstOrFail();
        $currency = Currency::where('code', 'USD')->firstOrFail();
        $customer = Customer::factory()->create([
            'company_id' => $company->id,
            'currency_id' => $currency->id,
        ]);
        $originalInvoice = Invoice::factory()->create([
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'currency_id' => $currency->id,
        ]);
        $installmentInvoice = Invoice::factory()->create([
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'currency_id' => $currency->id,
            'total' => 10000,
            'due_amount' => 10000,
        ]);

        $plan = PaymentPlan::factory()->create([
            'company_id' => $company->id,
            'customer_id' => $customer->id,
            'original_invoice_id' => $originalInvoice->id,
            'reference' => 'PP-IDEMPOTENT',
        ]);
        $installment = PaymentPlanInstallment::factory()->create([
            'company_id' => $company->id,
            'payment_plan_id' => $plan->id,
            'invoice_id' => $installmentInvoice->id,
        ]);

        $this->mock(PaymentPlanInvoiceCreator::class, function (MockInterface $mock) {
            $mock->shouldNotReceive('createInstallmentInvoice');
        });

        $invoice = $this->app->make(PaymentPlanInvoiceService::class)
            ->generateInstallmentInvoice($plan, $installment);

        $this->assertSame($installmentInvoice->id, $invoice['id']);
        $this->assertSame(1, Invoice::whereKey($installmentInvoice->id)->count());
    }
}
