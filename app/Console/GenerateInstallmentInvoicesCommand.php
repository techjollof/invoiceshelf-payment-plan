<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Console;

use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Modules\PaymentPlan\Actions\CheckCompletion;
use Modules\PaymentPlan\Actions\GenerateInstallmentInvoices;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanNotificationService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class GenerateInstallmentInvoicesCommand extends Command
{
    protected $signature = 'payment-plan:generate-invoices';

    protected $description = 'Generate due installment invoices for active payment plans';

    public function __construct(
        private readonly GenerateInstallmentInvoices $generateAction,
        private readonly CheckCompletion $checkCompletionAction,
        private readonly PaymentPlanSettingsService $settings,
        private readonly PaymentPlanNotificationService $notifications,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $plans = PaymentPlan::query()
            ->where('status', PaymentPlan::STATUS_ACTIVE)
            ->get();

        $generated = 0;
        $errors = 0;

        foreach ($plans as $plan) {
            try {
                if (! $this->settings->isEnabledForCompany((int) $plan->company_id)) {
                    continue;
                }

                if (! (bool) $this->settings->get((int) $plan->company_id, 'automatically_generate_due_invoices')) {
                    continue;
                }

                $leadDays = max(
                    0,
                    (int) $this->settings->get((int) $plan->company_id, 'generate_invoices_before_due_days'),
                );
                $generationDate = CarbonImmutable::today()->addDays($leadDays);
                $installmentIds = $plan->installments()
                    ->whereNull('invoice_id')
                    ->whereDate('due_date', '<=', $generationDate->toDateString())
                    ->pluck('id')
                    ->all();

                if (empty($installmentIds)) {
                    $this->checkCompletionAction->handle($plan);

                    continue;
                }

                $results = $this->generateAction->handle($plan, $installmentIds);

                foreach ($results as $result) {
                    if (isset($result['error'])) {
                        $this->error("Plan {$plan->reference} Installment {$result['installment_number']}: {$result['error']}");
                        $errors++;
                    } else {
                        $this->info("Generated invoice {$result['invoice']['invoice_number']} for plan {$plan->reference} installment {$result['installment_number']}");
                        $generated++;
                    }
                }

                // Check completion
                $this->checkCompletionAction->handle($plan);

            } catch (\Exception $e) {
                $this->error("Failed to process plan {$plan->reference}: ".$e->getMessage());
                $errors++;
            }
        }

        $reminders = $this->notifications->notifyDueInstallments();
        $this->info("Notifications delivered: {$reminders}");
        $this->info("Generated: {$generated}, Errors: {$errors}");

        return $errors > 0 ? 1 : 0;
    }
}
