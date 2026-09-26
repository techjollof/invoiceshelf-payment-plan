<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Model;

final class PaymentPlanNotificationDelivery extends Model
{
    protected $table = 'payment_plan_notification_deliveries';

    protected $guarded = ['id'];

    protected $casts = [
        'company_id' => 'integer',
        'payment_plan_id' => 'integer',
        'installment_id' => 'integer',
        'attempt_count' => 'integer',
        'last_attempt_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];
}
