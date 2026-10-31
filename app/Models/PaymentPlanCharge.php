<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentPlanCharge extends Model
{
    public const TYPE_OVERDUE_PENALTY = 'overdue_penalty';

    protected $table = 'payment_plan_charges';

    protected $guarded = ['id'];

    protected $casts = [
        'invoice_id' => 'integer',
        'payment_plan_installment_id' => 'integer',
        'amount' => 'integer',
        'basis_amount' => 'integer',
        'rate' => 'integer',
        'assessed_on' => 'date',
        'released_at' => 'datetime',
        'waived_at' => 'datetime',
        'waived_by' => 'integer',
    ];

    public function paymentPlan(): BelongsTo
    {
        return $this->belongsTo(PaymentPlan::class, 'payment_plan_id');
    }

    public function installment(): BelongsTo
    {
        return $this->belongsTo(PaymentPlanInstallment::class, 'payment_plan_installment_id');
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(PaymentPlanPenaltyDelivery::class, 'payment_plan_charge_id');
    }
}
