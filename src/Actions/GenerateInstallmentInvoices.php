<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Actions;

use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanInvoiceService;

class GenerateInstallmentInvoices
{
    public function __construct(
        private readonly PaymentPlanInvoiceService $invoiceService,
    ) {}

    public function handle(PaymentPlan $plan, array $installmentIds = []): array
    {
        return $this->invoiceService->generateInstallmentInvoices($plan, $installmentIds);
    }
}
