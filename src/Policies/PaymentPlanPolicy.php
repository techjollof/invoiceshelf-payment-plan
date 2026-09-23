<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Policies;

use Illuminate\Contracts\Auth\Authenticatable;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Silber\Bouncer\BouncerFacade;

class PaymentPlanPolicy
{
    private const ABILITY_PREFIX = 'payment-plan:';

    public function viewAny(Authenticatable $user): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'view');
    }

    public function view(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'view') && $this->sameCompany($user, $paymentPlan);
    }

    public function create(Authenticatable $user): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'create');
    }

    public function update(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'update')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        // Cannot update financial structure if payments exist
        if (app(PaymentPlanBalanceService::class)->hasPayments($paymentPlan)) {
            return false;
        }

        if (app(PaymentPlanBalanceService::class)->hasOriginalInvoicePayment($paymentPlan)) {
            return false;
        }

        return true;
    }

    public function confirm(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'update')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        // Can only confirm draft plans
        return $paymentPlan->isDraft();
    }

    public function cancel(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'cancel')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        // Cannot cancel if payments exist
        if (app(PaymentPlanBalanceService::class)->hasPayments($paymentPlan)) {
            return false;
        }

        if (app(PaymentPlanBalanceService::class)->hasOriginalInvoicePayment($paymentPlan)) {
            return false;
        }

        if ($paymentPlan->hasGeneratedInvoices()) {
            return false;
        }

        // Cannot cancel completed or already cancelled
        if ($paymentPlan->isCompleted() || $paymentPlan->isCancelled()) {
            return false;
        }

        return true;
    }

    public function generateInvoice(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'generate-invoice')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        // Can only generate invoices for active plans
        return $paymentPlan->isActive();
    }

    private function sameCompany(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        $companyId = request()->header('company');

        return $paymentPlan->company_id === (int) $companyId;
    }
}
