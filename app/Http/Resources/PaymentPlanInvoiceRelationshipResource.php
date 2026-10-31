<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;

class PaymentPlanInvoiceRelationshipResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var PaymentPlan $plan */
        $plan = $this->resource;
        $installments = $plan->installments;
        $invoices = app(InvoiceReader::class)->getInvoicesByIds(
            (int) $plan->company_id,
            $installments
                ->pluck('invoice_id')
                ->push($plan->original_invoice_id)
                ->filter()
                ->map(fn ($id): int => (int) $id)
                ->unique()
                ->values()
                ->all(),
        );
        $user = $request->user();
        $canView = $user?->can('view', $plan) ?? false;

        return [
            'id' => $plan->id,
            'reference' => $plan->reference,
            'status' => $plan->status,
            'financed_total' => $plan->financed_total,
            'invoice_generation_mode' => $plan->invoice_generation_mode,
            'original_invoice' => [
                'id' => (int) $plan->original_invoice_id,
                'invoice_number' => $invoices[$plan->original_invoice_id]['invoice_number'] ?? null,
            ],
            'actions' => [
                'view' => $canView,
                'edit' => $canView && ($user?->can('update', $plan) ?? false),
            ],
            'installment_progress' => [
                'paid' => $installments
                    ->filter(fn ($installment): bool => $installment->invoice_id !== null
                        && ($invoices[(int) $installment->invoice_id]['paid_status'] ?? null) === 'PAID')
                    ->count(),
                'total' => $installments->count(),
            ],
            'installments' => $installments->map(function ($installment) use ($invoices): array {
                $invoice = $installment->invoice_id === null
                    ? null
                    : ($invoices[(int) $installment->invoice_id] ?? null);

                return [
                    'id' => $installment->id,
                    'invoice_id' => $installment->invoice_id,
                    'invoice_reference' => $invoice['reference_number'] ?? null,
                ];
            })->values(),
        ];
    }
}
