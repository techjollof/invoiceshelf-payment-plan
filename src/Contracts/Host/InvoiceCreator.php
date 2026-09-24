<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Temporary module-owned fallback for the missing SDK invoice capability.
 */
interface InvoiceCreator extends \InvoiceShelf\Modules\Contracts\Host\InvoiceCreator
{
    /**
     * @param array{
     *     company_id:int,
     *     customer_id:int,
     *     invoice_date:string,
     *     due_date:string,
     *     amount:int,
     *     currency_id:int,
     *     description:string,
     *     reference:string,
     *     template_name?:string|null,
     *     invoice_generation_mode?:'child'|'independent',
     * } $data
     * @return array{
     *     id:int,
     *     invoice_number:string|null,
     *     reference_number:string|null,
     *     total:int,
     *     due_amount:int
     * }
     */
    public function create(array $data): array;
}
