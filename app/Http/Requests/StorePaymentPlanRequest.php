<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanEligibilityService;
use Modules\PaymentPlan\Services\PaymentPlanScheduleService;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

class StorePaymentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', PaymentPlan::class);
    }

    public function rules(): array
    {
        $settings = app(PaymentPlanSettingsService::class)->all((int) $this->header('company'));

        return [
            'original_invoice_id' => ['required', 'integer', 'exists:invoices,id'],
            'reference' => ['nullable', 'string', 'max:50', 'unique:payment_plans,reference'],
            'down_payment_amount' => ['required', 'integer', 'min:0'],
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
            $companyId = (int) $this->header('company');
            $settings = app(PaymentPlanSettingsService::class)->all($companyId);
            $invoice = app(InvoiceReader::class)->getInvoice($companyId, (int) $this->input('original_invoice_id'));

            if ($invoice === null) {
                $validator->errors()->add('original_invoice_id', 'The selected invoice does not belong to this company.');

                return;
            }

            $eligibilityError = app(PaymentPlanEligibilityService::class)
                ->ineligibilityReason($companyId, (int) $this->input('original_invoice_id'), $invoice);

            if ($eligibilityError !== null) {
                $validator->errors()->add('original_invoice_id', $eligibilityError);
            }

            $originalAmount = (int) $invoice['total'];
            $outstandingAmount = (int) $invoice['due_amount'];
            $alreadyPaidAmount = max(0, $originalAmount - $outstandingAmount);
            $initialPayment = (int) $this->input('down_payment_amount');
            $scheduleType = $this->input('schedule_type', $settings['default_schedule_mode']);
            $installmentCount = (int) $this->input('installment_count', $settings['default_installment_count']);
            $frequency = $this->input('frequency', $settings['default_frequency']);
            $frequencyIntervalDays = $this->input('frequency_interval_days');
            $interestType = $this->input('interest_type', $settings['default_interest_type']);
            $interestRate = (int) $this->input('interest_rate', 0);
            $interestAmount = $interestType === PaymentPlan::INTEREST_PERCENTAGE
                ? (int) round($outstandingAmount * $interestRate / 10000)
                : ($interestType === PaymentPlan::INTEREST_FIXED ? (int) $this->input('interest_amount', 0) : 0);
            $financedTotal = $outstandingAmount + $interestAmount;
            $minimumPayment = app(PaymentPlanSettingsService::class)->minimumDownPayment(
                $companyId,
                $originalAmount,
                (int) ($invoice['currency_precision'] ?? 2),
            );

            $totalInitialPayment = $alreadyPaidAmount + $initialPayment;

            if ($totalInitialPayment < $minimumPayment) {
                $validator->errors()->add('down_payment_amount', 'The source payments and additional down payment are below the company minimum initial payment.');
            }

            if ($initialPayment > $outstandingAmount) {
                $validator->errors()->add('down_payment_amount', 'Additional down payment cannot exceed outstanding amount.');
            }

            if ($settings['require_down_payment'] && $totalInitialPayment <= 0) {
                $validator->errors()->add('down_payment_amount', 'A down payment is required for this company.');
            }

            if (
                $interestType === PaymentPlan::INTEREST_PERCENTAGE
                && $interestRate > (int) round((float) $settings['maximum_interest_percentage'] * 100)
            ) {
                $validator->errors()->add('interest_rate', 'Interest rate exceeds the company maximum.');
            }

            if ($outstandingAmount <= 0) {
                return;
            }

            if ($installmentCount < 1) {
                $validator->errors()->add('installment_count', 'At least one installment is required when there is an outstanding balance.');
            }

            if (! $frequency) {
                $validator->errors()->add('frequency', 'Frequency is required when there is an outstanding balance.');
            }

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

            if ($scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC) {
                if (! $this->input('first_due_date', app(PaymentPlanSettingsService::class)->firstDueDate($companyId, $invoice))) {
                    $validator->errors()->add('first_due_date', 'First due date is required for automatic schedules.');
                }

                if ($initialPayment > 0) {
                    if ($initialPayment === $financedTotal && $installmentCount !== 1) {
                        $validator->errors()->add('installment_count', 'A full initial payment requires one installment.');
                    }
                    if ($initialPayment < $financedTotal && $installmentCount === 1) {
                        $validator->errors()->add('installment_count', 'A partial initial payment requires additional installments.');
                    }
                }
            }

            if ($scheduleType === PaymentPlan::SCHEDULE_MANUAL) {
                $installments = $this->input('installments', []);

                if (count($installments) !== $installmentCount) {
                    $validator->errors()->add('installments', 'Manual schedule row count must match installment count.');
                }

                $manualTotal = array_sum(array_map(fn (array $installment): int => (int) ($installment['amount'] ?? 0), $installments));

                if ($manualTotal !== $outstandingAmount + $interestAmount) {
                    $validator->errors()->add('installments', 'Manual schedule total must equal the financed total.');
                }

                if ($initialPayment > 0
                    && (int) ($installments[0]['amount'] ?? 0) !== $initialPayment) {
                    $validator->errors()->add('installments', 'The first manual installment must equal the additional down payment.');
                }
            }
        });
    }
}
