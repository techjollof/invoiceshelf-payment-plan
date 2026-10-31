<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Actions;

use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Services\PaymentPlanInvoiceService;

class GenerateInstallmentInvoice
{
    public function __construct(
        private readonly PaymentPlanInvoiceService $invoiceService,
    ) {}

    public function handle(PaymentPlan $plan, PaymentPlanInstallment $installment): array
    {
        return $this->invoiceService->generateInstallmentInvoice($plan, $installment);
    }
}
