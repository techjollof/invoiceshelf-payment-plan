<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SplitInstallmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'installments' => ['required', 'array', 'min:2'],
            'installments.*.due_date' => ['required', 'date'],
            'installments.*.amount' => ['required', 'integer', 'min:1'],
        ];
    }
}
