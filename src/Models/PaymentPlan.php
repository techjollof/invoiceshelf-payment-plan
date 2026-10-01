<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\PaymentPlan\Database\Factories\PaymentPlanFactory;

class PaymentPlan extends Model
{
    use HasFactory;

    protected $table = 'payment_plans';

    protected $guarded = ['id'];

    protected $casts = [
        'original_amount' => 'integer',
        'down_payment_amount' => 'integer',
        'interest_rate' => 'integer',
        'interest_amount' => 'integer',
        'financed_amount' => 'integer',
        'financed_total' => 'integer',
        'installment_count' => 'integer',
        'first_due_date' => 'date',
        'last_due_date' => 'date',
        'confirmed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public const STATUS_DRAFT = 'draft';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_CANCELLED = 'cancelled';

    public const INTEREST_NONE = 'none';

    public const INTEREST_PERCENTAGE = 'percentage';

    public const INTEREST_FIXED = 'fixed';

    public const SCHEDULE_AUTOMATIC = 'automatic';

    public const SCHEDULE_MANUAL = 'manual';

    public const INVOICE_GENERATION_CHILD = 'child';

    public const INVOICE_GENERATION_INDEPENDENT = 'independent';

    public function installments(): HasMany
    {
        return $this->hasMany(PaymentPlanInstallment::class, 'payment_plan_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(PaymentPlanActivity::class, 'payment_plan_id');
    }

    public function scopeWhereCompany($query)
    {
        $company = request()->header('company');

        return $query->where($this->qualifyColumn('company_id'), $company);
    }

    public function scopeWhereStatus($query, $status)
    {
        return $query->where($this->qualifyColumn('status'), $status);
    }

    public function isDraft(): bool
    {
        return $this->status === self::STATUS_DRAFT;
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isCompleted(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function isCancelled(): bool
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    public function hasGeneratedInvoices(): bool
    {
        return $this->installments()
            ->whereNotNull('invoice_id')
            ->exists();
    }

    protected static function newFactory(): PaymentPlanFactory
    {
        return PaymentPlanFactory::new();
    }
}
