<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;

class UpdatePaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $paymentPlan = $this->route('paymentPlan');

        return $this->user()->can('update', $paymentPlan);
    }

    public function rules(): array
    {
        return [
            'reference' => ['sometimes', 'string', 'max:50', 'unique:payment_plans,reference,'.$this->route('paymentPlan')?->id],
            'down_payment_amount' => ['sometimes', 'integer', 'min:0'],
            'interest_type' => ['sometimes', 'string', 'in:none,percentage,fixed'],
            'interest_rate' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'interest_amount' => ['sometimes', 'integer', 'min:0'],
            'schedule_type' => ['sometimes', 'string', 'in:automatic,manual'],
            'invoice_generation_mode' => ['sometimes', 'string', 'in:child,independent'],
            'installment_count' => ['sometimes', 'integer', 'min:0', 'max:1000'],
            'frequency' => ['nullable', 'string', 'in:weekly,biweekly,monthly,quarterly'],
            'first_due_date' => ['nullable', 'date'],
            'installments' => ['nullable', 'array'],
            'installments.*.due_date' => ['required_with:installments', 'date'],
            'installments.*.amount' => ['required_with:installments', 'integer', 'min:1'],
        ];
    }

    public function withValidator($validator): void
    {
        $paymentPlan = $this->route('paymentPlan');

        $validator->after(function ($validator) use ($paymentPlan) {
            $scheduleType = $this->input('schedule_type', $paymentPlan?->schedule_type);
            $invoice = $paymentPlan
                ? app(InvoiceReader::class)->getInvoice(
                    (int) $this->header('company'),
                    (int) $paymentPlan->original_invoice_id
                )
                : null;
            if (! $invoice) {
                $validator->errors()->add('original_invoice_id', 'The selected invoice does not belong to this company.');

                return;
            }

            $originalAmount = (int) ($invoice['total'] ?? $this->input('original_amount', $paymentPlan?->original_amount));
            $downPaymentAmount = (int) $this->input('down_payment_amount', $paymentPlan?->down_payment_amount);
            $interestType = $this->input('interest_type', $paymentPlan?->interest_type);
            $interestRate = (int) $this->input('interest_rate', $paymentPlan?->interest_rate);
            $interestAmount = (int) $this->input('interest_amount', $paymentPlan?->interest_amount);
            $installmentCount = (int) $this->input('installment_count', $paymentPlan?->installment_count);
            $financedAmount = $originalAmount - $downPaymentAmount;
            $financedTotal = $financedAmount;

            if ($downPaymentAmount > $originalAmount) {
                $validator->errors()->add('down_payment_amount', 'Down payment cannot exceed original amount.');
            }

            if ($interestType === PaymentPlan::INTEREST_PERCENTAGE && $interestRate > 0) {
                $financedTotal += (int) round($financedAmount * $interestRate / 10000);
            } elseif ($interestType === PaymentPlan::INTEREST_FIXED) {
                $financedTotal += $interestAmount;
            }

            if ($scheduleType !== PaymentPlan::SCHEDULE_MANUAL) {
                if ($financedTotal > 0 && $installmentCount < 1) {
                    $validator->errors()->add('installment_count', 'At least one installment is required when there is a financed balance.');
                }

                if ($financedTotal > 0 && ! $this->input('frequency', $paymentPlan?->frequency)) {
                    $validator->errors()->add('frequency', 'Frequency is required when there is a financed balance.');
                }

                if ($financedTotal > 0 && ! $this->input('first_due_date', $paymentPlan?->first_due_date)) {
                    $validator->errors()->add('first_due_date', 'First due date is required for automatic schedules.');
                }

                return;
            }

            $installments = $this->input('installments');

            if ($installments === null) {
                $installments = $paymentPlan?->installments()
                    ->orderBy('installment_number')
                    ->get(['due_date', 'amount'])
                    ->map(fn ($installment) => [
                        'due_date' => $installment->due_date->format('Y-m-d'),
                        'amount' => $installment->amount,
                    ])
                    ->all() ?? [];
            }

            if ($financedTotal <= 0) {
                return;
            }

            if (! $this->input('frequency', $paymentPlan?->frequency)) {
                $validator->errors()->add('frequency', 'Frequency is required when there is a financed balance.');
            }

            if ($installmentCount < 1) {
                $validator->errors()->add('installment_count', 'At least one installment is required when there is a financed balance.');
            }

            if (count($installments) !== $installmentCount) {
                $validator->errors()->add('installments', 'Manual schedule row count must match installment count.');
            }

            $manualTotal = array_sum(array_map(fn ($installment) => (int) ($installment['amount'] ?? 0), $installments));

            if ($manualTotal > $financedTotal) {
                $validator->errors()->add('installments', 'Manual schedule total cannot exceed financed total.');
            } elseif ($manualTotal < $financedTotal) {
                $validator->errors()->add('installments', 'Manual schedule total must equal financed total.');
            }
        });
    }
}
