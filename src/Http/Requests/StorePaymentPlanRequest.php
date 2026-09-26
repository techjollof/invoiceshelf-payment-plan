<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Contracts\Host\InvoiceReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanEligibilityService;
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
            'original_amount' => ['sometimes', 'integer', 'min:1'],
            'down_payment_amount' => ['required', 'integer', 'min:0'],
            'interest_type' => ['sometimes', 'string', Rule::in($settings['allowed_interest_types'])],
            'interest_rate' => [
                'sometimes',
                'integer',
                'min:0',
                'max:'.(int) round((float) $settings['maximum_interest_percentage'] * 100),
            ],
            'interest_amount' => ['nullable', 'integer', 'min:0'],
            'schedule_type' => ['sometimes', 'string', Rule::in($settings['allowed_schedule_modes'])],
            'invoice_generation_mode' => [
                'sometimes',
                'string',
                Rule::in($settings['allowed_invoice_relationship_modes']),
            ],
            'installment_count' => [
                'sometimes',
                'integer',
                'min:1',
                'max:'.(int) $settings['maximum_installment_count'],
            ],
            'frequency' => ['nullable', 'string', 'in:'.implode(',', $settings['allowed_frequencies'])],
            'first_due_date' => ['nullable', 'date'],
            'installments' => ['nullable', 'array'],
            'installments.*.due_date' => ['required_with:installments', 'date'],
            'installments.*.amount' => ['required_with:installments', 'integer', 'min:1'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $companyId = (int) $this->header('company');
            $settings = app(PaymentPlanSettingsService::class)->all($companyId);
            $invoiceId = (int) $this->input('original_invoice_id');
            $invoice = app(InvoiceReader::class)->getInvoice($companyId, $invoiceId);

            if (! $invoice) {
                $validator->errors()->add('original_invoice_id', 'The selected invoice does not belong to this company.');

                return;
            }

            $eligibilityError = app(PaymentPlanEligibilityService::class)
                ->ineligibilityReason($companyId, $invoiceId, $invoice);

            if ($eligibilityError !== null) {
                $validator->errors()->add(
                    'original_invoice_id',
                    $eligibilityError
                );
            }

            $originalAmount = (int) ($invoice['total'] ?? $this->input('original_amount'));
            $downPaymentAmount = $this->input('down_payment_amount');
            $interestType = $this->input('interest_type', $settings['default_interest_type']);
            $interestRate = $this->input('interest_rate');
            $interestAmount = $this->input('interest_amount') ?? 0;
            $scheduleType = $this->input('schedule_type', $settings['default_schedule_mode']);
            $installmentCount = (int) $this->input(
                'installment_count',
                $settings['default_installment_count'],
            );
            $minimumDownPayment = app(PaymentPlanSettingsService::class)
                ->minimumDownPayment(
                    $companyId,
                    $originalAmount,
                    (int) ($invoice['currency_precision'] ?? 2),
                );

            if ($downPaymentAmount > $originalAmount) {
                $validator->errors()->add('down_payment_amount', 'Down payment cannot exceed original amount.');
            }

            if ($settings['require_down_payment'] && $downPaymentAmount <= 0) {
                $validator->errors()->add('down_payment_amount', 'A down payment is required for this company.');
            }

            if ($downPaymentAmount < $minimumDownPayment) {
                $validator->errors()->add('down_payment_amount', 'Down payment is below the company minimum.');
            }

            $financedAmount = $originalAmount - $downPaymentAmount;
            $financedTotal = $financedAmount;

            if ($interestType === 'percentage' && $interestRate > 0) {
                $financedTotal += (int) round($financedAmount * $interestRate / 10000);
            } elseif ($interestType === 'fixed') {
                $financedTotal += $interestAmount;
            }

            if ($financedTotal <= 0) {
                return;
            }

            if ($installmentCount < 1) {
                $validator->errors()->add('installment_count', 'At least one installment is required when there is a financed balance.');
            }

            if (! $this->input('frequency', $settings['default_frequency'])) {
                $validator->errors()->add('frequency', 'Frequency is required when there is a financed balance.');
            }

            if ($scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC) {
                if (! $this->input('first_due_date', app(PaymentPlanSettingsService::class)->firstDueDate($companyId, $invoice))) {
                    $validator->errors()->add('first_due_date', 'First due date is required for automatic schedules.');
                }
            }

            if ($scheduleType === PaymentPlan::SCHEDULE_MANUAL) {
                $installments = $this->input('installments', []);

                if (count($installments) !== (int) $installmentCount) {
                    $validator->errors()->add('installments', 'Manual schedule row count must match installment count.');
                }

                $manualTotal = array_sum(array_map(fn ($installment) => (int) ($installment['amount'] ?? 0), $installments));

                if ($manualTotal > $financedTotal) {
                    $validator->errors()->add('installments', 'Manual schedule total cannot exceed financed total.');
                } elseif ($manualTotal < $financedTotal) {
                    $validator->errors()->add('installments', 'Manual schedule total must equal financed total.');
                }
            }

            if (! in_array($scheduleType, $settings['allowed_schedule_modes'], true)) {
                $validator->errors()->add('schedule_type', 'The selected schedule mode is not allowed for this company.');
            }

            if (
                ! in_array(
                    $this->input('invoice_generation_mode', $settings['default_invoice_relationship']),
                    $settings['allowed_invoice_relationship_modes'],
                    true,
                )
            ) {
                $validator->errors()->add(
                    'invoice_generation_mode',
                    'The selected invoice relationship is not allowed for this company.',
                );
            }

            if (! in_array($interestType, $settings['allowed_interest_types'], true)) {
                $validator->errors()->add('interest_type', 'The selected interest type is not allowed for this company.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'original_invoice_id.exists' => 'The selected invoice does not exist.',
            'reference.unique' => 'A payment plan with this reference already exists.',
            'down_payment_amount.min' => 'Down payment cannot be negative.',
            'interest_rate.max' => 'Interest rate cannot exceed 100%.',
        ];
    }
}
