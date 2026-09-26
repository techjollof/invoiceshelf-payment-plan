<?php

use Illuminate\Support\Facades\Route;
use Modules\PaymentPlan\Http\Controllers\CustomerPortalPaymentPlanController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanInstallmentController;
use Modules\PaymentPlan\Http\Controllers\PaymentPlanSettingsController;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

Route::bind('paymentPlan', fn ($value) => PaymentPlan::whereCompany()->findOrFail($value));
Route::bind('installment', fn ($value) => PaymentPlanInstallment::query()
    ->where('company_id', request()->header('company'))
    ->findOrFail($value));

Route::middleware(['api', 'auth:sanctum', 'company', 'bouncer'])
    ->prefix('api/v1')
    ->group(function () {
        Route::get('payment-plans/settings', [PaymentPlanSettingsController::class, 'show'])
            ->name('payment-plans.settings.show');
        Route::put('payment-plans/settings', [PaymentPlanSettingsController::class, 'update'])
            ->name('payment-plans.settings.update');

        Route::get('payment-plans/by-invoice/{invoiceId}', [PaymentPlanController::class, 'byInvoice'])
            ->whereNumber('invoiceId')
            ->name('payment-plans.by-invoice');

        Route::apiResource('payment-plans', PaymentPlanController::class)
            ->only(['index', 'store', 'show', 'update']);

        Route::post('payment-plans/{paymentPlan}/confirm', [PaymentPlanController::class, 'confirm'])
            ->name('payment-plans.confirm');

        Route::post('payment-plans/{paymentPlan}/cancel', [PaymentPlanController::class, 'cancel'])
            ->name('payment-plans.cancel');

        Route::get('payment-plans/{paymentPlan}/progress', [PaymentPlanController::class, 'progress'])
            ->name('payment-plans.progress');

        Route::get('payment-plans/{paymentPlan}/installments', [PaymentPlanInstallmentController::class, 'index'])
            ->name('payment-plans.installments.index');

        Route::post('payment-plans/{paymentPlan}/installments/{installment}/generate-invoice', [PaymentPlanInstallmentController::class, 'generate'])
            ->name('payment-plans.installments.generate');

        Route::post('payment-plans/{paymentPlan}/installments/generate-batch', [PaymentPlanInstallmentController::class, 'generateBatch'])
            ->name('payment-plans.installments.generate-batch');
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
