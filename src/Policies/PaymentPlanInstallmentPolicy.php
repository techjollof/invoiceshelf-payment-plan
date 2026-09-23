<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Policies;

use Illuminate\Contracts\Auth\Authenticatable;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Silber\Bouncer\BouncerFacade;

class PaymentPlanInstallmentPolicy
{
    private const ABILITY_PREFIX = 'payment-plan:';

    public function view(Authenticatable $user, PaymentPlanInstallment $installment): bool
    {
        return BouncerFacade::can(self::ABILITY_PREFIX.'view') && $this->sameCompany($user, $installment);
    }

    public function generateInvoice(Authenticatable $user, PaymentPlanInstallment $installment): bool
    {
        if (! BouncerFacade::can(self::ABILITY_PREFIX.'generate-invoice')) {
            return false;
        }

        if (! $this->sameCompany($user, $installment)) {
            return false;
        }

        $paymentPlan = $installment->paymentPlan;
        if (! $paymentPlan || ! $paymentPlan->isActive()) {
            return false;
        }

        return true;
    }

    private function sameCompany(Authenticatable $user, PaymentPlanInstallment $installment): bool
    {
        $companyId = request()->header('company');

        return $installment->company_id === (int) $companyId;
    }
}
