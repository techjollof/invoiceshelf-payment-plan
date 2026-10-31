<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Model;

final class PaymentPlanPenaltyDelivery extends Model
{
    protected $table = 'payment_plan_penalty_deliveries';

    protected $guarded = ['id'];

    protected $casts = [
        'company_id' => 'integer',
        'payment_plan_id' => 'integer',
        'payment_plan_charge_id' => 'integer',
        'invoice_id' => 'integer',
        'attempt_count' => 'integer',
        'last_attempt_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];
}
