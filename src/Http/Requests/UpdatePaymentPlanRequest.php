<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class UpdatePaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $paymentPlan = $this->route('paymentPlan');

        return $this->user()->can('update', $paymentPlan);
    }

    public function rules(): array
    {
        $settings = app(PaymentPlanSettingsService::class)
            ->all((int) $this->header('company'));

        return [
            'reference' => ['sometimes', 'string', 'max:50', 'unique:payment_plans,reference,'.$this->route('paymentPlan')?->id],
            'down_payment_amount' => ['sometimes', 'integer', 'min:0'],
            'interest_type' => ['sometimes', 'string', Rule::in(
                $settings['allowed_interest_types'],
            )],
            'interest_rate' => [
                'sometimes',
                'integer',
                'min:0',
                'max:'.(int) round((float) $settings['maximum_interest_percentage'] * 100),
            ],
            'interest_amount' => ['sometimes', 'integer', 'min:0'],
            'schedule_type' => ['sometimes', 'string', Rule::in(
                $settings['allowed_schedule_modes'],
            )],
            'invoice_generation_mode' => ['sometimes', 'string', Rule::in(
                $settings['allowed_invoice_relationship_modes'],
            )],
            'installment_count' => [
                'sometimes',
                'integer',
                'min:1',
                'max:'.(int) $settings['maximum_installment_count'],
            ],
            'frequency' => ['nullable', 'string', Rule::in(
                $settings['allowed_frequencies'],
            )],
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
            $companyId = (int) $this->header('company');
            $settings = app(PaymentPlanSettingsService::class)->all($companyId);
            $minimumDownPayment = app(PaymentPlanSettingsService::class)
                ->minimumDownPayment(
                    $companyId,
                    $originalAmount,
                    (int) ($invoice['currency_precision'] ?? 2),
                );
            $financedAmount = $originalAmount - $downPaymentAmount;
            $financedTotal = $financedAmount;

            if ($downPaymentAmount > $originalAmount) {
                $validator->errors()->add('down_payment_amount', 'Down payment cannot exceed original amount.');
            }

            $downPaymentChanged = $this->has('down_payment_amount')
                && $downPaymentAmount !== (int) $paymentPlan?->down_payment_amount;

            if ($downPaymentChanged && $settings['require_down_payment'] && $downPaymentAmount <= 0) {
                $validator->errors()->add('down_payment_amount', 'A down payment is required for this company.');
            }

            if ($downPaymentChanged && $downPaymentAmount < $minimumDownPayment) {
                $validator->errors()->add('down_payment_amount', 'Down payment is below the company minimum.');
            }

            if (
                ($this->has('interest_type') || $this->has('interest_rate'))
                && (
                    $interestType !== $paymentPlan?->interest_type
                    || $interestRate !== (int) $paymentPlan?->interest_rate
                )
                && $interestType === PaymentPlan::INTEREST_PERCENTAGE
                && $interestRate > (int) round((float) $settings['maximum_interest_percentage'] * 100)
            ) {
                $validator->errors()->add('interest_rate', 'Interest rate exceeds the company maximum.');
            }

            if (
                $this->has('installment_count')
                && $installmentCount !== (int) $paymentPlan?->installment_count
                && $installmentCount > (int) $settings['maximum_installment_count']
            ) {
                $validator->errors()->add('installment_count', 'Installment count exceeds the company maximum.');
            }

            $frequency = $this->input('frequency', $paymentPlan?->frequency);
            if (
                $this->has('schedule_type')
                && ! in_array($scheduleType, $settings['allowed_schedule_modes'], true)
            ) {
                $validator->errors()->add('schedule_type', 'The selected schedule mode is not allowed for this company.');
            }

            if (
                $this->has('invoice_generation_mode')
                && ! in_array(
                    $this->input('invoice_generation_mode'),
                    $settings['allowed_invoice_relationship_modes'],
                    true,
                )
            ) {
                $validator->errors()->add(
                    'invoice_generation_mode',
                    'The selected invoice relationship is not allowed for this company.',
                );
            }

            if (
                $this->has('interest_type')
                && ! in_array($interestType, $settings['allowed_interest_types'], true)
            ) {
                $validator->errors()->add('interest_type', 'The selected interest type is not allowed for this company.');
            }
            if (
                $this->has('frequency')
                && $frequency !== $paymentPlan?->frequency
                && $frequency !== null
                && ! in_array($frequency, $settings['allowed_frequencies'], true)
            ) {
                $validator->errors()->add('frequency', 'The selected frequency is not allowed for this company.');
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
