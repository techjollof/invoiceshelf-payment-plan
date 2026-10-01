<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentPlanActivity extends Model
{
    protected $table = 'payment_plan_activities';

    protected $guarded = ['id'];

    protected $casts = [
        'meta' => 'array',
    ];
}
