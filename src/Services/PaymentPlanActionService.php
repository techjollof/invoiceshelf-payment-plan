<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Carbon\Carbon;
use Illuminate\Contracts\Auth\Authenticatable;
use Modules\PaymentPlan\Models\PaymentPlan;

final class PaymentPlanActionService
{
    public function __construct(
        private readonly PaymentPlanBalanceService $balanceService,
        private readonly PaymentPlanService $paymentPlanService,
    ) {}

    public function state(PaymentPlan $plan): string
    {
        if ($plan->isDraft()) {
            return PaymentPlan::STATUS_DRAFT;
        }

        if ($plan->isCompleted()) {
            return PaymentPlan::STATUS_COMPLETED;
        }

        if ($plan->isCancelled()) {
            return PaymentPlan::STATUS_CANCELLED;
        }

        $financialProgress = $this->balanceService->calculateFinancialProgress($plan);

        if (
            $plan->isActive()
            && $financialProgress['outstanding'] > 0
            && $plan->last_due_date !== null
            && Carbon::parse($plan->last_due_date)->isPast()
        ) {
            return 'expired';
        }

        if (
            $plan->isActive()
            && $financialProgress['paid'] > 0
            && $financialProgress['outstanding'] > 0
        ) {
            return 'partially_paid';
        }

        return PaymentPlan::STATUS_ACTIVE;
    }

    /**
     * @return array{
     *     view:bool,
     *     edit:bool,
     *     confirm:bool,
     *     cancel:bool,
     *     delete:bool,
     *     delete_installment:bool,
     *     merge_installments:bool,
     *     split_installment:bool,
     *     reschedule_installments:bool,
     *     recalculate_schedule:bool,
     *     generate_invoice:bool,
     *     reconcile:bool,
     *     view_history:bool
     * }
     */
    public function actionsFor(
        PaymentPlan $plan,
        ?Authenticatable $user,
        bool $requiresReconciliationReview = false,
    ): array
    {
        $canView = $user?->can('view', $plan) ?? false;
        $state = $this->state($plan);
        $hasMissingInstallmentInvoice = $plan->installments()
            ->whereNull('invoice_id')
            ->exists();
        $canGenerateInvoice = in_array(
            $state,
            [PaymentPlan::STATUS_ACTIVE, 'partially_paid'],
            true,
        )
            && ! $requiresReconciliationReview
            && $hasMissingInstallmentInvoice
            && ($user?->can('generateInvoice', $plan) ?? false);
        $canMutateSchedule = $canView
            && ($user?->can('update', $plan) ?? false)
            && $this->paymentPlanService->canMutateSchedule($plan);
        $canReconcile = $canView
            && $requiresReconciliationReview
            && ($plan->isDraft() || $plan->isActive())
            && ($user?->can('reconcile', $plan) ?? false);

        return [
            'view' => $canView,
            'edit' => $canView
                && in_array($state, [PaymentPlan::STATUS_DRAFT, PaymentPlan::STATUS_ACTIVE], true)
                && ($user?->can('update', $plan) ?? false)
                && $this->paymentPlanService->canEditFinancials($plan),
            'confirm' => $canView && ($user?->can('confirm', $plan) ?? false),
            'cancel' => $canView
                && in_array($state, [PaymentPlan::STATUS_DRAFT, PaymentPlan::STATUS_ACTIVE], true)
                && ($user?->can('cancel', $plan) ?? false),
            'delete' => $canView && ($user?->can('delete', $plan) ?? false),
            'delete_installment' => $canMutateSchedule,
            'merge_installments' => $canMutateSchedule,
            'split_installment' => $canMutateSchedule,
            'reschedule_installments' => $canMutateSchedule,
            'recalculate_schedule' => $canMutateSchedule && $plan->schedule_type === PaymentPlan::SCHEDULE_AUTOMATIC,
            'generate_invoice' => $canView && $canGenerateInvoice,
            'reconcile' => $canReconcile,
            'view_history' => $canView,
        ];
    }
}
