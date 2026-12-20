<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Controllers;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Routing\Controller;
use Modules\PaymentPlan\Actions\CancelPaymentPlan;
use Modules\PaymentPlan\Actions\ConfirmPaymentPlan;
use Modules\PaymentPlan\Actions\CreatePaymentPlan;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Contracts\Host\PaymentReader;
use Modules\PaymentPlan\DTOs\PaymentPlanData;
use Modules\PaymentPlan\Http\Requests\BulkUpdatePaymentPlanPenaltyRequest;
use Modules\PaymentPlan\Http\Requests\ConfirmPaymentPlanRequest;
use Modules\PaymentPlan\Http\Requests\StorePaymentPlanRequest;
use Modules\PaymentPlan\Http\Requests\UpdatePaymentPlanPenaltyRequest;
use Modules\PaymentPlan\Http\Requests\UpdatePaymentPlanRequest;
use Modules\PaymentPlan\Http\Requests\WaivePaymentPlanChargeRequest;
use Modules\PaymentPlan\Http\Resources\EligiblePaymentPlanInvoiceResource;
use Modules\PaymentPlan\Http\Resources\PaymentPlanCollection;
use Modules\PaymentPlan\Http\Resources\PaymentPlanInvoiceRelationshipResource;
use Modules\PaymentPlan\Http\Resources\PaymentPlanResource;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Services\PaymentPlanEligibilityService;
use Modules\PaymentPlan\Services\PaymentPlanReconciliationService;
use Modules\PaymentPlan\Services\PaymentPlanService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class PaymentPlanController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private readonly CreatePaymentPlan $createAction,
        private readonly ConfirmPaymentPlan $confirmAction,
        private readonly CancelPaymentPlan $cancelAction,
        private readonly PaymentPlanService $paymentPlanService,
        private readonly CustomerReader $customerReader,
        private readonly InvoiceReader $invoiceReader,
        private readonly PaymentReader $paymentReader,
        private readonly PaymentPlanSettingsService $settings,
        private readonly PaymentPlanEligibilityService $eligibility,
        private readonly PaymentPlanReconciliationService $reconciliation,
    ) {}

    public function index(Request $request): PaymentPlanCollection
    {
        $this->authorize('viewAny', PaymentPlan::class);

        $query = PaymentPlan::whereCompany()->with('installments');

        $filters = $request->only([
            'status',
            'customer_id',
            'search',
            'from_date',
            'to_date',
            'orderByField',
            'orderBy',
        ]);

        $status = strtolower((string) ($filters['status'] ?? ''));

        if ($status !== '' && $status !== 'all') {
            $query->whereStatus($status);
        }

        if (! empty($filters['customer_id'])) {
            $query->where('customer_id', $filters['customer_id']);
        }

        if (! empty($filters['search'])) {
            $customerIds = $this->customerReader->searchCustomerIds(
                (int) $request->header('company'),
                (string) $filters['search']
            );
            $query->whereIn('customer_id', $customerIds);
        }

        if (! empty($filters['from_date']) && ! empty($filters['to_date'])) {
            $query->whereBetween('created_at', [
                $filters['from_date'],
                $filters['to_date'],
            ]);
        }

        $sortField = in_array($filters['orderByField'] ?? '', ['reference', 'status', 'created_at', 'updated_at'], true)
            ? $filters['orderByField']
            : 'created_at';
        $sortDirection = strtolower((string) ($filters['orderBy'] ?? 'desc')) === 'asc' ? 'asc' : 'desc';

        $query->orderBy($sortField, $sortDirection);

        $limit = $request->get('limit', 15) === 'all'
            ? 50
            : min(50, max(1, (int) $request->get('limit', 15)));

        $plans = $query->paginate($limit);
        $this->primeListResourceData($plans, $request);

        return new PaymentPlanCollection($plans);
    }

    private function primeListResourceData(LengthAwarePaginator $plans, Request $request): void
    {
        $records = $plans->getCollection();
        $companyId = (int) $request->header('company');
        $installments = $records->flatMap(fn (PaymentPlan $plan) => $plan->installments);
        $invoiceIds = $records->pluck('original_invoice_id')
            ->merge($installments->pluck('invoice_id'))
            ->filter()
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();
        $customerIds = $records->pluck('customer_id')->map(fn ($id): int => (int) $id)->unique()->all();
        $invoices = $this->invoiceReader->getInvoicesByIds($companyId, $invoiceIds);
        $payments = $this->paymentReader->getAllocationsByInvoiceIds(
            $companyId,
            $installments->pluck('invoice_id')
                ->filter()
                ->map(fn ($id): int => (int) $id)
                ->unique()
                ->values()
                ->all(),
        );

        $request->attributes->set('payment_plan_list_invoices', $invoices);
        $request->attributes->set('payment_plan_list_payments', $payments);
        $request->attributes->set(
            'payment_plan_list_customers',
            $this->customerReader->getCustomersByIds($companyId, $customerIds),
        );
    }

    public function store(StorePaymentPlanRequest $request): PaymentPlanResource
    {
        $this->authorize('create', PaymentPlan::class);

        $data = $request->validated();
        $companyId = (int) request()->header('company');
        $settings = $this->settings->all($companyId);

        $paymentPlanData = new PaymentPlanData(
            companyId: $companyId,
            originalInvoiceId: $data['original_invoice_id'],
            customerId: 0, // Will be resolved from invoice
            reference: $data['reference'] ?? '',
            status: PaymentPlan::STATUS_DRAFT,
            originalAmount: 0,
            downPaymentAmount: $data['down_payment_amount'],
            interestType: $data['interest_type'] ?? $settings['default_interest_type'],
            interestRate: $data['interest_rate'] ?? 0,
            interestAmount: $data['interest_amount'] ?? 0,
            financedAmount: 0, // Calculated in service
            financedTotal: 0, // Calculated in service
            scheduleType: $data['schedule_type'] ?? $settings['default_schedule_mode'],
            invoiceGenerationMode: $data['invoice_generation_mode'] ?? $settings['default_invoice_relationship'],
            installmentCount: $data['installment_count'] ?? $settings['default_installment_count'],
            frequency: $data['frequency'] ?? $settings['default_frequency'],
            frequencyIntervalDays: isset($data['frequency_interval_days'])
                ? (int) $data['frequency_interval_days']
                : (int) $settings['default_frequency_interval_days'],
            firstDueDate: $data['first_due_date'] ?? null,
            lastDueDate: null,
            installments: $data['installments'] ?? [],
        );

        $plan = $this->createAction->handle($paymentPlanData);

        return new PaymentPlanResource($plan->load('installments'));
    }

    public function show(PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('view', $paymentPlan);

        return new PaymentPlanResource(
            $paymentPlan->load('installments')
        );
    }

    public function updatePenalty(
        UpdatePaymentPlanPenaltyRequest $request,
        PaymentPlan $paymentPlan,
    ): PaymentPlanResource {
        $this->authorize('update', $paymentPlan);

        return new PaymentPlanResource($this->paymentPlanService->updatePenaltySettings(
            $paymentPlan,
            $request->validated(),
        ));
    }

    public function bulkUpdatePenalty(BulkUpdatePaymentPlanPenaltyRequest $request): JsonResponse
    {
        $plans = PaymentPlan::query()
            ->where('company_id', request()->header('company'))
            ->whereIn('id', $request->validated('payment_plan_ids'))
            ->get();
        foreach ($plans as $plan) {
            $this->authorize('update', $plan);
        }

        $values = $request->validated();
        $updated = $this->paymentPlanService->bulkUpdatePenaltySettings(
            $values['payment_plan_ids'],
            $values,
        );

        return response()->json([
            'message' => count($updated).' payment plans updated',
            'data' => PaymentPlanResource::collection(collect($updated)),
        ]);
    }

    public function waivePenalty(
        WaivePaymentPlanChargeRequest $request,
        PaymentPlan $paymentPlan,
        PaymentPlanCharge $charge,
    ): PaymentPlanResource {
        $this->authorize('update', $paymentPlan);
        abort_if(
            (int) $charge->payment_plan_id !== (int) $paymentPlan->id
                || (int) $charge->company_id !== (int) $paymentPlan->company_id,
            404,
        );

        return new PaymentPlanResource($this->paymentPlanService->waivePenaltyCharge(
            $paymentPlan,
            $charge,
            $request->validated('reason'),
        ));
    }

    public function update(UpdatePaymentPlanRequest $request, PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('update', $paymentPlan);

        if (! $this->paymentPlanService->canEditFinancials($paymentPlan)) {
            return response()->json([
                'message' => 'Cannot edit financial structure of an active plan with payments',
            ], 422);
        }

        $data = $request->validated();
        $installments = $data['installments'] ?? $paymentPlan->installments()
            ->orderBy('installment_number')
            ->get(['due_date', 'amount'])
            ->map(fn ($installment) => [
                'due_date' => $installment->due_date->format('Y-m-d'),
                'amount' => $installment->amount,
            ])
            ->all();

        $paymentPlanData = new PaymentPlanData(
            companyId: (int) request()->header('company'),
            originalInvoiceId: $paymentPlan->original_invoice_id,
            customerId: $paymentPlan->customer_id,
            reference: $data['reference'] ?? $paymentPlan->reference,
            status: $paymentPlan->status,
            originalAmount: $paymentPlan->original_amount,
            downPaymentAmount: $data['down_payment_amount'] ?? $paymentPlan->down_payment_amount,
            interestType: $data['interest_type'] ?? $paymentPlan->interest_type,
            interestRate: $data['interest_rate'] ?? $paymentPlan->interest_rate,
            interestAmount: $data['interest_amount'] ?? $paymentPlan->interest_amount,
            financedAmount: $paymentPlan->financed_amount,
            financedTotal: $paymentPlan->financed_total,
            scheduleType: $data['schedule_type'] ?? $paymentPlan->schedule_type,
            invoiceGenerationMode: $data['invoice_generation_mode'] ?? $paymentPlan->invoice_generation_mode,
            installmentCount: $data['installment_count'] ?? $paymentPlan->installment_count,
            frequency: $data['frequency'] ?? $paymentPlan->frequency,
            frequencyIntervalDays: array_key_exists('frequency_interval_days', $data)
                ? (int) $data['frequency_interval_days']
                : $paymentPlan->frequency_interval_days,
            firstDueDate: $data['first_due_date'] ?? $paymentPlan->first_due_date?->format('Y-m-d'),
            lastDueDate: $paymentPlan->last_due_date?->format('Y-m-d'),
            installments: $installments,
        );

        $plan = $this->paymentPlanService->updateDraft($paymentPlan, $paymentPlanData);

        return new PaymentPlanResource(
            $plan->load('installments')
        );
    }

    public function byInvoice(int $invoiceId): AnonymousResourceCollection
    {
        $this->authorize('viewAny', PaymentPlan::class);

        $plans = PaymentPlan::whereCompany()
            ->where(function ($query) use ($invoiceId): void {
                $query->where('original_invoice_id', $invoiceId)
                    ->orWhereHas('installments', fn ($installments) => $installments
                        ->where('invoice_id', $invoiceId));
            })
            ->with('installments')
            ->orderByDesc('created_at')
            ->get();

        return PaymentPlanInvoiceRelationshipResource::collection($plans);
    }

    public function byInvoices(Request $request): JsonResponse
    {
        $this->authorize('viewAny', PaymentPlan::class);

        $data = $request->validate([
            'invoice_ids' => ['required', 'array', 'max:100'],
            'invoice_ids.*' => ['required', 'integer', 'min:1'],
        ]);
        $invoiceIds = array_values(array_unique(array_map('intval', $data['invoice_ids'])));
        $companyId = (int) $request->header('company');

        $plans = PaymentPlan::query()
            ->whereCompany()
            ->where(function ($query) use ($invoiceIds, $companyId): void {
                $query->whereIn('original_invoice_id', $invoiceIds)
                    ->orWhereHas('installments', fn ($installments) => $installments
                        ->where('company_id', $companyId)
                        ->whereIn('invoice_id', $invoiceIds));
            })
            ->with(['installments' => fn ($installments) => $installments
                ->where('company_id', $companyId)
                ->select(['id', 'payment_plan_id', 'invoice_id', 'installment_number'])])
            ->get();

        return response()->json([
            'data' => $plans->map(fn (PaymentPlan $plan): array => [
                'reference' => $plan->reference,
                'original_invoice_id' => (int) $plan->original_invoice_id,
                'installments' => $plan->installments->map(fn ($installment): array => [
                    'invoice_id' => $installment->invoice_id === null ? null : (int) $installment->invoice_id,
                    'installment_number' => (int) $installment->installment_number,
                ])->values()->all(),
            ])->values()->all(),
        ]);
    }

    public function eligibleInvoices(Request $request): AnonymousResourceCollection
    {
        $this->authorize('create', PaymentPlan::class);

        $invoices = $this->eligibility->searchEligibleInvoices(
            (int) $request->header('company'),
            trim((string) $request->query('search', '')),
            min(50, max(1, (int) $request->query('limit', 20))),
        );

        return EligiblePaymentPlanInvoiceResource::collection($invoices);
    }

    public function eligibleInvoice(Request $request, int $invoiceId): EligiblePaymentPlanInvoiceResource
    {
        $this->authorize('create', PaymentPlan::class);

        return new EligiblePaymentPlanInvoiceResource(
            $this->eligibility->getEligibleInvoice((int) $request->header('company'), $invoiceId),
        );
    }

    public function confirm(ConfirmPaymentPlanRequest $request, PaymentPlan $paymentPlan): PaymentPlanResource
    {
        $this->authorize('confirm', $paymentPlan);

        $plan = $this->confirmAction->handle($paymentPlan);

        return new PaymentPlanResource(
            $plan->load('installments')
        );
    }

    public function cancel(PaymentPlan $paymentPlan): JsonResponse
    {
        $this->authorize('cancel', $paymentPlan);

        $this->cancelAction->handle($paymentPlan);

        return response()->json(['message' => 'Payment plan cancelled successfully']);
    }

    public function destroy(PaymentPlan $paymentPlan): JsonResponse
    {
        $this->authorize('delete', $paymentPlan);

        $this->paymentPlanService->delete($paymentPlan);

        return response()->json(['message' => 'Payment plan deleted successfully']);
    }

    public function progress(PaymentPlan $paymentPlan): JsonResponse
    {
        $this->authorize('view', $paymentPlan);

        $financialProgress = $this->paymentPlanService->getBalanceService()->calculateFinancialProgress($paymentPlan);
        $installmentProgress = $this->paymentPlanService->getBalanceService()->calculateInstallmentProgress($paymentPlan);
        $installments = $this->paymentPlanService->getBalanceService()->getInstallmentStatuses($paymentPlan);

        return response()->json([
            'financial' => $financialProgress,
            'schedule' => $installmentProgress,
            'installments' => $installments,
        ]);
    }

    public function reconciliationReport(): JsonResponse
    {
        $this->authorize('viewReconciliationReport', PaymentPlan::class);

        $plans = PaymentPlan::whereCompany()
            ->whereIn('status', [PaymentPlan::STATUS_DRAFT, PaymentPlan::STATUS_ACTIVE])
            ->with('installments')
            ->orderByDesc('updated_at')
            ->get();

        return response()->json([
            'data' => $plans->map(function (PaymentPlan $plan): ?array {
                $sourceInvoice = $this->invoiceReader->getInvoice(
                    (int) $plan->company_id,
                    (int) $plan->original_invoice_id,
                );
                $status = $this->reconciliation->status($plan, $sourceInvoice);

                if (! $status['requires_review']) {
                    return null;
                }

                return [
                    'payment_plan_id' => (int) $plan->id,
                    'reference' => $plan->reference,
                    'status' => $plan->status,
                    'source_invoice_id' => (int) $plan->original_invoice_id,
                    'source_invoice_total' => $sourceInvoice['total'] ?? null,
                    'source_invoice_due_amount' => $sourceInvoice['due_amount'] ?? null,
                    'plan_financed_total' => (int) $plan->financed_total,
                    'reason' => $status['reason'],
                    'recommended_action' => 'reconcile_source_invoice_schedule',
                ];
            })->filter()->values(),
        ]);
    }
}
