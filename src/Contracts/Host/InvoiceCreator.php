<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for normal InvoiceShelf invoice creation.
 */
interface InvoiceCreator
{
    /**
     * @param array{
     *     company_id:int,
     *     customer_id:int,
     *     invoice_date:string,
     *     due_date:string,
     *     amount:int,
     *     currency_id:int,
     *     exchange_rate:float,
     *     item_name?:string,
     *     description:string,
     *     reference:string,
     *     template_name?:string|null,
     *     invoice_generation_mode?:'child'|'independent',
     *     parent_invoice_id?:int|null,
     *     status?:'draft'|'sent',
     *     notes?:string|null,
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
