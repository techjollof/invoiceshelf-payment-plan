<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanScheduleService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class UpdatePaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('paymentPlan'));
    }

    public function rules(): array
    {
        $settings = app(PaymentPlanSettingsService::class)->all((int) $this->header('company'));

        return [
            'reference' => ['sometimes', 'string', 'max:50', 'unique:payment_plans,reference,'.$this->route('paymentPlan')?->id],
            'down_payment_amount' => ['sometimes', 'integer', 'min:0'],
            'interest_type' => ['sometimes', 'string', Rule::in($settings['allowed_interest_types'])],
            'interest_rate' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'interest_amount' => ['sometimes', 'integer', 'min:0'],
            'schedule_type' => ['sometimes', 'string', Rule::in($settings['allowed_schedule_modes'])],
            'invoice_generation_mode' => [
                'sometimes',
                'string',
                Rule::in($settings['allowed_invoice_relationship_modes']),
            ],
            'installment_count' => ['sometimes', 'integer', 'min:1', 'max:'.(int) $settings['maximum_installment_count']],
            'frequency' => ['nullable', 'string', Rule::in($settings['allowed_frequencies'])],
            'frequency_interval_days' => [
                'nullable',
                'integer',
                'min:1',
                'max:'.PaymentPlanScheduleService::MAX_FREQUENCY_INTERVAL_DAYS,
            ],
            'first_due_date' => ['nullable', 'date'],
            'installments' => ['nullable', 'array'],
            'installments.*.due_date' => ['required_with:installments', 'date'],
            'installments.*.amount' => ['required_with:installments', 'integer', 'min:1'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            /** @var PaymentPlan|null $paymentPlan */
            $paymentPlan = $this->route('paymentPlan');
            if ($paymentPlan === null) {
                return;
            }

            $invoice = app(InvoiceReader::class)->getInvoice(
                (int) $this->header('company'),
                (int) $paymentPlan->original_invoice_id,
            );
            if ($invoice === null) {
                $validator->errors()->add('original_invoice_id', 'The selected invoice does not belong to this company.');

                return;
            }

            if (
                (int) $invoice['total'] !== (int) $paymentPlan->original_amount
                || (int) $invoice['due_amount'] !== (int) $paymentPlan->outstanding_amount
                || (
                    $paymentPlan->source_currency_id !== null
                    && (int) $invoice['currency_id'] !== (int) $paymentPlan->source_currency_id
                )
            ) {
                $validator->errors()->add('original_invoice_id', 'Source invoice changed after this plan was drafted and must be reconciled before editing.');

                return;
            }

            $downPaymentAmount = (int) $this->input(
                'down_payment_amount',
                $paymentPlan->down_payment_amount,
            );
            $minimumDownPayment = app(PaymentPlanSettingsService::class)->minimumDownPayment(
                (int) $this->header('company'),
                (int) $paymentPlan->original_amount,
                (int) ($invoice['currency_precision'] ?? 2),
            );
            $totalInitialPayment = (int) $paymentPlan->already_paid_amount + $downPaymentAmount;

            if ($downPaymentAmount > (int) $paymentPlan->outstanding_amount) {
                $validator->errors()->add('down_payment_amount', 'Additional down payment cannot exceed outstanding amount.');
            }

            if ($totalInitialPayment < $minimumDownPayment) {
                $validator->errors()->add('down_payment_amount', 'The source payments and additional down payment are below the company minimum initial payment.');
            }

            $interestType = $this->input('interest_type', $paymentPlan->interest_type);
            $interestRate = (int) $this->input('interest_rate', $paymentPlan->interest_rate);
            $interestAmount = $interestType === PaymentPlan::INTEREST_PERCENTAGE
                ? (int) round((int) $paymentPlan->plan_principal_amount * $interestRate / 10000)
                : ($interestType === PaymentPlan::INTEREST_FIXED
                    ? (int) $this->input('interest_amount', $paymentPlan->interest_amount)
                    : 0);
            $financedTotal = (int) $paymentPlan->plan_principal_amount + $interestAmount;
            $scheduleType = $this->input('schedule_type', $paymentPlan->schedule_type);
            $installmentCount = (int) $this->input('installment_count', $paymentPlan->installment_count);
            $frequency = $this->input('frequency', $paymentPlan->frequency);
            $frequencyIntervalDays = $this->input(
                'frequency_interval_days',
                $paymentPlan->frequency_interval_days,
            );
            $installments = $this->input('installments');

            if ($scheduleType === PaymentPlan::SCHEDULE_MANUAL && $installments !== null) {
                $manualTotal = array_sum(array_map(fn (array $installment): int => (int) ($installment['amount'] ?? 0), $installments));
                if ($manualTotal !== $financedTotal) {
                    $validator->errors()->add('installments', 'Manual schedule total must equal the financed total.');
                }

                if (
                    $downPaymentAmount > 0
                    && (int) ($installments[0]['amount'] ?? 0) !== $downPaymentAmount
                ) {
                    $validator->errors()->add('installments', 'The first manual installment must equal the additional down payment.');
                }
            }

            $settings = app(PaymentPlanSettingsService::class)->all((int) $this->header('company'));
            if (
                $frequency === PaymentPlanScheduleService::FREQUENCY_DAYS
                && (! is_numeric($frequencyIntervalDays)
                    || (int) $frequencyIntervalDays < 1
                    || (int) $frequencyIntervalDays > PaymentPlanScheduleService::MAX_FREQUENCY_INTERVAL_DAYS)
            ) {
                $validator->errors()->add(
                    'frequency_interval_days',
                    'A days frequency requires an interval between 1 and '
                    .PaymentPlanScheduleService::MAX_FREQUENCY_INTERVAL_DAYS.' days.',
                );
            }

            if (
                $interestType === PaymentPlan::INTEREST_PERCENTAGE
                && $interestRate > (int) round((float) $settings['maximum_interest_percentage'] * 100)
            ) {
                $validator->errors()->add('interest_rate', 'Interest rate exceeds the company maximum.');
            }

            if ($scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC
                && $downPaymentAmount > 0) {
                if ($downPaymentAmount < $financedTotal && $installmentCount === 1) {
                    $validator->errors()->add('installment_count', 'A partial additional down payment requires additional installments.');
                }
            }
        });
    }
}
