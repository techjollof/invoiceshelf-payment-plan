<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanActionService;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanService;

class PaymentPlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var PaymentPlan $plan */
        $plan = $this->resource;
        $companyId = (int) $plan->company_id;
        $invoiceReader = app(InvoiceReader::class);
        $customerReader = app(CustomerReader::class);
        $balanceService = app(PaymentPlanBalanceService::class);
        $paymentPlanService = app(PaymentPlanService::class);
        $actionService = app(PaymentPlanActionService::class);
        $user = $request->user();
        $customer = $customerReader->getCustomer($companyId, (int) $plan->customer_id);
        $originalInvoice = $invoiceReader->getInvoice($companyId, (int) $plan->original_invoice_id);
        $progress = $balanceService->calculateFinancialProgress($plan);
        $installmentProgress = $balanceService->calculateInstallmentProgress($plan);
        $installmentStatuses = collect($balanceService->getInstallmentStatuses($plan))
            ->keyBy('id');
        $activities = $request->routeIs('payment-plans.index', 'payment-plans.by-invoice')
            ? collect()
            : $plan->activities()
                ->latest('id')
                ->limit(30)
                ->get(['id', 'action', 'meta', 'user_id', 'created_at'])
                ->map(fn ($activity) => [
                    'id' => $activity->id,
                    'action' => $activity->action,
                    'meta' => $activity->meta,
                    'user_id' => $activity->user_id,
                    'created_at' => $activity->created_at?->toISOString(),
                ]);

        return [
            'id' => $plan->id,
            'reference' => $plan->reference,
            'status' => $plan->status,
            'state' => $actionService->state($plan),
            'customer' => $customer,
            'original_invoice' => $originalInvoice,
            'original_amount' => $plan->original_amount,
            'down_payment_amount' => $plan->down_payment_amount,
            'financed_amount' => $plan->financed_amount,
            'interest_type' => $plan->interest_type,
            'interest_rate' => $plan->interest_rate,
            'interest_amount' => $plan->interest_amount,
            'financed_total' => $plan->financed_total,
            'schedule_type' => $plan->schedule_type,
            'invoice_generation_mode' => $plan->invoice_generation_mode,
            'installment_count' => $plan->installment_count,
            'frequency' => $plan->frequency,
            'first_due_date' => $plan->first_due_date?->format('Y-m-d'),
            'last_due_date' => $plan->last_due_date?->format('Y-m-d'),
            'confirmed_at' => $plan->confirmed_at?->toISOString(),
            'cancelled_at' => $plan->cancelled_at?->toISOString(),
            'created_at' => $plan->created_at?->toISOString(),
            'updated_at' => $plan->updated_at?->toISOString(),
            'can_confirm' => $user?->can('confirm', $plan) ?? false,
            'can_edit_financials' => ($user?->can('update', $plan) ?? false)
                && $paymentPlanService->canEditFinancials($plan),
            'can_cancel' => $user?->can('cancel', $plan) ?? false,
            'can_delete' => $user?->can('delete', $plan) ?? false,
            'can_generate_invoice' => $user?->can('generateInvoice', $plan) ?? false,
            'actions' => $actionService->actionsFor($plan, $user),
            'activities' => $activities,
            'financial_progress' => [
                'paid' => $progress['paid'],
                'outstanding' => $progress['outstanding'],
                'total' => $progress['financed_total'],
            ],
            'installment_progress' => [
                'paid' => $installmentProgress['paid'],
                'total' => $installmentProgress['total'],
            ],
            'installments' => $plan->installments->map(function ($installment) use ($installmentStatuses) {
                return $installmentStatuses->get($installment->id);
            })->values(),
        ];
    }
}
