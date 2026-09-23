<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Actions;

use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanService;

class CheckCompletion
{
    public function __construct(
        private readonly PaymentPlanService $paymentPlanService,
    ) {}

    public function handle(PaymentPlan $plan): PaymentPlan
    {
        return $this->paymentPlanService->checkAndUpdateCompletion($plan);
    }
}
