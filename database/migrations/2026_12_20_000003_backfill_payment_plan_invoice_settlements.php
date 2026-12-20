<?php

declare(strict_types=1);

use App\Domains\Sales\Models\Invoice;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Collection;
use Modules\PaymentPlan\Models\PaymentPlan;

return new class extends Migration
{
    /**
     * Repair plans whose invoices were settled before bidirectional mirroring
     * was installed. The operation is idempotent and creates no payments.
     */
    public function up(): void
    {
        PaymentPlan::query()
            ->whereIn('status', [PaymentPlan::STATUS_ACTIVE, PaymentPlan::STATUS_COMPLETED])
            ->orderBy('id')
            ->each(function (PaymentPlan $plan): void {
                $source = Invoice::query()
                    ->where('company_id', $plan->company_id)
                    ->whereKey($plan->original_invoice_id)
                    ->first();
                $installmentIds = $plan->installments()
                    ->whereNotNull('invoice_id')
                    ->pluck('invoice_id');

                if ($source?->paid_status === Invoice::STATUS_PAID) {
                    $this->closeInvoices($plan, $installmentIds);
                    $this->completePlan($plan);

                    return;
                }

                if ($installmentIds->isEmpty()) {
                    return;
                }

                $settledCount = Invoice::query()
                    ->where('company_id', $plan->company_id)
                    ->whereIn('id', $installmentIds)
                    ->where('paid_status', Invoice::STATUS_PAID)
                    ->where('due_amount', '<=', 0)
                    ->count();
                if ($settledCount !== $installmentIds->count()) {
                    return;
                }

                if ($source !== null) {
                    $this->closeInvoices($plan, collect([$source->id]));
                }
                $this->completePlan($plan);
            });
    }

    public function down(): void
    {
        // Settlement mirrors are historical data and must not be undone.
    }

    /** @param Collection<int, int> $invoiceIds */
    private function closeInvoices(PaymentPlan $plan, Collection $invoiceIds): void
    {
        Invoice::query()
            ->where('company_id', $plan->company_id)
            ->whereIn('id', $invoiceIds)
            ->update([
                'due_amount' => 0,
                'base_due_amount' => 0,
                'status' => Invoice::STATUS_COMPLETED,
                'paid_status' => Invoice::STATUS_PAID,
                'overdue' => false,
            ]);
    }

    private function completePlan(PaymentPlan $plan): void
    {
        $plan->forceFill([
            'down_payment_collected_amount' => (int) $plan->down_payment_amount,
            'requires_reconciliation_review' => false,
            'reconciliation_reason' => null,
            'status' => PaymentPlan::STATUS_COMPLETED,
        ])->saveQuietly();
    }
};
