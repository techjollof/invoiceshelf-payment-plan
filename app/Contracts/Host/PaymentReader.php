<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for live host payment allocations.
 */
interface PaymentReader
{
    /**
     * @param  list<int>  $invoiceIds
     * @return array<int, list<array{
     *     allocation_id:int,
     *     invoice_id:int,
     *     payment_id:int,
     *     payment_number:string|null,
     *     amount:int,
     *     payment_date:string|null,
     *     recorded_at:string|null,
     *     creator_id:int|null,
     *     creator_name:string|null
     * }>>
     */
    public function getAllocationsByInvoiceIds(int $companyId, array $invoiceIds): array;
}
