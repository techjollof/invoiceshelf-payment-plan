<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Services\PaymentPlanGlobalSettingsService;

final class PaymentPlanAdministrationController extends Controller
{
    public function __construct(
        private readonly PaymentPlanGlobalSettingsService $settings,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $this->authorize($request);

        return response()->json(['data' => $this->settings->all()]);
    }

    public function update(Request $request): JsonResponse
    {
        $this->authorize($request);

        $data = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        return response()->json([
            'data' => $this->settings->update((bool) $data['enabled']),
        ]);
    }

    private function authorize(Request $request): void
    {
        abort_unless($request->user()?->isSuperAdmin(), 403);
    }
}
