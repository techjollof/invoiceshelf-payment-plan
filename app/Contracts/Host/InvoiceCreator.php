<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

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
     * @return array{id:int, invoice_number:string|null, reference_number:string|null, total:int, due_amount:int}
     */
    public function create(array $data): array;

    /**
     * @param array{
     *     company_id:int,
     *     customer_id:int,
     *     currency_id:int,
     *     exchange_rate:float,
     *     amount:int,
     *     invoice_date:string,
     *     due_date:string,
     *     reference:string,
     *     item_name?:string,
     *     description:string,
     *     related_invoice_id:int,
     *     status?:'draft'|'sent'
     * } $data
     * @return array{id:int, invoice_number:string|null, reference_number:string|null, total:int, due_amount:int}
     */
    public function createCharge(array $data): array;
}
