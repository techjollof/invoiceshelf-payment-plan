<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RescheduleInstallmentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'installments' => ['required', 'array', 'min:1'],
            'installments.*.id' => ['required', 'integer', 'distinct'],
            'installments.*.due_date' => ['required', 'date'],
        ];
    }
}
