<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\PaymentPlan\Services\PaymentPlanScheduleService;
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
            'enable_payment_plans' => ['required', 'boolean'],
            'default_invoice_relationship' => [
                'required',
                Rule::in(PaymentPlanSettingsService::INVOICE_RELATIONSHIP_MODES),
            ],
            'default_schedule_mode' => ['required', Rule::in(PaymentPlanSettingsService::SCHEDULE_MODES)],
            'auto_distribute_manual_installments' => ['required', 'boolean'],
            'allowed_schedule_modes' => ['required', 'array', 'min:1'],
            'allowed_schedule_modes.*' => ['required', Rule::in(PaymentPlanSettingsService::SCHEDULE_MODES)],
            'allowed_invoice_relationship_modes' => ['required', 'array', 'min:1'],
            'allowed_invoice_relationship_modes.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::INVOICE_RELATIONSHIP_MODES),
            ],
            'allowed_frequencies' => ['required', 'array', 'min:1'],
            'allowed_frequencies.*' => ['required', Rule::in(PaymentPlanSettingsService::FREQUENCIES)],
            'default_frequency' => ['required', Rule::in(PaymentPlanSettingsService::FREQUENCIES)],
            'default_frequency_interval_days' => [
                'required',
                'integer',
                'min:1',
                'max:'.PaymentPlanScheduleService::MAX_FREQUENCY_INTERVAL_DAYS,
            ],
            'default_installment_count' => ['required', 'integer', 'min:1', 'max:1000'],
            'default_first_due_date_rule' => [
                'required',
                Rule::in(['today', 'invoice_due_date', 'days_after_confirmation', 'days_after_invoice_date']),
            ],
            'default_first_due_date_days' => ['required', 'integer', 'min:0', 'max:3650'],
            'allowed_interest_types' => ['required', 'array', 'min:1'],
            'allowed_interest_types.*' => ['required', Rule::in(PaymentPlanSettingsService::INTEREST_TYPES)],
            'default_interest_type' => ['required', Rule::in(PaymentPlanSettingsService::INTEREST_TYPES)],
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
            'allowed_parent_invoice_statuses.*' => ['required', Rule::in(PaymentPlanSettingsService::PARENT_STATUSES)],
            'show_payment_plan_panel_on_invoice_detail' => ['required', 'boolean'],
            'show_create_payment_plan_on_invoice_create' => ['required', 'boolean'],
            'overdue_grace_period_days' => ['required', 'integer', 'min:0', 'max:3650'],
            'enable_overdue_penalties' => ['required', 'boolean'],
            'overdue_penalty_type' => ['required', Rule::in(['percentage', 'fixed'])],
            'overdue_penalty_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'overdue_penalty_amount' => ['required', 'numeric', 'min:0'],
            'overdue_penalty_max_amount' => ['required', 'numeric', 'min:0'],
            'overdue_penalty_scope' => ['required', Rule::in(PaymentPlanSettingsService::OVERDUE_PENALTY_SCOPES)],
            'overdue_penalty_basis' => ['required', Rule::in(PaymentPlanSettingsService::OVERDUE_PENALTY_BASES)],
            'penalty_invoice_status' => ['required', Rule::in(PaymentPlanSettingsService::PENALTY_INVOICE_STATUSES)],
            'penalty_invoice_auto_email' => ['required', 'boolean'],
            'penalty_invoice_notify_customer' => ['required', 'boolean'],
            'penalty_invoice_notify_company_users' => ['required', 'boolean'],
            'penalty_invoice_attach_pdf' => ['required', 'boolean'],
            'notify_before_installment_due' => ['required', 'boolean'],
            'notify_before_installment_due_days' => ['required', 'integer', 'min:0', 'max:365'],
            'notify_before_installment_due_recipients' => ['required', 'array', 'min:1'],
            'notify_before_installment_due_recipients.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::NOTIFICATION_RECIPIENTS),
            ],
            'notify_before_installment_due_channels' => ['required', 'array', 'min:1'],
            'notify_before_installment_due_channels.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::NOTIFICATION_CHANNELS),
            ],
            'notify_when_installment_invoice_generated' => ['required', 'boolean'],
            'notify_when_installment_invoice_generated_recipients' => ['required', 'array', 'min:1'],
            'notify_when_installment_invoice_generated_recipients.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::NOTIFICATION_RECIPIENTS),
            ],
            'notify_when_installment_invoice_generated_channels' => ['required', 'array', 'min:1'],
            'notify_when_installment_invoice_generated_channels.*' => [
                'required',
                Rule::in(PaymentPlanSettingsService::NOTIFICATION_CHANNELS),
            ],
            'penalty_invoice_notify_channels' => ['sometimes', 'array', 'min:1'],
            'penalty_invoice_notify_channels.*' => [
                'sometimes',
                Rule::in(PaymentPlanSettingsService::NOTIFICATION_CHANNELS),
            ],
            'generated_invoice_template_source' => ['required', Rule::in(['parent', 'company_default'])],
            'automatically_email_generated_invoices' => ['required', 'boolean'],
            'generated_invoice_attachment' => ['required', Rule::in(['none', 'pdf'])],
            'generated_invoice_notes_template' => ['nullable', 'string', 'max:1000'],
            'show_payment_plans_in_customer_portal' => ['required', 'boolean'],
            'show_future_installments_in_customer_portal' => ['required', 'boolean'],
            'allow_customer_download_generated_invoices' => ['required', 'boolean'],
            'show_interest_down_payment_breakdown' => ['required', 'boolean'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $this->validateDisabledStateLock($validator);

            if (! in_array($this->input('default_frequency'), $this->input('allowed_frequencies', []), true)) {
                $validator->errors()->add('default_frequency', 'The default frequency must be one of the allowed frequencies.');
            }

            if (
                $this->input('default_frequency') === PaymentPlanScheduleService::FREQUENCY_DAYS
                && (int) $this->input('default_frequency_interval_days') < 1
            ) {
                $validator->errors()->add(
                    'default_frequency_interval_days',
                    'A days frequency requires an interval of at least 1 day.',
                );
            }

            foreach ([
                'default_schedule_mode' => 'allowed_schedule_modes',
                'default_invoice_relationship' => 'allowed_invoice_relationship_modes',
                'default_interest_type' => 'allowed_interest_types',
            ] as $defaultKey => $allowedKey) {
                if (! in_array($this->input($defaultKey), $this->input($allowedKey, []), true)) {
                    $validator->errors()->add(
                        $defaultKey,
                        "The {$defaultKey} must be one of the allowed values.",
                    );
                }
            }

            if ((int) $this->input('default_installment_count') > (int) $this->input('maximum_installment_count')) {
                $validator->errors()->add('default_installment_count', 'The default installment count cannot exceed the maximum installment count.');
            }

            if (
                $this->input('minimum_down_payment_type') === 'percentage'
                && (float) $this->input('minimum_down_payment_value') > 100
            ) {
                $validator->errors()->add('minimum_down_payment_value', 'A percentage minimum initial payment cannot exceed 100%.');
            }

            if (
                $this->boolean('penalty_invoice_auto_email')
                && ! $this->boolean('penalty_invoice_notify_customer')
                && ! $this->boolean('penalty_invoice_notify_company_users')
            ) {
                $validator->errors()->add(
                    'penalty_invoice_notify_customer',
                    'Enable at least one penalty invoice notification recipient.',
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
            $this->validateTemplate(
                $validator,
                'generated_invoice_notes_template',
                [
                    '{INSTALLMENT_NUMBER}',
                    '{INSTALLMENT_COUNT}',
                    '{PLAN_REFERENCE}',
                    '{PARENT_INVOICE_NUMBER}',
                    '{GENERATED_INVOICE_NUMBER}',
                ],
                [],
            );
        });
    }

    private function validateDisabledStateLock(mixed $validator): void
    {
        $settings = app(PaymentPlanSettingsService::class)->allWithGlobalState((int) $this->header('company'));

        if (! (bool) $settings['global_enabled']) {
            $validator->errors()->add('enable_payment_plans', 'Payment Plans are disabled globally.');

            return;
        }

        if ((bool) $settings['enable_payment_plans']) {
            return;
        }

        $checked = [];

        foreach (array_keys($this->rules()) as $key) {
            $key = strtok($key, '.');
            if (
                $key === false
                || $key === 'enable_payment_plans'
                || isset($checked[$key])
                || ! $this->has($key)
            ) {
                continue;
            }

            $checked[$key] = true;

            if (! $this->settingValuesMatch($this->input($key), $settings[$key] ?? null)) {
                $validator->errors()->add(
                    $key,
                    'Enable Payment Plans for this company before changing other settings.',
                );
            }
        }
    }

    private function settingValuesMatch(mixed $incoming, mixed $current): bool
    {
        if (is_bool($current)) {
            return filter_var($incoming, FILTER_VALIDATE_BOOLEAN) === $current;
        }

        if (is_int($current)) {
            return (int) $incoming === $current;
        }

        if (is_float($current)) {
            return abs((float) $incoming - $current) < 0.000001;
        }

        if (is_array($current)) {
            return array_values((array) $incoming) === array_values($current);
        }

        return (string) $incoming === (string) $current;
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
