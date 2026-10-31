<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Contracts\Host\CompanyContext;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Services\PaymentPlanBalanceService;
use Modules\PaymentPlan\Services\PaymentPlanChargeService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

final class CustomerPortalPaymentPlanController extends Controller
{
    public function __construct(
        private readonly PaymentPlanBalanceService $balances,
        private readonly PaymentPlanSettingsService $settings,
        private readonly InvoiceReader $invoices,
        private readonly CompanyContext $companyContext,
        private readonly PaymentPlanChargeService $charges,
    ) {}

    public function index(Request $request, string $company): JsonResponse
    {
        $companyId = $this->companyContext->companyId($company);

        if (! (bool) $this->settings->get($companyId, 'show_payment_plans_in_customer_portal')) {
            return response()->json(['data' => []]);
        }

        $customerId = $this->companyContext->authenticatedCustomerId();
        abort_if($customerId === null, Response::HTTP_UNAUTHORIZED);
        $plans = PaymentPlan::query()
            ->where('company_id', $companyId)
            ->where('customer_id', $customerId)
            ->with('installments')
            ->latest()
            ->get();

        return response()->json([
            'data' => $plans->map(
                fn (PaymentPlan $plan): array => $this->serialize($companyId, $customerId, $plan),
            )->values(),
        ]);
    }

    public function show(string $company, int $portalPaymentPlan): JsonResponse
    {
        $companyId = $this->companyContext->companyId($company);

        if (! (bool) $this->settings->get($companyId, 'show_payment_plans_in_customer_portal')) {
            abort(Response::HTTP_NOT_FOUND);
        }

        $customerId = $this->companyContext->authenticatedCustomerId();
        abort_if($customerId === null, Response::HTTP_UNAUTHORIZED);
        $plan = PaymentPlan::query()
            ->where('company_id', $companyId)
            ->where('customer_id', $customerId)
            ->with('installments')
            ->findOrFail($portalPaymentPlan);

        return response()->json([
            'data' => $this->serialize($companyId, $customerId, $plan),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serialize(int $companyId, int $customerId, PaymentPlan $plan): array
    {
        abort_unless(
            (int) $plan->company_id === $companyId
            && (int) $plan->customer_id === $customerId,
            Response::HTTP_NOT_FOUND,
        );

        $showFuture = (bool) $this->settings->get(
            $companyId,
            'show_future_installments_in_customer_portal',
        );
        $allowDownloads = (bool) $this->settings->get(
            $companyId,
            'allow_customer_download_generated_invoices',
        );
        $showBreakdown = (bool) $this->settings->get(
            $companyId,
            'show_interest_down_payment_breakdown',
        );
        $charges = collect($this->charges->charges($plan));
        $pendingPenaltyDrafts = $this->charges->pendingDrafts($plan);
        $installments = collect($this->balances->getInstallmentStatuses($plan))
            ->filter(fn (array $installment): bool => $showFuture || $installment['is_generated'])
            ->map(function (array $installment) use ($allowDownloads, $companyId, $charges): array {
                $invoiceId = $installment['invoice_id'] === null
                    ? null
                    : (int) $installment['invoice_id'];
                $invoice = $invoiceId === null
                    ? null
                    : $this->invoices->getInvoice($companyId, $invoiceId);

                return [
                    'id' => $installment['id'],
                    'installment_number' => $installment['installment_number'],
                    'due_date' => $installment['due_date'],
                    'amount' => $installment['amount'],
                    'financial_status' => $installment['financial_status'],
                    'paid_amount' => $installment['paid_amount'],
                    'outstanding_amount' => $installment['outstanding_amount'],
                    'is_overdue' => $installment['is_overdue'],
                    'charges' => $charges
                        ->filter(fn (array $charge): bool => (int) $charge['charge']->payment_plan_installment_id === (int) $installment['id'])
                        ->map(fn (array $charge): array => $this->serializeCharge($charge, $allowDownloads))
                        ->values()
                        ->all(),
                    'invoice' => $invoice === null ? null : [
                        'id' => $invoice['id'],
                        'invoice_number' => $invoice['invoice_number'],
                        'reference_number' => $invoice['reference_number'],
                        'status' => $invoice['status'],
                        'paid_status' => $invoice['paid_status'],
                        'download_url' => $allowDownloads
                            ? $invoice['invoice_pdf_url']
                            : null,
                    ],
                ];
            })
            ->values()
            ->all();
        $progress = $this->balances->calculateFinancialProgress($plan);

        $data = [
            'id' => (int) $plan->id,
            'reference' => $plan->reference,
            'status' => $plan->status,
            'financed_total' => (int) $plan->financed_total,
            'financial_progress' => [
                'paid' => $progress['paid'],
                'outstanding' => $progress['outstanding'],
                'percentage' => $progress['percentage'],
            ],
            'installments' => $installments,
            'charges' => $charges
                ->map(fn (array $charge): array => $this->serializeCharge($charge, $allowDownloads))
                ->values()
                ->all(),
            'pending_penalty_drafts' => $pendingPenaltyDrafts,
        ];

        if ($showBreakdown) {
            $data['breakdown'] = [
                'original_amount' => (int) $plan->original_amount,
                'already_paid_amount' => (int) $plan->already_paid_amount,
                'down_payment_amount' => (int) $plan->down_payment_amount,
                'financed_amount' => (int) $plan->financed_amount,
                'interest_type' => $plan->interest_type,
                'interest_rate' => (int) $plan->interest_rate,
                'interest_amount' => (int) $plan->interest_amount,
            ];
        }

        return $data;
    }

    /**
     * @param  array{charge:PaymentPlanCharge, invoice:array<string, mixed>, paid_amount:int, outstanding_amount:int, is_pending_draft:bool}  $charge
     * @return array<string, mixed>
     */
    private function serializeCharge(array $charge, bool $allowDownloads): array
    {
        $model = $charge['charge'];
        $installmentId = $model->payment_plan_installment_id;
        $failedDelivery = $model->deliveries
            ->firstWhere('status', 'failed');

        return [
            'id' => (int) $model->id,
            'type' => $model->type,
            'label' => $installmentId === null
                ? 'Overdue payment penalty on remaining balance'
                : 'Overdue payment penalty for installment '.$model->installment?->installment_number,
            'installment_id' => $installmentId === null ? null : (int) $installmentId,
            'invoice_id' => (int) $model->invoice_id,
            'invoice_number' => $charge['invoice']['invoice_number'],
            'reference_number' => $charge['invoice']['reference_number'] ?? null,
            'amount' => (int) $model->amount,
            'paid_amount' => (int) $charge['paid_amount'],
            'outstanding_amount' => (int) $charge['outstanding_amount'],
            'paid_status' => $charge['invoice']['paid_status'] ?? null,
            'invoice_status' => $charge['invoice']['status'] ?? null,
            'released_at' => $model->released_at?->toISOString(),
            'waived_at' => $model->waived_at?->toISOString(),
            'is_pending_draft' => (bool) $charge['is_pending_draft'],
            'delivery_failure_message' => $failedDelivery?->failure_message,
            'assessed_on' => $model->assessed_on?->format('Y-m-d'),
            'download_url' => $allowDownloads
                ? ($charge['invoice']['invoice_pdf_url'] ?? null)
                : null,
        ];
    }
}
