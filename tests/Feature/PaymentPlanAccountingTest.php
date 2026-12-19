<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Feature;

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Customer;
use App\Domains\Money\Models\Currency;
use App\Domains\Receivables\Models\Payment;
use App\Domains\Receivables\Models\PaymentAllocation;
use App\Domains\Sales\Application\InvoiceBalanceService;
use App\Domains\Sales\Application\InvoiceService;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Modules\PaymentPlan\Jobs\DeliverPaymentPlanPenaltyInvoice;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Models\PaymentPlanActivity;
use Modules\PaymentPlan\PaymentPlanServiceProvider;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanChargeService;
use Modules\PaymentPlan\Services\PaymentPlanInvoiceService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;
use Silber\Bouncer\BouncerFacade;
use Tests\TestCase;

final class PaymentPlanAccountingTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Company $company;

    private Customer $customer;

    private Currency $currency;

    protected function setUp(): void
    {
        parent::setUp();

        $provider = $this->app->register(PaymentPlanServiceProvider::class);
        $provider->boot();

        Artisan::call('db:seed', ['--class' => 'DatabaseSeeder', '--force' => true]);
        Artisan::call('db:seed', ['--class' => 'DemoSeeder', '--force' => true]);
        Artisan::call('migrate', ['--path' => 'Modules/PaymentPlan/database/migrations', '--force' => true]);

        $this->user = User::findOrFail(1);
        $this->company = $this->user->companies()->firstOrFail();
        $this->currency = Currency::query()->where('code', 'USD')->firstOrFail();
        $this->customer = Customer::factory()->create([
            'company_id' => $this->company->id,
            'currency_id' => $this->currency->id,
        ]);

        BouncerFacade::scope()->to($this->company->id);
        BouncerFacade::allow($this->user)->to([
            'payment-plan:view',
            'payment-plan:create',
            'payment-plan:update',
            'payment-plan:cancel',
            'payment-plan:delete',
            'payment-plan:generate-invoice',
            'payment-plan:reconcile',
        ], null);

        Sanctum::actingAs($this->user, ['*']);
    }

    public function test_a_partially_paid_source_invoice_finances_only_its_outstanding_balance(): void
    {
        $invoice = $this->invoice([
            'total' => 1976870,
            'due_amount' => 1186122,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
        ]);

        $plan = $this->createPlan($invoice, [
            'interest_type' => PaymentPlan::INTEREST_PERCENTAGE,
            'interest_rate' => 1000,
            'installment_count' => 3,
        ]);

        $this->assertSame(790748, (int) $plan->already_paid_amount);
        $this->assertSame(1186122, (int) $plan->outstanding_amount);
        $this->assertSame(1186122, (int) $plan->plan_principal_amount);
        $this->assertSame(118612, (int) $plan->interest_amount);
        $this->assertSame(1304734, (int) $plan->financed_total);

        $this->confirmPlan($plan);

        $plan->refresh();
        $this->assertSame(1186122, (int) $plan->installments()->sum('principal_amount'));
        $this->assertSame(118612, (int) $plan->installments()->sum('interest_amount'));
        $this->assertSame(0, $plan->charges()->count());
    }

    public function test_plan_and_installment_penalty_overrides_are_inherited_and_audited(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'percentage',
            'overdue_penalty_percentage' => 5,
        ]);
        $plan = $this->createPlan($this->invoice(), ['installment_count' => 2]);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}/penalty", [
                'enabled' => true,
                'reason' => 'Customer agreement updated',
            ])
            ->assertOk()
            ->assertJsonPath('data.penalty_settings.enabled', true);

        $installment = $plan->fresh('installments')->installments->firstOrFail();
        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/penalty", [
                'enabled' => false,
                'reason' => 'Extension granted',
            ])
            ->assertOk()
            ->assertJsonPath('data.installments.0.penalty_enabled', false)
            ->assertJsonPath('data.installments.0.penalty_override', false);

        $this->assertDatabaseHas('payment_plan_activities', [
            'payment_plan_id' => $plan->id,
            'action' => 'installment_penalty_override_updated',
        ]);
    }

    public function test_paid_installment_is_not_penalized_and_explicit_override_survives_plan_changes(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
        ]);
        $plan = $this->createPlan($this->invoice(), ['installment_count' => 2]);
        $this->confirmPlan($plan);
        $installments = $plan->fresh('installments')->installments;
        $paid = $installments->firstOrFail();
        $paid->update(['overdue_penalty_enabled' => false]);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}/penalty", [
                'enabled' => true,
                'reason' => 'Enable plan penalties',
            ])
            ->assertOk();

        $this->assertFalse($paid->fresh()->effectivePenaltyEnabled());
        $this->assertTrue($installments->last()->fresh()->effectivePenaltyEnabled());
    }

    public function test_bulk_penalty_update_requires_a_reason_and_updates_selected_plans(): void
    {
        $this->updateSettings(['enable_overdue_penalties' => true]);
        $first = $this->createPlan($this->invoice(), ['installment_count' => 2]);
        $second = $this->createPlan($this->invoice(), ['installment_count' => 2]);

        $this->withHeader('company', (string) $this->company->id)
            ->putJson('/api/v1/payment-plans/penalty/bulk', [
                'payment_plan_ids' => [$first->id, $second->id],
                'enabled' => true,
                'reason' => 'Portfolio policy update',
            ])
            ->assertOk()
            ->assertJsonPath('message', '2 payment plans updated');

        $this->assertTrue((bool) $first->fresh()->overdue_penalty_enabled);
        $this->assertTrue((bool) $second->fresh()->overdue_penalty_enabled);
        $this->assertSame(2,
            PaymentPlanActivity::query()
                ->where('action', 'penalty_settings_updated')
                ->whereIn('payment_plan_id', [$first->id, $second->id])
                ->count(),
        );
    }

    public function test_additional_down_payment_is_separate_from_source_invoice_payments(): void
    {
        $invoice = $this->invoice([
            'total' => 1000000,
            'due_amount' => 700000,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
        ]);

        $plan = $this->createPlan($invoice, [
            'down_payment_amount' => 100000,
            'installment_count' => 3,
        ]);

        $this->assertSame(300000, (int) $plan->already_paid_amount);
        $this->assertSame(100000, (int) $plan->down_payment_amount);
        $this->assertSame(700000, (int) $plan->outstanding_amount);
        $this->assertSame(600000, (int) $plan->plan_principal_amount);
        $this->assertSame(200000, (int) $plan->fresh()->installments()->firstOrFail()->amount);
    }

    public function test_payment_plan_list_preserves_customer_and_source_invoice_data(): void
    {
        $invoice = $this->invoice();
        $plan = $this->createPlan($invoice, ['installment_count' => 2]);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson('/api/v1/payment-plans')
            ->assertOk()
            ->assertJsonPath('data.0.id', $plan->id)
            ->assertJsonPath('data.0.customer.id', $this->customer->id)
            ->assertJsonPath('data.0.original_invoice.id', $invoice->id);
    }

    public function test_draft_additional_down_payment_can_be_changed_without_changing_source_payment_history(): void
    {
        $invoice = $this->invoice([
            'total' => 1000000,
            'due_amount' => 700000,
            'paid_status' => Invoice::STATUS_PARTIALLY_PAID,
        ]);
        $plan = $this->createPlan($invoice, [
            'down_payment_amount' => 100000,
            'installment_count' => 3,
        ]);
        BouncerFacade::scope()->to($this->company->id);
        $this->assertTrue(BouncerFacade::can('payment-plan:update'));
        $this->withHeader('company', (string) $this->company->id)
            ->putJson("/api/v1/payment-plans/{$plan->id}", [
                'down_payment_amount' => 200000,
                'interest_type' => PaymentPlan::INTEREST_NONE,
                'interest_rate' => 0,
                'interest_amount' => 0,
                'schedule_type' => PaymentPlan::SCHEDULE_AUTOMATIC,
                'installment_count' => 3,
                'frequency' => 'monthly',
                'first_due_date' => now()->addMonth()->toDateString(),
            ])
            ->assertOk()
            ->assertJsonPath('data.already_paid_amount', 300000)
            ->assertJsonPath('data.down_payment_amount', 200000);

        $plan->refresh();
        $this->assertSame(300000, (int) $plan->already_paid_amount);
        $this->assertSame(200000, (int) $plan->down_payment_amount);
        $this->assertSame(500000, (int) $plan->plan_principal_amount);
        $this->assertSame(166666, (int) $plan->installments()->orderBy('installment_number')->firstOrFail()->amount);
    }

    public function test_normal_invoiceshelf_payments_settle_generated_installment_invoices(): void
    {
        $sourceInvoice = $this->invoice();
        $plan = $this->createPlan($sourceInvoice, ['installment_count' => 2]);
        $this->confirmPlan($plan);

        $installment = $plan->fresh()->installments()->orderBy('installment_number')->firstOrFail();
        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertOk();

        $generatedInvoice = Invoice::findOrFail($installment->fresh()->invoice_id);
        $this->payInvoice($generatedInvoice);

        $status = app(PaymentPlanBalanceService::class)->getInstallmentStatus($installment->fresh());

        $this->assertSame('paid', $status['financial_status']);
        $this->assertSame((int) $installment->amount, $status['paid_amount']);
        $this->assertSame(0, $status['outstanding_amount']);
        $this->assertSame(500000, (int) $sourceInvoice->fresh()->due_amount);
    }

    public function test_overdue_penalty_is_assessed_once_for_an_unpaid_generated_installment(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'percentage',
            'overdue_penalty_percentage' => 10,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'overdue_grace_period_days' => 0,
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);

        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);

        $service = app(PaymentPlanChargeService::class);
        $service->assessOverduePenalties($plan->fresh());
        $this->assertSame([], $service->assessOverduePenalties($plan->fresh()));

        $charge = PaymentPlanCharge::query()
            ->where('payment_plan_id', $plan->id)
            ->where('type', PaymentPlanCharge::TYPE_OVERDUE_PENALTY)
            ->firstOrFail();

        $this->assertSame(50000, (int) $charge->amount);
        $penaltyInvoice = Invoice::findOrFail($charge->invoice_id);
        $this->assertStringContainsString('LATE-FEE', (string) $penaltyInvoice->reference_number);
        $this->assertSame(
            'Payment Plan Overdue Penalty - Installment 1',
            (string) $penaltyInvoice->items()->firstOrFail()->name,
        );
        $this->assertStringContainsString(
            'Overdue payment penalty',
            (string) $penaltyInvoice->items()->firstOrFail()->description,
        );
        $this->assertSame($plan->original_invoice_id, $penaltyInvoice->related_invoice_id);

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.charges.0.label', 'Overdue payment penalty for installment 1')
            ->assertJsonPath('data.charges.0.invoice_id', $penaltyInvoice->id)
            ->assertJsonPath('data.installments.0.charges.0.invoice_id', $penaltyInvoice->id);

        $this->assertSame(1, PaymentPlanCharge::query()
            ->where('payment_plan_id', $plan->id)
            ->where('type', PaymentPlanCharge::TYPE_OVERDUE_PENALTY)
            ->count());
    }

    public function test_plan_completes_only_after_generated_installments_and_penalties_are_paid(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_REMAINING_BALANCE,
            'overdue_grace_period_days' => 0,
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);

        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);

        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());
        $penalty = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();

        $this->payInvoice(Invoice::findOrFail($installment->fresh()->invoice_id));
        app(PaymentPlanService::class)->checkAndUpdateCompletion($plan->fresh());
        $this->assertSame(PaymentPlan::STATUS_ACTIVE, $plan->fresh()->status);

        $this->payInvoice(Invoice::findOrFail($penalty->invoice_id));
        app(PaymentPlanService::class)->checkAndUpdateCompletion($plan->fresh());
        $this->assertSame(PaymentPlan::STATUS_COMPLETED, $plan->fresh()->status);
    }

    public function test_overdue_penalty_can_use_principal_only_and_respects_the_cap(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'percentage',
            'overdue_penalty_percentage' => 10,
            'overdue_penalty_max_amount' => 300,
            'overdue_penalty_basis' => PaymentPlan::OVERDUE_PENALTY_BASIS_PRINCIPAL_ONLY,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'overdue_grace_period_days' => 0,
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'interest_type' => PaymentPlan::INTEREST_PERCENTAGE,
            'interest_rate' => 2000,
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);
        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);

        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());

        $charge = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();
        $this->assertSame(500000, (int) $charge->basis_amount);
        $this->assertSame(30000, (int) $charge->amount);
        $this->assertSame(30000, (int) Invoice::findOrFail($charge->invoice_id)->total);
    }

    public function test_draft_penalty_is_excluded_until_released_and_uses_the_host_invoice_lifecycle(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'penalty_invoice_status' => 'draft',
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);
        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);

        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());

        $charge = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();
        $penaltyInvoice = Invoice::findOrFail($charge->invoice_id);
        $this->assertSame(Invoice::STATUS_DRAFT, $penaltyInvoice->status);
        $this->assertNull($charge->released_at);
        $this->assertSame([], app(PaymentPlanChargeService::class)->outstandingCharges($plan->fresh()));

        $this->withHeader('company', (string) $this->company->id)
            ->getJson("/api/v1/payment-plans/{$plan->id}")
            ->assertOk()
            ->assertJsonPath('data.pending_penalty_drafts.count', 1)
            ->assertJsonPath('data.charges.0.is_pending_draft', true);

        $this->payInvoice(Invoice::findOrFail($installment->fresh()->invoice_id));
        app(PaymentPlanService::class)->checkAndUpdateCompletion($plan->fresh());
        $this->assertSame(PaymentPlan::STATUS_COMPLETED, $plan->fresh()->status);

        app(InvoiceService::class)->changeStatus($penaltyInvoice->fresh(), Invoice::STATUS_SENT);

        $charge->refresh();
        $penaltyInvoice->refresh();
        $this->assertSame(Invoice::STATUS_SENT, $penaltyInvoice->status);
        $this->assertSame(now()->toDateString(), substr((string) $penaltyInvoice->due_date, 0, 10));
        $this->assertSame('sent', $charge->invoice_status);
        $this->assertNotNull($charge->released_at);
        $this->assertSame(PaymentPlan::STATUS_ACTIVE, $plan->fresh()->status);
        $this->assertSame(
            0,
            app(PaymentPlanChargeService::class)->pendingDrafts($plan->fresh())['count'],
        );
        $this->assertDatabaseCount('payment_plan_penalty_deliveries', 0);
    }

    public function test_sent_penalty_delivery_is_queued_once_when_enabled(): void
    {
        Queue::fake();
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'penalty_invoice_auto_email' => true,
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);
        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);

        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());
        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());

        $charge = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();
        $this->assertDatabaseHas('payment_plan_penalty_deliveries', [
            'payment_plan_charge_id' => $charge->id,
            'recipient_type' => 'customer',
            'channel' => 'email',
            'status' => 'pending',
        ]);
        Queue::assertPushed(
            DeliverPaymentPlanPenaltyInvoice::class,
            fn (DeliverPaymentPlanPenaltyInvoice $job): bool => $job->chargeId === $charge->id,
        );
        Queue::assertPushed(DeliverPaymentPlanPenaltyInvoice::class, 1);
    }

    public function test_penalty_delivery_uses_three_host_queue_attempts_before_failing(): void
    {
        Queue::fake();
        $this->customer->update(['email' => null]);
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'penalty_invoice_auto_email' => true,
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);
        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);
        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());

        $charge = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();
        $deliveries = app(\Modules\PaymentPlan\Services\PaymentPlanPenaltyDeliveryService::class);

        foreach ([1, 2] as $attempt) {
            try {
                $deliveries->deliver($charge->id);
                $this->fail("Penalty delivery attempt {$attempt} should fail.");
            } catch (\RuntimeException) {
                $this->assertDatabaseHas('payment_plan_penalty_deliveries', [
                    'payment_plan_charge_id' => $charge->id,
                    'status' => 'pending',
                    'attempt_count' => $attempt,
                ]);
            }
        }

        $deliveries->deliver($charge->id);

        $this->assertDatabaseHas('payment_plan_penalty_deliveries', [
            'payment_plan_charge_id' => $charge->id,
            'status' => 'failed',
            'attempt_count' => 3,
        ]);
    }

    public function test_deleting_a_draft_penalty_records_a_waiver_without_touching_sent_penalties(): void
    {
        $this->updateSettings([
            'enable_overdue_penalties' => true,
            'overdue_penalty_type' => 'fixed',
            'overdue_penalty_amount' => 25,
            'overdue_penalty_scope' => PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
            'penalty_invoice_status' => 'draft',
        ]);

        $plan = $this->createPlan($this->invoice(), [
            'installment_count' => 1,
            'first_due_date' => now()->subDay()->toDateString(),
        ]);
        $this->confirmPlan($plan);
        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->generateInstallmentInvoice($plan, $installment);
        app(PaymentPlanChargeService::class)->assessOverduePenalties($plan->fresh());

        $charge = PaymentPlanCharge::query()->where('payment_plan_id', $plan->id)->firstOrFail();
        Invoice::findOrFail($charge->invoice_id)->delete();

        $charge->refresh();
        $this->assertNotNull($charge->waived_at);
        $this->assertSame(
            'Draft penalty invoice deleted through InvoiceShelf.',
            $charge->waiver_reason,
        );
    }

    public function test_draft_reconciliation_rebuilds_an_unissued_schedule_after_a_source_payment(): void
    {
        $invoice = $this->invoice();
        $plan = $this->createPlan($invoice, ['installment_count' => 2]);

        $this->recordSourcePayment($invoice, 100000);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/reconcile")
            ->assertOk()
            ->assertJsonPath('data.outstanding_amount', 400000)
            ->assertJsonPath('data.financed_total', 400000)
            ->assertJsonPath('data.reconciliation.requires_review', false);
    }

    public function test_source_payment_is_applied_to_the_down_payment_before_financed_principal(): void
    {
        $invoice = $this->invoice();
        $plan = $this->createPlan($invoice, [
            'down_payment_amount' => 100000,
            'installment_count' => 2,
        ]);

        $this->recordSourcePayment($invoice, 100000);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/reconcile")
            ->assertOk()
            ->assertJsonPath('data.down_payment_collected_amount', 100000)
            ->assertJsonPath('data.plan_principal_amount', 400000)
            ->assertJsonPath('data.financed_total', 400000);
    }

    public function test_full_down_payment_plan_completes_only_after_the_source_payment_is_recorded(): void
    {
        $invoice = $this->invoice();
        $plan = $this->createPlan($invoice, [
            'down_payment_amount' => 500000,
            'installment_count' => 1,
        ]);
        $this->confirmPlan($plan);

        $this->assertSame(PaymentPlan::STATUS_ACTIVE, $plan->fresh()->status);
        $this->assertSame(0, (int) $plan->fresh()->down_payment_collected_amount);

        $this->recordSourcePayment($invoice, 500000);
        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/reconcile")
            ->assertOk()
            ->assertJsonPath('data.status', PaymentPlan::STATUS_COMPLETED)
            ->assertJsonPath('data.down_payment_collected_amount', 500000);
    }

    public function test_reconciliation_never_rewrites_a_plan_with_generated_installment_invoices(): void
    {
        $invoice = $this->invoice();
        $plan = $this->createPlan($invoice, ['installment_count' => 2]);
        $this->confirmPlan($plan);

        $installment = $plan->fresh()->installments()->firstOrFail();
        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/installments/{$installment->id}/generate-invoice")
            ->assertOk();

        $this->recordSourcePayment($invoice, 100000);

        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/reconcile")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('reconciliation');
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function createPlan(Invoice $invoice, array $overrides = []): PaymentPlan
    {
        $payload = array_merge([
            'original_invoice_id' => $invoice->id,
            'down_payment_amount' => 0,
            'interest_type' => PaymentPlan::INTEREST_NONE,
            'interest_rate' => 0,
            'interest_amount' => 0,
            'schedule_type' => PaymentPlan::SCHEDULE_AUTOMATIC,
            'installment_count' => 2,
            'frequency' => 'monthly',
            'first_due_date' => now()->addMonth()->toDateString(),
        ], $overrides);

        $id = $this->withHeader('company', (string) $this->company->id)
            ->postJson('/api/v1/payment-plans', $payload)
            ->assertCreated()
            ->json('data.id');

        return PaymentPlan::findOrFail($id);
    }

    private function confirmPlan(PaymentPlan $plan): void
    {
        $this->withHeader('company', (string) $this->company->id)
            ->postJson("/api/v1/payment-plans/{$plan->id}/confirm")
            ->assertOk();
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

    private function payInvoice(Invoice $invoice): void
    {
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => $invoice->due_amount,
            'base_amount' => $invoice->due_amount,
        ]);
        PaymentAllocation::query()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice->id,
            'amount' => $invoice->due_amount,
            'base_amount' => $invoice->due_amount,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);
    }

    private function generateInstallmentInvoice(
        PaymentPlan $plan,
        \Modules\PaymentPlan\Models\PaymentPlanInstallment $installment,
    ): void {
        app(PaymentPlanInvoiceService::class)->generateInstallmentInvoice($plan, $installment);
    }

    private function recordSourcePayment(Invoice $invoice, int $amount): void
    {
        $payment = Payment::factory()->create([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'amount' => $amount,
            'base_amount' => $amount,
        ]);
        PaymentAllocation::query()->create([
            'payment_id' => $payment->id,
            'invoice_id' => $invoice->id,
            'amount' => $amount,
            'base_amount' => $amount,
        ]);

        app(InvoiceBalanceService::class)->recalculate($invoice);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function invoice(array $attributes = []): Invoice
    {
        return Invoice::factory()->create(array_merge([
            'company_id' => $this->company->id,
            'customer_id' => $this->customer->id,
            'currency_id' => $this->currency->id,
            'total' => 500000,
            'due_amount' => 500000,
            'status' => Invoice::STATUS_SENT,
            'paid_status' => Invoice::STATUS_UNPAID,
            'type' => Invoice::TYPE_INVOICE,
        ], $attributes));
    }
}
