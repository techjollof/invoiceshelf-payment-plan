<?php

declare(strict_types=1);

namespace Modules\PaymentPlan;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\ServiceProvider;
use InvoiceShelf\Modules\Registry;
use Modules\PaymentPlan\Console\GenerateInstallmentInvoicesCommand;
use Modules\PaymentPlan\Console\ServicePaymentPlansCommand;
use Modules\PaymentPlan\Contracts\Host\CompanyContext;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceCreator;
use Modules\PaymentPlan\Contracts\Host\InvoiceDelivery;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Contracts\Host\NotificationRecipientReader;
use Modules\PaymentPlan\Contracts\Host\PaymentReader;
use Modules\PaymentPlan\Contracts\Host\BulkSettingsReader;
use Modules\PaymentPlan\Infrastructure\Host\CompanyContextAdapter;
use Modules\PaymentPlan\Infrastructure\Host\CustomerReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceCreatorAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceDeliveryAdapter;
use Modules\PaymentPlan\Infrastructure\Host\InvoiceReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\NotificationRecipientReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\PaymentPlanPenaltyInvoiceObserver;
use Modules\PaymentPlan\Infrastructure\Host\PaymentReaderAdapter;
use Modules\PaymentPlan\Infrastructure\Host\SettingsStoreAdapter;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Policies\PaymentPlanInstallmentPolicy;
use Modules\PaymentPlan\Policies\PaymentPlanPolicy;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Support\PaymentPlanSettingsSchema;

class PaymentPlanServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/payment-plan.php', 'payment-plan');

        $this->app->bind(
            CustomerReader::class,
            CustomerReaderAdapter::class,
        );
        $this->app->bind(
            CompanyContext::class,
            CompanyContextAdapter::class,
        );
        $this->app->bind(
            InvoiceReader::class,
            InvoiceReaderAdapter::class,
        );
        $this->app->bind(
            InvoiceCreator::class,
            InvoiceCreatorAdapter::class,
        );
        $this->app->bind(
            InvoiceDelivery::class,
            InvoiceDeliveryAdapter::class,
        );
        $this->app->bind(
            BulkSettingsReader::class,
            SettingsStoreAdapter::class,
        );
        $this->app->bind(
            NotificationRecipientReader::class,
            NotificationRecipientReaderAdapter::class,
        );
        $this->app->bind(
            PaymentReader::class,
            PaymentReaderAdapter::class,
        );
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        $this->loadRoutesFrom(__DIR__.'/routes/api.php');
        $this->loadFactoriesFrom(__DIR__.'/../database/factories');
        $this->loadTranslationsFrom(__DIR__.'/../lang', 'payment-plan');

        Registry::registerScript('payment-plan', __DIR__.'/../dist/init.js');
        Registry::registerSettings('payment-plan', PaymentPlanSettingsSchema::schema());

        // Register module abilities with the InvoiceShelf Modules Registry
        $this->registerAbilities();
        $this->registerMenu();

        Gate::policy(PaymentPlan::class, PaymentPlanPolicy::class);
        Gate::policy(PaymentPlanInstallment::class, PaymentPlanInstallmentPolicy::class);
        Invoice::observe(PaymentPlanPenaltyInvoiceObserver::class);
        Invoice::updated(function (Invoice $invoice): void {
            if ($invoice->wasChanged('paid_status') && $invoice->paid_status === Invoice::STATUS_PAID) {
                app(PaymentPlanService::class)->synchronizePaidInvoice($invoice);
            }
        });

        if ($this->app->runningInConsole()) {
            $this->commands([
                GenerateInstallmentInvoicesCommand::class,
                ServicePaymentPlansCommand::class,
            ]);

            Schedule::command('payment-plan:generate-invoices')
                ->daily()
                ->withoutOverlapping();

            Schedule::command('payment-plan:service')
                ->daily()
                ->withoutOverlapping();
        }
    }

    private function registerAbilities(): void
    {
        $slug = 'payment-plan';

        Registry::registerAbility($slug, [
            'ability' => 'view',
            'name' => 'View Payment Plans',
            'depends_on' => [],
            'owner_only' => false,
        ]);

        Registry::registerAbility($slug, [
            'ability' => 'create',
            'name' => 'Create Payment Plans',
            'depends_on' => ['view'],
            'owner_only' => false,
        ]);

        Registry::registerAbility($slug, [
            'ability' => 'update',
            'name' => 'Update Payment Plans',
            'depends_on' => ['view'],
            'owner_only' => false,
        ]);

        Registry::registerAbility($slug, [
            'ability' => 'cancel',
            'name' => 'Cancel Payment Plans',
            'depends_on' => ['view'],
            'owner_only' => false,
        ]);

        Registry::registerAbility($slug, [
            'ability' => 'delete',
            'name' => 'Delete Payment Plans',
            'depends_on' => ['view'],
            'owner_only' => false,
        ]);

        Registry::registerAbility($slug, [
            'ability' => 'generate-invoice',
            'name' => 'Generate Installment Invoices',
            'depends_on' => ['view'],
            'owner_only' => false,
        ]);

    }

    private function registerMenu(): void
    {
        Registry::registerMenu('payment-plan', [
            'title' => 'Payment Plans',
            'link' => '/admin/modules/payment-plan',
            'icon' => 'DocumentTextIcon',
            'ability' => 'payment-plan:view',
            'group' => 'documents',
            'priority' => 35,
        ]);
    }
}
