<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

final class UpdatePaymentPlanSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('manage module settings') === true;
    }

    public function rules(): array
    {
        return [
            'default_invoice_relationship' => ['required', Rule::in(['child', 'independent'])],
            'default_schedule_mode' => ['required', Rule::in(['automatic', 'manual'])],
            'allowed_frequencies' => ['required', 'array', 'min:1'],
            'allowed_frequencies.*' => ['required', Rule::in(PaymentPlanSettingsService::FREQUENCIES)],
            'default_frequency' => ['required', Rule::in(PaymentPlanSettingsService::FREQUENCIES)],
            'default_first_due_date_rule' => [
                'required',
                Rule::in(['today', 'invoice_due_date', 'days_after_confirmation', 'days_after_invoice_date']),
            ],
            'default_first_due_date_days' => ['required', 'integer', 'min:0', 'max:3650'],
            'default_interest_type' => ['required', Rule::in(['none', 'percentage', 'fixed'])],
            'maximum_interest_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'require_down_payment' => ['required', 'boolean'],
            'minimum_down_payment_type' => ['required', Rule::in(['amount', 'percentage'])],
            'minimum_down_payment_value' => ['required', 'numeric', 'min:0'],
            'maximum_installment_count' => ['required', 'integer', 'min:1', 'max:1000'],
            'payment_plan_reference_format' => ['required', 'string', 'max:50'],
            'installment_invoice_reference_format' => ['required', 'string', 'max:255'],
            'automatically_generate_due_invoices' => ['required', 'boolean'],
            'generate_invoices_before_due_days' => ['required', 'integer', 'min:0', 'max:3650'],
            'default_generated_invoice_status' => ['required', Rule::in(['draft', 'sent'])],
            'generated_invoice_item_name_template' => ['required', 'string', 'max:255'],
            'allow_editing_active_plans' => ['required', 'boolean'],
            'allow_cancelling_active_plans' => ['required', 'boolean'],
            'allowed_parent_invoice_statuses' => ['required', 'array', 'min:1'],
            'allowed_parent_invoice_statuses.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::PARENT_STATUSES),
            ],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            if (! in_array($this->input('default_frequency'), $this->input('allowed_frequencies', []), true)) {
                $validator->errors()->add(
                    'default_frequency',
                    'The default frequency must be one of the allowed frequencies.',
                );
            }

            if (
                $this->input('minimum_down_payment_type') === 'percentage'
                && (float) $this->input('minimum_down_payment_value') > 100
            ) {
                $validator->errors()->add(
                    'minimum_down_payment_value',
                    'A percentage minimum down payment cannot exceed 100%.',
                );
            }

            $this->validateTemplate(
                $validator,
                'payment_plan_reference_format',
                ['{INVOICE_NUMBER}', '{SEQ}', '{DATE}'],
                ['{INVOICE_NUMBER}', '{SEQ}'],
            );
            $this->validateTemplate(
                $validator,
                'installment_invoice_reference_format',
                ['{PLAN_REFERENCE}', '{INSTALLMENT_NUMBER}'],
                ['{PLAN_REFERENCE}', '{INSTALLMENT_NUMBER}'],
            );
            $this->validateTemplate(
                $validator,
                'generated_invoice_item_name_template',
                [
                    '{INSTALLMENT_NUMBER}',
                    '{INSTALLMENT_COUNT}',
                    '{PLAN_REFERENCE}',
                    '{PARENT_INVOICE_NUMBER}',
                ],
                ['{INSTALLMENT_NUMBER}'],
            );
        });
    }

    /**
     * @param  array<int, string>  $allowed
     * @param  array<int, string>  $required
     */
    private function validateTemplate(
        mixed $validator,
        string $field,
        array $allowed,
        array $required,
    ): void {
        $value = (string) $this->input($field, '');
        preg_match_all('/\{[A-Z_]+\}/', $value, $matches);

        foreach (array_unique($matches[0]) as $placeholder) {
            if (! in_array($placeholder, $allowed, true)) {
                $validator->errors()->add($field, "Unsupported placeholder {$placeholder}.");
            }
        }

        foreach ($required as $placeholder) {
            if (! str_contains($value, $placeholder)) {
                $validator->errors()->add($field, "The template must include {$placeholder}.");
            }
        }
    }
}
