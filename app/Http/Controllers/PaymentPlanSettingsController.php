<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Http\Requests\UpdatePaymentPlanSettingsRequest;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

final class PaymentPlanSettingsController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private readonly PaymentPlanSettingsService $settings,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $this->authorize('manage module settings');

        return response()->json([
            'data' => $this->settings->allWithGlobalState((int) $request->header('company')),
        ]);
    }

    public function update(UpdatePaymentPlanSettingsRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->settings->updateWithGlobalState(
                (int) $request->header('company'),
                $request->validated(),
            ),
        ]);
    }
}
