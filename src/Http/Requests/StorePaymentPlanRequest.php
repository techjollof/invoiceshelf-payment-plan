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
            'down_payment_amount' => ['required', 'integer', 'min:0'],
            'interest_type' => ['sometimes', 'string', Rule::in($settings['allowed_interest_types'])],
            'interest_rate' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'interest_amount' => ['sometimes', 'integer', 'min:0'],
            'schedule_type' => ['sometimes', 'string', Rule::in($settings['allowed_schedule_modes'])],
            'invoice_generation_mode' => ['sometimes', 'string', Rule::in([
                PaymentPlan::INVOICE_GENERATION_CHILD,
                PaymentPlan::INVOICE_GENERATION_INDEPENDENT,
            ])],
            'installment_count' => ['sometimes', 'integer', 'min:1', 'max:'.(int) $settings['maximum_installment_count']],
            'frequency' => ['nullable', 'string', Rule::in($settings['allowed_frequencies'])],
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

            if ($alreadyPaidAmount > 0 && $alreadyPaidAmount < $minimumPayment) {
                $validator->errors()->add('down_payment_amount', 'Existing source invoice payments are below the company minimum initial payment.');
            }

            if ($alreadyPaidAmount === 0 && $initialPayment > $outstandingAmount) {
                $validator->errors()->add('down_payment_amount', 'Initial payment cannot exceed outstanding amount.');
            }

            if ($alreadyPaidAmount === 0 && $settings['require_down_payment'] && $initialPayment <= 0) {
                $validator->errors()->add('down_payment_amount', 'An initial payment is required for this company.');
            }

            if ($alreadyPaidAmount === 0 && $initialPayment < $minimumPayment) {
                $validator->errors()->add('down_payment_amount', 'Initial payment is below the company minimum.');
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

            if (! $this->input('frequency', $settings['default_frequency'])) {
                $validator->errors()->add('frequency', 'Frequency is required when there is an outstanding balance.');
            }

            if ($scheduleType === PaymentPlan::SCHEDULE_AUTOMATIC) {
                if (! $this->input('first_due_date', app(PaymentPlanSettingsService::class)->firstDueDate($companyId, $invoice))) {
                    $validator->errors()->add('first_due_date', 'First due date is required for automatic schedules.');
                }

                if ($alreadyPaidAmount === 0 && $initialPayment > 0) {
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

                if ($alreadyPaidAmount === 0 && $initialPayment > 0
                    && (int) ($installments[0]['amount'] ?? 0) !== $initialPayment) {
                    $validator->errors()->add('installments', 'The first manual installment must equal the initial payment due.');
                }
            }
        });
    }
}
