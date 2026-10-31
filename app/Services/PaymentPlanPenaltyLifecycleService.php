<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\DB;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanActivity;
use Modules\PaymentPlan\Models\PaymentPlanCharge;

final class PaymentPlanPenaltyLifecycleService
{
    public function __construct(
        private readonly PaymentPlanPenaltyDeliveryService $deliveries,
    ) {}

    public function released(Invoice $invoice): void
    {
        $charge = DB::transaction(function () use ($invoice): ?PaymentPlanCharge {
            $charge = PaymentPlanCharge::query()
                ->where('invoice_id', $invoice->id)
                ->lockForUpdate()
                ->first();
            if (
                $charge === null
                || $charge->invoice_status !== 'draft'
                || $charge->released_at !== null
                || $charge->waived_at !== null
            ) {
                return null;
            }

            $today = now()->toDateString();
            $charge->update([
                'invoice_status' => 'sent',
                'released_at' => now(),
            ]);
            Invoice::query()
                ->whereKey($invoice->id)
                ->update([
                    'due_date' => $today,
                    'updated_at' => now(),
                ]);
            PaymentPlan::query()
                ->whereKey($charge->payment_plan_id)
                ->where('status', PaymentPlan::STATUS_COMPLETED)
                ->update([
                    'status' => PaymentPlan::STATUS_ACTIVE,
                    'updated_at' => now(),
                ]);
            PaymentPlanActivity::create([
                'company_id' => $charge->company_id,
                'payment_plan_id' => $charge->payment_plan_id,
                'user_id' => auth()->id(),
                'action' => 'overdue_penalty_released',
                'meta' => [
                    'charge_id' => (int) $charge->id,
                    'invoice_id' => (int) $invoice->id,
                ],
            ]);

            return $charge->fresh();
        });

        if ($charge !== null) {
            $this->deliveries->queue($charge);
        }
    }

    public function waiveDeletedDraft(Invoice $invoice): void
    {
        if ($invoice->status !== Invoice::STATUS_DRAFT) {
            return;
        }

        $charge = PaymentPlanCharge::query()
            ->where('invoice_id', $invoice->id)
            ->whereNull('released_at')
            ->whereNull('waived_at')
            ->first();
        if ($charge === null) {
            return;
        }

        $charge->update([
            'waived_at' => now(),
            'waived_by' => auth()->id(),
            'waiver_reason' => 'Draft penalty invoice deleted through InvoiceShelf.',
        ]);
        PaymentPlanActivity::create([
            'company_id' => $charge->company_id,
            'payment_plan_id' => $charge->payment_plan_id,
            'user_id' => auth()->id(),
            'action' => 'overdue_penalty_waived',
            'meta' => [
                'charge_id' => (int) $charge->id,
                'invoice_id' => (int) $invoice->id,
            ],
        ]);
    }
}
