<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConfirmPaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $paymentPlan = $this->route('paymentPlan');

        return $this->user()->can('update', $paymentPlan);
    }

    public function rules(): array
    {
        return [];
    }
}
