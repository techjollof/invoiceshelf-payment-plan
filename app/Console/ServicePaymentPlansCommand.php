<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Console;

use Illuminate\Console\Command;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanChargeService;
use Modules\PaymentPlan\Services\PaymentPlanNotificationService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class ServicePaymentPlansCommand extends Command
{
    protected $signature = 'payment-plan:service';

    protected $description = 'Reconcile active payment plans, check completion, and send due reminders';

    public function __construct(
        private readonly PaymentPlanService $paymentPlans,
        private readonly PaymentPlanChargeService $charges,
        private readonly PaymentPlanNotificationService $notifications,
        private readonly PaymentPlanSettingsService $settings,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $plans = PaymentPlan::query()
            ->whereIn('status', [
                PaymentPlan::STATUS_ACTIVE,
                PaymentPlan::STATUS_COMPLETED,
            ])
            ->get();

        foreach ($plans as $plan) {
            $plan = $this->paymentPlans->synchronizeExistingSettlements($plan);

            if (! $plan->isActive()) {
                continue;
            }

            if (! $this->settings->isEnabledForCompany((int) $plan->company_id)) {
                continue;
            }

            $assessed = $this->charges->assessOverduePenalties($plan);
            foreach ($assessed as $charge) {
                $this->paymentPlans->recordActivity($plan, 'overdue_penalty_assessed', [
                    'charge_id' => (int) $charge->id,
                    'amount' => (int) $charge->amount,
                    'invoice_id' => (int) $charge->invoice_id,
                ]);
            }
            $this->paymentPlans->checkAndUpdateCompletion($plan);
        }

        $this->info('Notifications delivered: '.$this->notifications->notifyDueInstallments());

        return self::SUCCESS;
    }
}
