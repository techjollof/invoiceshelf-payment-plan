<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Services\PaymentPlanActionService;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanChargeService;
use Modules\PaymentPlan\Services\PaymentPlanReconciliationService;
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
        $isListResponse = $request->routeIs('payment-plans.index', 'payment-plans.by-invoice');
        $customer = $isListResponse
            ? ($request->attributes->get('payment_plan_list_customers', [])[(int) $plan->customer_id] ?? null)
            : $customerReader->getCustomer($companyId, (int) $plan->customer_id);
        $originalInvoice = $isListResponse
            ? ($request->attributes->get('payment_plan_list_invoices', [])[(int) $plan->original_invoice_id] ?? null)
            : $invoiceReader->getInvoice($companyId, (int) $plan->original_invoice_id);
        $reconciliation = $isListResponse
            ? [
                'requires_review' => $plan->requiresReconciliationReview(),
                'reason' => $plan->reconciliation_reason,
                'expected_source_due_amount' => null,
                'current_source_due_amount' => null,
            ]
            : app(PaymentPlanReconciliationService::class)->status($plan, $originalInvoice);
        $statuses = $balanceService->getInstallmentStatuses(
            $plan,
            $user,
            $isListResponse ? $request->attributes->get('payment_plan_list_invoices', []) : null,
            $isListResponse ? $request->attributes->get('payment_plan_list_payments', []) : null,
        );
        $progress = $balanceService->calculateFinancialProgress($plan, $statuses);
        $installmentProgress = $balanceService->calculateInstallmentProgress($plan, $statuses);
        $installmentStatuses = collect($statuses)
            ->keyBy('id');
        $chargeService = app(PaymentPlanChargeService::class);
        $charges = $isListResponse ? collect() : collect($chargeService->charges($plan));
        $activities = $isListResponse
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
            'already_paid_amount' => $plan->already_paid_amount,
            'outstanding_amount' => $plan->outstanding_amount,
            'plan_principal_amount' => $plan->plan_principal_amount,
            'source_currency_id' => $plan->source_currency_id,
            'down_payment_amount' => $plan->down_payment_amount,
            'down_payment_collected_amount' => $plan->down_payment_collected_amount,
            'financed_amount' => $plan->financed_amount,
            'interest_type' => $plan->interest_type,
            'interest_rate' => $plan->interest_rate,
            'interest_amount' => $plan->interest_amount,
            'financed_total' => $plan->financed_total,
            'overdue_penalty' => [
                'enabled' => (bool) $plan->overdue_penalty_enabled,
                'type' => $plan->overdue_penalty_type,
                'rate' => $plan->overdue_penalty_rate,
                'amount' => $plan->overdue_penalty_amount,
                'max_amount' => $plan->overdue_penalty_max_amount,
                'scope' => $plan->overdue_penalty_scope,
                'basis' => $plan->overdue_penalty_basis,
                'grace_period_days' => $plan->overdue_grace_period_days,
            ],
            'schedule_type' => $plan->schedule_type,
            'invoice_generation_mode' => $plan->invoice_generation_mode,
            'reconciliation' => $reconciliation,
            'installment_count' => $plan->installment_count,
            'frequency' => $plan->frequency,
            'frequency_interval_days' => $plan->frequency_interval_days,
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
            'actions' => $actionService->actionsFor(
                $plan,
                $user,
                (bool) $reconciliation['requires_review'],
                $statuses,
            ),
            'activities' => $activities,
            'payment_history' => $isListResponse
                ? []
                : $installmentStatuses
                    ->flatMap(fn (array $status): array => collect($status['payments'])
                        ->map(fn (array $payment): array => [
                            ...$payment,
                            'installment_id' => (int) $status['id'],
                            'installment_number' => (int) $status['installment_number'],
                        ])
                        ->all())
                    ->sortByDesc(fn (array $payment): string => (string) ($payment['payment_date'] ?? ''))
                    ->values()
                    ->all(),
            'financial_progress' => [
                'paid' => $progress['paid'],
                'outstanding' => $progress['outstanding'],
                'total' => $progress['financed_total'],
            ],
            'installment_progress' => [
                'paid' => $installmentProgress['paid'],
                'total' => $installmentProgress['total'],
            ],
            'pending_penalty_drafts' => $chargeService->pendingDrafts($plan),
            'penalty_settings' => [
                'company_enabled' => (bool) app(\Modules\PaymentPlan\Services\PaymentPlanSettingsService::class)
                    ->get((int) $plan->company_id, 'enable_overdue_penalties'),
                'enabled' => (bool) $plan->overdue_penalty_enabled,
                'type' => $plan->overdue_penalty_type,
                'rate' => (int) $plan->overdue_penalty_rate,
                'amount' => (int) $plan->overdue_penalty_amount,
                'max_amount' => (int) $plan->overdue_penalty_max_amount,
                'scope' => $plan->overdue_penalty_scope,
                'basis' => $plan->overdue_penalty_basis,
                'grace_period_days' => (int) $plan->overdue_grace_period_days,
            ],
            'installments' => $plan->installments->map(function ($installment) use ($installmentStatuses, $charges) {
                $status = $installmentStatuses->get($installment->id);
                $status['charges'] = $charges
                    ->filter(fn (array $charge): bool => (int) $charge['charge']->payment_plan_installment_id === (int) $installment->id)
                    ->map(fn (array $charge): array => $this->serializeCharge($charge))
                    ->values()
                    ->all();

                return $status;
            })->values(),
            'charges' => $charges
                ->map(fn (array $charge): array => $this->serializeCharge($charge))
                ->values(),
        ];
    }

    /**
     * @param  array{charge:PaymentPlanCharge, invoice:array<string, mixed>, paid_amount:int, outstanding_amount:int, is_pending_draft:bool}  $charge
     * @return array<string, mixed>
     */
    private function serializeCharge(array $charge): array
    {
        $model = $charge['charge'];
        $installmentId = $model->payment_plan_installment_id;
        $failedDelivery = $model->deliveries
            ->firstWhere('status', 'failed');

        return [
            'id' => (int) $model->id,
            'type' => $model->type,
            'label' => $installmentId === null
                ? 'Overdue payment penalty on remaining balance'
                : 'Overdue payment penalty for installment '.$model->installment?->installment_number,
            'installment_id' => $installmentId === null ? null : (int) $installmentId,
            'invoice_id' => (int) $model->invoice_id,
            'invoice_number' => $charge['invoice']['invoice_number'],
            'reference_number' => $charge['invoice']['reference_number'] ?? null,
            'amount' => (int) $model->amount,
            'paid_amount' => (int) $charge['paid_amount'],
            'outstanding_amount' => (int) $charge['outstanding_amount'],
            'paid_status' => $charge['invoice']['paid_status'] ?? null,
            'invoice_status' => $charge['invoice']['status'] ?? null,
            'released_at' => $model->released_at?->toISOString(),
            'waived_at' => $model->waived_at?->toISOString(),
            'is_pending_draft' => (bool) $charge['is_pending_draft'],
            'delivery_failure_message' => $failedDelivery?->failure_message,
            'assessed_on' => $model->assessed_on?->format('Y-m-d'),
        ];
    }
}
