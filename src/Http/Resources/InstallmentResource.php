<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;

class InstallmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var PaymentPlanInstallment $this */
        return app(PaymentPlanBalanceService::class)->getInstallmentStatus($this, $request->user());
    }
}
