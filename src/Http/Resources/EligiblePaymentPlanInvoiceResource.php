<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EligiblePaymentPlanInvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $invoice */
        $invoice = $this->resource;

        return [
            'id' => (int) $invoice['id'],
            'invoice_number' => $invoice['invoice_number'],
            'reference_number' => $invoice['reference_number'],
            'invoice_date' => $invoice['invoice_date'],
            'due_date' => $invoice['due_date'],
            'total' => (int) $invoice['total'],
            'due_amount' => (int) $invoice['due_amount'],
            'already_paid_amount' => max(0, (int) $invoice['total'] - (int) $invoice['due_amount']),
            'status' => $invoice['status'],
            'paid_status' => $invoice['paid_status'],
            'type' => $invoice['type'],
            'related_invoice_id' => $invoice['related_invoice_id'],
            'customer' => $invoice['customer'],
            'currency' => $invoice['currency'],
        ];
    }
}
