<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Actions\GenerateInstallmentInvoice;
use Modules\PaymentPlan\Actions\GenerateInstallmentInvoices;
use Modules\PaymentPlan\Http\Resources\InstallmentResource;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanInstallmentController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private readonly GenerateInstallmentInvoice $generateAction,
        private readonly GenerateInstallmentInvoices $generateBatchAction,
    ) {}

    public function index(PaymentPlan $paymentPlan)
    {
        $this->authorize('view', $paymentPlan);

        $installments = $paymentPlan->installments()
            ->orderBy('installment_number')
            ->get();

        return InstallmentResource::collection($installments);
    }

    public function generate(PaymentPlan $paymentPlan, PaymentPlanInstallment $installment)
    {
        $this->authorize('generateInvoice', $paymentPlan);

        abort_if((int) $installment->payment_plan_id !== (int) $paymentPlan->id, 404);

        $result = $this->generateAction->handle($paymentPlan, $installment);

        return response()->json([
            'message' => 'Installment invoice generated successfully',
            'invoice' => $result,
        ]);
    }

    public function generateBatch(PaymentPlan $paymentPlan)
    {
        $this->authorize('generateInvoice', $paymentPlan);

        $results = $this->generateBatchAction->handle($paymentPlan);

        return response()->json([
            'message' => 'Batch invoice generation completed',
            'results' => $results,
        ]);
    }
}
