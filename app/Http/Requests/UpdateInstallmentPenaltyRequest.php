<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInstallmentPenaltyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('paymentPlan'));
    }

    public function rules(): array
    {
        return [
            'enabled' => ['nullable', 'boolean'],
            'reason' => ['required', 'string', 'max:500'],
        ];
    }
}
