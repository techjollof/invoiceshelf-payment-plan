<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Models\PaymentPlan;

class UpdatePaymentPlanPenaltyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('paymentPlan'));
    }

    public function rules(): array
    {
        return [
            'enabled' => ['required', 'boolean'],
            'reason' => ['required', 'string', 'max:500'],
            'type' => ['sometimes', 'string', Rule::in([
                PaymentPlan::OVERDUE_PENALTY_NONE,
                PaymentPlan::OVERDUE_PENALTY_PERCENTAGE,
                PaymentPlan::OVERDUE_PENALTY_FIXED,
            ])],
            'rate' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'amount' => ['sometimes', 'integer', 'min:0'],
            'max_amount' => ['sometimes', 'integer', 'min:0'],
            'scope' => ['sometimes', 'string', Rule::in([
                PaymentPlan::OVERDUE_PENALTY_PER_INSTALLMENT,
                PaymentPlan::OVERDUE_PENALTY_REMAINING_BALANCE,
            ])],
            'basis' => ['sometimes', 'string', Rule::in([
                PaymentPlan::OVERDUE_PENALTY_BASIS_INSTALLMENT_TOTAL,
                PaymentPlan::OVERDUE_PENALTY_BASIS_PRINCIPAL_ONLY,
            ])],
            'grace_period_days' => ['sometimes', 'integer', 'min:0', 'max:3650'],
        ];
    }
}
