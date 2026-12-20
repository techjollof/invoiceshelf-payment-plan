<?php

use Illuminate\Support\Facades\Route;
use Modules\PaymentPlan\Http\Controllers\CustomerPortalPaymentPlanController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanAdministrationController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanInstallmentController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanSettingsController;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

Route::bind('paymentPlan', fn ($value) => PaymentPlan::query()
    ->where('company_id', request()->header('company'))
    ->findOrFail($value));
Route::bind('installment', fn ($value) => PaymentPlanInstallment::query()
    ->where('company_id', request()->header('company'))
    ->findOrFail($value));

Route::middleware(['api', 'auth:sanctum', 'company', 'bouncer'])
    ->prefix('api/v1')
    ->group(function () {
        Route::get('payment-plans/administration', [PaymentPlanAdministrationController::class, 'show'])
            ->name('payment-plans.administration.show');
        Route::put('payment-plans/administration', [PaymentPlanAdministrationController::class, 'update'])
            ->name('payment-plans.administration.update');

        Route::get('payment-plans/settings', [PaymentPlanSettingsController::class, 'show'])
            ->name('payment-plans.settings.show');
        Route::put('payment-plans/settings', [PaymentPlanSettingsController::class, 'update'])
            ->name('payment-plans.settings.update');

        Route::get('payment-plans/by-invoice/{invoiceId}', [PaymentPlanController::class, 'byInvoice'])
            ->whereNumber('invoiceId')
            ->name('payment-plans.by-invoice');
        Route::post('payment-plans/by-invoices', [PaymentPlanController::class, 'byInvoices'])
            ->name('payment-plans.by-invoices');
        Route::get('payment-plans/eligible-invoices', [PaymentPlanController::class, 'eligibleInvoices'])
            ->name('payment-plans.eligible-invoices');
        Route::get('payment-plans/eligible-invoices/{invoiceId}', [PaymentPlanController::class, 'eligibleInvoice'])
            ->whereNumber('invoiceId')
            ->name('payment-plans.eligible-invoices.show');
        Route::get('payment-plans/reconciliation-report', [PaymentPlanController::class, 'reconciliationReport'])
            ->name('payment-plans.reconciliation-report');

        Route::apiResource('payment-plans', PaymentPlanController::class)
            ->parameters(['payment-plans' => 'paymentPlan'])
            ->only(['index', 'store', 'show', 'update', 'destroy']);

        Route::post('payment-plans/{paymentPlan}/confirm', [PaymentPlanController::class, 'confirm'])
            ->name('payment-plans.confirm');

        Route::post('payment-plans/{paymentPlan}/cancel', [PaymentPlanController::class, 'cancel'])
            ->name('payment-plans.cancel');

        Route::get('payment-plans/{paymentPlan}/progress', [PaymentPlanController::class, 'progress'])
            ->name('payment-plans.progress');
        Route::put('payment-plans/{paymentPlan}/penalty', [PaymentPlanController::class, 'updatePenalty'])
            ->name('payment-plans.penalty.update');
        Route::put('payment-plans/penalty/bulk', [PaymentPlanController::class, 'bulkUpdatePenalty'])
            ->name('payment-plans.penalty.bulk');
        Route::post('payment-plans/{paymentPlan}/charges/{charge}/waive', [PaymentPlanController::class, 'waivePenalty'])
            ->name('payment-plans.charges.waive');

        Route::get('payment-plans/{paymentPlan}/installments', [PaymentPlanInstallmentController::class, 'index'])
            ->name('payment-plans.installments.index');

        Route::post('payment-plans/{paymentPlan}/installments/merge', [PaymentPlanInstallmentController::class, 'merge'])
            ->name('payment-plans.installments.merge');

        Route::put('payment-plans/{paymentPlan}/installments/reschedule', [PaymentPlanInstallmentController::class, 'reschedule'])
            ->name('payment-plans.installments.reschedule');

        Route::post('payment-plans/{paymentPlan}/installments/recalculate', [PaymentPlanInstallmentController::class, 'recalculate'])
            ->name('payment-plans.installments.recalculate');

        Route::delete('payment-plans/{paymentPlan}/installments/{installment}', [PaymentPlanInstallmentController::class, 'destroy'])
            ->name('payment-plans.installments.destroy');
        Route::put('payment-plans/{paymentPlan}/installments/{installment}/penalty', [PaymentPlanInstallmentController::class, 'updatePenalty'])
            ->name('payment-plans.installments.penalty.update');

        Route::post('payment-plans/{paymentPlan}/installments/{installment}/split', [PaymentPlanInstallmentController::class, 'split'])
            ->name('payment-plans.installments.split');

        Route::post('payment-plans/{paymentPlan}/installments/{installment}/generate-invoice', [PaymentPlanInstallmentController::class, 'generate'])
            ->name('payment-plans.installments.generate');
        Route::post('payment-plans/{paymentPlan}/installments/generate-batch', [PaymentPlanInstallmentController::class, 'generateBatch'])
            ->name('payment-plans.installments.generate-batch');
        Route::post('payment-plans/{paymentPlan}/reconcile', [PaymentPlanInstallmentController::class, 'reconcile'])
            ->name('payment-plans.reconcile');

    });

Route::middleware(['api', 'auth:customer', 'customer-portal'])
    ->prefix('api/v1/{company}/customer')
    ->group(function () {
        Route::get('payment-plans', [CustomerPortalPaymentPlanController::class, 'index'])
            ->name('customer.payment-plans.index');
        Route::get(
            'payment-plans/{portalPaymentPlan}',
            [CustomerPortalPaymentPlanController::class, 'show'],
        )->whereNumber('portalPaymentPlan')
            ->name('customer.payment-plans.show');
    });
