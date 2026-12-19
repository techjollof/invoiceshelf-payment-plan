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
        'principal_amount' => 'integer',
        'interest_amount' => 'integer',
        'overdue_penalty_enabled' => 'boolean',
        'due_date' => 'date',
    ];

    public function paymentPlan(): BelongsTo
    {
        return $this->belongsTo(PaymentPlan::class, 'payment_plan_id');
    }

    public function isInvoiceGenerated(): bool
    {
        return $this->invoice_id !== null;
    }

    public function effectivePenaltyEnabled(?PaymentPlan $plan = null): bool
    {
        return $this->overdue_penalty_enabled === null
            ? (bool) ($plan ?? $this->paymentPlan)?->overdue_penalty_enabled
            : (bool) $this->overdue_penalty_enabled;
    }

    protected static function newFactory(): PaymentPlanInstallmentFactory
    {
        return PaymentPlanInstallmentFactory::new();
    }
}
