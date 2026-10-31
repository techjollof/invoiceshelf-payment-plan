<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Sales\Models\Invoice;
use Modules\PaymentPlan\Services\PaymentPlanPenaltyLifecycleService;

final class PaymentPlanPenaltyInvoiceObserver
{
    public function updated(Invoice $invoice): void
    {
        if (! $invoice->wasChanged('status') || $invoice->status !== Invoice::STATUS_SENT) {
            return;
        }

        app(PaymentPlanPenaltyLifecycleService::class)->released($invoice);
    }

    public function deleting(Invoice $invoice): void
    {
        app(PaymentPlanPenaltyLifecycleService::class)->waiveDeletedDraft($invoice);
    }
}
