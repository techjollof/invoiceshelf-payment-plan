<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\PaymentPlan\Database\Factories\PaymentPlanInstallmentFactory;

class PaymentPlanInstallment extends Model
{
    use HasFactory;

    protected $table = 'payment_plan_installments';

    protected $guarded = ['id'];

    protected $casts = [
        'installment_number' => 'integer',
        'amount' => 'integer',
        'invoice_id' => 'integer',
        'due_date' => 'date',
    ];

    public function paymentPlan(): BelongsTo
    {
        return $this->belongsTo(PaymentPlan::class, 'payment_plan_id');
    }

    public function isInvoiceGenerated(): bool
    {
        return ! is_null($this->invoice_id);
    }

    protected static function newFactory(): PaymentPlanInstallmentFactory
    {
        return PaymentPlanInstallmentFactory::new();
    }
}
