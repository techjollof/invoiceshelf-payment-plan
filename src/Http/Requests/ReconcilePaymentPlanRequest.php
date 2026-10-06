<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\PaymentPlan\Models\PaymentPlan;

class ReconcilePaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('reconcile', $this->route('paymentPlan'));
    }

    public function rules(): array
    {
        return [
            'installments' => ['nullable', 'array', 'min:1'],
            'installments.*.id' => ['required_with:installments', 'integer', 'distinct'],
            'installments.*.amount' => ['required_with:installments', 'integer', 'min:0'],
        ];
    }

    /**
     * @return list<array{id:int, amount:int}>|null
     */
    public function revisedInstallments(): ?array
    {
        $installments = $this->validated('installments');

        return $installments === null ? null : array_map(
            fn (array $installment): array => [
                'id' => (int) $installment['id'],
                'amount' => (int) $installment['amount'],
            ],
            $installments,
        );
    }
}
