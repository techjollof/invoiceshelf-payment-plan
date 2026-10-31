<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MergeInstallmentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'installment_ids' => ['required', 'array', 'min:2'],
            'installment_ids.*' => ['required', 'integer', 'distinct'],
            'due_date' => ['nullable', 'date'],
        ];
    }
}
