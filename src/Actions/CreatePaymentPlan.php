<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Actions;

use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanService;

class CreatePaymentPlan
{
    public function __construct(
        private readonly PaymentPlanService $paymentPlanService,
    ) {}

    public function handle(PaymentPlanData $data): PaymentPlan
    {
        return $this->paymentPlanService->createDraft($data);
    }
}
