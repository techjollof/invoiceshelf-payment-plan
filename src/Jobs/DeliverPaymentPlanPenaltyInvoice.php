<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Modules\PaymentPlan\Services\PaymentPlanPenaltyDeliveryService;

final class DeliverPaymentPlanPenaltyInvoice implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 3;

    /**
     * @var list<int>
     */
    public array $backoff = [60, 300];

    public function __construct(
        public readonly int $chargeId,
    ) {}

    public function handle(PaymentPlanPenaltyDeliveryService $deliveries): void
    {
        $deliveries->deliver($this->chargeId);
    }
}
