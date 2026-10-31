<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Policies;

use Illuminate\Contracts\Auth\Authenticatable;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;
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
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'create')) {
            return false;
        }

        return $this->enabled((int) request()->header('company'));
    }

    public function update(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'update')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        if (! $this->enabled((int) $paymentPlan->company_id)) {
            return false;
        }

        if ($this->isExpired($paymentPlan)) {
            return false;
        }

        if (
            $paymentPlan->isActive()
            && ! (bool) app(PaymentPlanSettingsService::class)
                ->get((int) $paymentPlan->company_id, 'allow_editing_active_plans')
        ) {
            return false;
        }

        // Cannot update financial structure if payments exist
        if (app(PaymentPlanBalanceService::class)->hasPayments($paymentPlan)) {
            return false;
        }

        if ($paymentPlan->hasGeneratedInvoices()) {
            return false;
        }

        return ! $paymentPlan->isCompleted() && ! $paymentPlan->isCancelled();
    }

    public function confirm(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'update')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        if (! $this->enabled((int) $paymentPlan->company_id)) {
            return false;
        }

        // Can only confirm draft plans
        return $paymentPlan->isDraft();
    }

    public function reconcile(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'update')
            && $this->sameCompany($user, $paymentPlan)
            && $this->enabled((int) $paymentPlan->company_id)
            && ($paymentPlan->isDraft() || $paymentPlan->isActive())
            && ! $paymentPlan->isCompleted()
            && ! $paymentPlan->isCancelled();
    }

    public function generateInvoice(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'generate-invoice')
            && $this->sameCompany($user, $paymentPlan)
            && $this->enabled((int) $paymentPlan->company_id)
            && $paymentPlan->isActive()
            && ! $paymentPlan->requiresReconciliationReview()
            && ! $this->isExpired($paymentPlan);
    }

    public function viewReconciliationReport(Authenticatable $user): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'update')
            && $this->enabled((int) request()->header('company'));
    }

    public function cancel(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'cancel')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        if (! $this->enabled((int) $paymentPlan->company_id)) {
            return false;
        }

        if ($this->isExpired($paymentPlan)) {
            return false;
        }

        if (
            $paymentPlan->isActive()
            && ! (bool) app(PaymentPlanSettingsService::class)
                ->get((int) $paymentPlan->company_id, 'allow_cancelling_active_plans')
        ) {
            return false;
        }

        if (app(PaymentPlanBalanceService::class)->hasPayments($paymentPlan)) {
            return false;
        }

        if ($paymentPlan->hasGeneratedInvoices()) {
            return false;
        }

        if ($paymentPlan->isCompleted() || $paymentPlan->isCancelled()) {
            return false;
        }

        return true;
    }

    public function delete(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'delete')) {
            return false;
        }

        if (! $this->sameCompany($user, $paymentPlan)) {
            return false;
        }

        if (! $this->enabled((int) $paymentPlan->company_id)) {
            return false;
        }

        return app(PaymentPlanService::class)->canDelete($paymentPlan);
    }

    private function enabled(int $companyId): bool
    {
        return app(PaymentPlanSettingsService::class)->isEnabledForCompany($companyId);
    }

    private function isExpired(PaymentPlan $paymentPlan): bool
    {
        if (
            ! $paymentPlan->isActive()
            || $paymentPlan->last_due_date === null
            || ! $paymentPlan->last_due_date->isPast()
        ) {
            return false;
        }

        return app(PaymentPlanBalanceService::class)
            ->calculateFinancialProgress($paymentPlan)['outstanding'] > 0;
    }

    private function sameCompany(Authenticatable $user, PaymentPlan $paymentPlan): bool
    {
        $companyId = request()->header('company');

        return $paymentPlan->company_id === (int) $companyId;
    }
}
