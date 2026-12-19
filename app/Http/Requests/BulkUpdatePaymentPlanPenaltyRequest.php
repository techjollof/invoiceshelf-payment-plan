<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Models\PaymentPlan;

class BulkUpdatePaymentPlanPenaltyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'payment_plan_ids' => ['required', 'array', 'min:1', 'max:500'],
            'payment_plan_ids.*' => ['required', 'integer', 'distinct'],
            'enabled' => ['required', 'boolean'],
            'reason' => ['required', 'string', 'max:500'],
            'type' => ['sometimes', 'string', Rule::in(['none', 'percentage', 'fixed'])],
            'rate' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'amount' => ['sometimes', 'integer', 'min:0'],
            'max_amount' => ['sometimes', 'integer', 'min:0'],
            'scope' => ['sometimes', 'string', Rule::in(['per_installment', 'remaining_balance'])],
            'basis' => ['sometimes', 'string', Rule::in(['installment_total', 'principal_only'])],
            'grace_period_days' => ['sometimes', 'integer', 'min:0', 'max:3650'],
        ];
    }
}
