<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Actions\GenerateInstallmentInvoice;
use Modules\PaymentPlan\Actions\GenerateInstallmentInvoices;
use Modules\PaymentPlan\Http\Requests\MergeInstallmentsRequest;
use Modules\PaymentPlan\Http\Requests\ReconcilePaymentPlanRequest;
use Modules\PaymentPlan\Http\Requests\RescheduleInstallmentsRequest;
use Modules\PaymentPlan\Http\Requests\SplitInstallmentRequest;
use Modules\PaymentPlan\Http\Requests\UpdateInstallmentPenaltyRequest;
use Modules\PaymentPlan\Http\Resources\InstallmentResource;
use Modules\PaymentPlan\Http\Resources\PaymentPlanResource;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Services\PaymentPlanService;

class PaymentPlanInstallmentController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private readonly GenerateInstallmentInvoice $generateAction,
        private readonly GenerateInstallmentInvoices $generateBatchAction,
        private readonly PaymentPlanService $paymentPlanService,
    ) {}

    public function index(PaymentPlan $paymentPlan)
    {
        $this->authorize('view', $paymentPlan);

        $installments = $paymentPlan->installments()
            ->orderBy('installment_number')
            ->get();

        return InstallmentResource::collection($installments);
    }

    public function destroy(PaymentPlan $paymentPlan, PaymentPlanInstallment $installment): PaymentPlanResource
    {
        $this->authorize('update', $paymentPlan);

        $plan = $this->paymentPlanService->deleteInstallment($paymentPlan, $installment);

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function updatePenalty(
        UpdateInstallmentPenaltyRequest $request,
        PaymentPlan $paymentPlan,
        PaymentPlanInstallment $installment,
    ): PaymentPlanResource {
        $this->authorize('update', $paymentPlan);
        abort_if(
            (int) $installment->payment_plan_id !== (int) $paymentPlan->id
                || (int) $installment->company_id !== (int) $paymentPlan->company_id,
            404,
        );

        return new PaymentPlanResource($this->paymentPlanService->updateInstallmentPenalty(
            $paymentPlan,
            $installment,
            $request->validated('enabled'),
            $request->validated('reason'),
        ));
    }

    public function merge(MergeInstallmentsRequest $request, PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('update', $paymentPlan);

        $plan = $this->paymentPlanService->mergeInstallments(
            $paymentPlan,
            $request->validated('installment_ids'),
            $request->validated('due_date'),
        );

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function split(
        SplitInstallmentRequest $request,
        PaymentPlan $paymentPlan,
        PaymentPlanInstallment $installment,
    ): PaymentPlanResource {
        $this->authorize('update', $paymentPlan);

        $plan = $this->paymentPlanService->splitInstallment(
            $paymentPlan,
            $installment,
            $request->validated('installments'),
        );

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function reschedule(RescheduleInstallmentsRequest $request, PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('update', $paymentPlan);

        $plan = $this->paymentPlanService->rescheduleInstallments(
            $paymentPlan,
            $request->validated('installments'),
        );

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function recalculate(PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('update', $paymentPlan);

        $plan = $this->paymentPlanService->recalculateSchedule($paymentPlan);

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function generate(PaymentPlan $paymentPlan, PaymentPlanInstallment $installment)
    {
        $this->authorize('generateInvoice', $paymentPlan);
        abort_if((int) $installment->payment_plan_id !== (int) $paymentPlan->id, 404);

        $wasGenerated = $installment->isInvoiceGenerated();
        $result = $this->generateAction->handle($paymentPlan, $installment);
        if (! $wasGenerated) {
            $this->paymentPlanService->recordActivity($paymentPlan, 'installment_invoice_generated', [
                'installment_id' => (int) $installment->id,
                'invoice_id' => $result['id'] ?? null,
            ]);
        }

        return response()->json([
            'message' => 'Installment invoice generated successfully',
            'invoice' => $result,
        ]);
    }

    public function generateBatch(PaymentPlan $paymentPlan)
    {
        $this->authorize('generateInvoice', $paymentPlan);

        $results = $this->generateBatchAction->handle($paymentPlan);
        $this->paymentPlanService->recordActivity($paymentPlan, 'installment_invoices_generated', [
            'count' => count($results),
        ]);

        return response()->json([
            'message' => 'Batch invoice generation completed',
            'results' => $results,
        ]);
    }

    public function reconcile(
        ReconcilePaymentPlanRequest $request,
        PaymentPlan $paymentPlan,
    ): PaymentPlanResource {
        $this->authorize('reconcile', $paymentPlan);

        $plan = $this->paymentPlanService->reconcileActivePlan(
            $paymentPlan,
            $request->revisedInstallments(),
        );

        return new PaymentPlanResource($plan->load('installments'));
    }
}
