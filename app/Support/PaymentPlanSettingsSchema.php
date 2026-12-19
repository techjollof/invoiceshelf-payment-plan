<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Support;

use InvoiceShelf\Modules\Settings\FieldType;
use Modules\PaymentPlan\Services\PaymentPlanSettingsService;

final class PaymentPlanSettingsSchema
{
    /**
     * @return array<string, mixed>
     */
    public static function schema(): array
    {
        $defaults = PaymentPlanSettingsService::defaults();

        return [
            'sections' => [
                [
                    'title' => 'Payment Plans',
                    'fields' => [
                        self::switch('enable_payment_plans', 'Enable Payment Plans', $defaults),
                        self::switch('show_payment_plan_panel_on_invoice_detail', 'Show invoice detail panel', $defaults),
                        self::switch('show_create_payment_plan_on_invoice_create', 'Show invoice-create option', $defaults),
                    ],
                ],
                [
                    'title' => 'Schedule defaults',
                    'fields' => [
                        self::select('default_invoice_relationship', 'Invoice relationship', $defaults, [
                            'child' => 'Child invoice of parent',
                            'independent' => 'Independent invoice',
                        ]),
                        self::select('default_schedule_mode', 'Schedule mode', $defaults, self::options(
                            PaymentPlanSettingsService::SCHEDULE_MODES,
                        )),
                        self::switch('auto_distribute_manual_installments', 'Auto-distribute manual installments', $defaults),
                        self::select('default_frequency', 'Default frequency', $defaults, self::frequencyOptions()),
                        self::number(
                            'default_frequency_interval_days',
                            'Default days between installments',
                            $defaults,
                            ['required', 'integer', 'min:1', 'max:3650'],
                        ),
                        self::number('default_installment_count', 'Default installment count', $defaults, ['required', 'integer', 'min:1', 'max:1000']),
                        self::select('default_first_due_date_rule', 'First due date', $defaults, [
                            'today' => 'Today',
                            'invoice_due_date' => 'Original invoice due date',
                            'days_after_confirmation' => 'Days after confirmation',
                            'days_after_invoice_date' => 'Days after invoice date',
                        ]),
                        self::number('default_first_due_date_days', 'First due date offset (days)', $defaults, ['required', 'integer', 'min:0', 'max:3650']),
                        self::select('default_interest_type', 'Interest type', $defaults, [
                            'none' => 'None',
                            'percentage' => 'Percentage',
                            'fixed' => 'Fixed amount',
                        ]),
                        self::select('default_generated_invoice_status', 'Generated invoice status', $defaults, [
                            'draft' => 'Draft',
                            'sent' => 'Sent',
                        ]),
                    ],
                ],
                [
                    'title' => 'Limits and validation',
                    'fields' => [
                        self::multiSelect('allowed_schedule_modes', 'Allowed schedule modes', $defaults, self::options(
                            PaymentPlanSettingsService::SCHEDULE_MODES,
                        )),
                        self::multiSelect('allowed_invoice_relationship_modes', 'Allowed invoice relationships', $defaults, [
                            'child' => 'Child invoice of parent',
                            'independent' => 'Independent invoice',
                        ]),
                        self::multiSelect('allowed_frequencies', 'Allowed frequencies', $defaults, self::frequencyOptions()),
                        self::multiSelect('allowed_interest_types', 'Allowed interest types', $defaults, [
                            'none' => 'None',
                            'percentage' => 'Percentage',
                            'fixed' => 'Fixed amount',
                        ]),
                        self::number('maximum_interest_percentage', 'Maximum interest percentage', $defaults, ['required', 'numeric', 'min:0', 'max:100']),
                        self::switch('require_down_payment', 'Require initial payment', $defaults),
                        self::select('minimum_down_payment_type', 'Minimum initial payment type', $defaults, [
                            'amount' => 'Amount',
                            'percentage' => 'Percentage',
                        ]),
                        self::number('minimum_down_payment_value', 'Minimum initial payment', $defaults, ['required', 'numeric', 'min:0']),
                        self::number('maximum_installment_count', 'Maximum installments', $defaults, ['required', 'integer', 'min:1', 'max:1000']),
                        self::multiSelect('allowed_parent_invoice_statuses', 'Allowed parent invoice statuses', $defaults, [
                            'SENT' => 'Sent',
                            'VIEWED' => 'Viewed',
                            'PARTIALLY_PAID' => 'Partially paid',
                        ]),
                        self::number('overdue_grace_period_days', 'Overdue grace period (days)', $defaults, ['required', 'integer', 'min:0', 'max:3650']),
                        self::switch('enable_overdue_penalties', 'Enable overdue penalties', $defaults),
                        self::select('overdue_penalty_type', 'Overdue penalty type', $defaults, [
                            'percentage' => 'Percentage',
                            'fixed' => 'Fixed amount',
                        ]),
                        self::number('overdue_penalty_percentage', 'Overdue penalty percentage', $defaults, ['required', 'numeric', 'min:0', 'max:100']),
                        self::number('overdue_penalty_amount', 'Overdue penalty amount', $defaults, ['required', 'numeric', 'min:0']),
                        self::number('overdue_penalty_max_amount', 'Maximum penalty amount per charge (0 = no limit)', $defaults, ['required', 'numeric', 'min:0']),
                        self::select('overdue_penalty_scope', 'Apply penalty to', $defaults, [
                            'per_installment' => 'Each overdue installment',
                            'remaining_balance' => 'Remaining plan balance',
                        ]),
                        self::select('overdue_penalty_basis', 'Calculate penalty from', $defaults, [
                            'installment_total' => 'Outstanding amount including interest',
                            'principal_only' => 'Outstanding principal only',
                        ]),
                        self::select('penalty_invoice_status', 'Penalty invoice status', $defaults, [
                            'sent' => 'Send immediately',
                            'draft' => 'Create as draft for review',
                        ]),
                    ],
                ],
                [
                    'title' => 'References and notifications',
                    'fields' => [
                        self::text('payment_plan_reference_format', 'Payment Plan reference format', $defaults, ['required', 'string', 'max:50']),
                        self::text('installment_invoice_reference_format', 'Installment invoice reference format', $defaults, ['required', 'string', 'max:255']),
                        self::textarea('generated_invoice_item_name_template', 'Generated invoice item name', $defaults, ['required', 'string', 'max:255']),
                        self::switch('automatically_generate_due_invoices', 'Automatically generate due invoices', $defaults),
                        self::number('generate_invoices_before_due_days', 'Generate before due date (days)', $defaults, ['required', 'integer', 'min:0', 'max:3650']),
                        self::select('generated_invoice_template_source', 'Generated invoice template source', $defaults, [
                            'parent' => 'Parent invoice',
                            'company_default' => 'Company default',
                        ]),
                        self::switch('automatically_email_generated_invoices', 'Automatically email generated invoices', $defaults),
                        self::switch('penalty_invoice_auto_email', 'Automatically notify for penalty invoices', $defaults),
                        self::switch('penalty_invoice_notify_customer', 'Notify customer about penalty invoices', $defaults),
                        self::switch('penalty_invoice_notify_company_users', 'Notify company users about penalty invoices', $defaults),
                        self::multiSelect('penalty_invoice_notify_channels', 'Penalty invoice notification channels', $defaults, self::channelOptions()),
                        self::switch('penalty_invoice_attach_pdf', 'Attach PDF to penalty invoice email', $defaults),
                        self::select('generated_invoice_attachment', 'Generated invoice attachment', $defaults, [
                            'none' => 'No attachment',
                            'pdf' => 'Attach PDF',
                        ]),
                        self::textarea('generated_invoice_notes_template', 'Generated invoice notes', $defaults, ['nullable', 'string', 'max:1000']),
                        self::switch('notify_before_installment_due', 'Notify before installment due date', $defaults),
                        self::number('notify_before_installment_due_days', 'Days before due date', $defaults, ['required', 'integer', 'min:0', 'max:365']),
                        self::multiSelect('notify_before_installment_due_recipients', 'Due-date notification recipients', $defaults, self::recipientOptions()),
                        self::multiSelect('notify_before_installment_due_channels', 'Due-date notification channels', $defaults, self::channelOptions()),
                        self::switch('notify_when_installment_invoice_generated', 'Notify when an installment invoice is generated', $defaults),
                        self::multiSelect('notify_when_installment_invoice_generated_recipients', 'Invoice-generated notification recipients', $defaults, self::recipientOptions()),
                        self::multiSelect('notify_when_installment_invoice_generated_channels', 'Invoice-generated notification channels', $defaults, self::channelOptions()),
                    ],
                ],
                [
                    'title' => 'Customer portal and lifecycle',
                    'fields' => [
                        self::switch('allow_editing_active_plans', 'Allow editing active plans', $defaults),
                        self::switch('allow_cancelling_active_plans', 'Allow cancelling active plans', $defaults),
                        self::switch('show_payment_plans_in_customer_portal', 'Show Payment Plans in the customer portal', $defaults),
                        self::switch('show_future_installments_in_customer_portal', 'Show future installments in the customer portal', $defaults),
                        self::switch('allow_customer_download_generated_invoices', 'Allow generated-invoice downloads in the customer portal', $defaults),
                        self::switch('show_interest_down_payment_breakdown', 'Show interest and initial-payment breakdown in the customer portal', $defaults),
                    ],
                ],
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @return array<string, mixed>
     */
    private static function switch(string $key, string $label, array $defaults): array
    {
        return self::field($key, FieldType::Switch_, $label, $defaults);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<int, string>  $rules
     * @return array<string, mixed>
     */
    private static function number(string $key, string $label, array $defaults, array $rules): array
    {
        return self::field($key, FieldType::Number, $label, $defaults, $rules);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<string, string>  $options
     * @return array<string, mixed>
     */
    private static function select(string $key, string $label, array $defaults, array $options): array
    {
        return self::field($key, FieldType::Select, $label, $defaults, ['required'], $options);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<string, string>  $options
     * @return array<string, mixed>
     */
    private static function multiSelect(string $key, string $label, array $defaults, array $options): array
    {
        return self::field($key, FieldType::MultiSelect, $label, $defaults, ['required', 'array', 'min:1'], $options);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<int, string>  $rules
     * @return array<string, mixed>
     */
    private static function text(string $key, string $label, array $defaults, array $rules): array
    {
        return self::field($key, FieldType::Text, $label, $defaults, $rules);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<int, string>  $rules
     * @return array<string, mixed>
     */
    private static function textarea(string $key, string $label, array $defaults, array $rules): array
    {
        return self::field($key, FieldType::Textarea, $label, $defaults, $rules);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<int, string>  $rules
     * @param  array<string, string>  $options
     * @return array<string, mixed>
     */
    private static function field(
        string $key,
        FieldType $type,
        string $label,
        array $defaults,
        array $rules = [],
        array $options = [],
    ): array {
        $field = [
            'key' => $key,
            'type' => $type->value,
            'label' => $label,
            'default' => $defaults[$key],
            'rules' => $rules,
        ];

        if ($options !== []) {
            $field['options'] = $options;
        }

        return $field;
    }

    /**
     * @param  list<string>  $values
     * @return array<string, string>
     */
    private static function options(array $values): array
    {
        return array_combine($values, array_map(
            fn (string $value): string => ucfirst(str_replace('-', ' ', $value)),
            $values,
        ));
    }

    /**
     * @return array<string, string>
     */
    private static function frequencyOptions(): array
    {
        return [
            'weekly' => 'Weekly',
            'biweekly' => 'Bi-weekly',
            'monthly' => 'Monthly',
            'quarterly' => 'Quarterly',
            'days' => 'Every N days',
        ];
    }

    /**
     * @return array<string, string>
     */
    private static function recipientOptions(): array
    {
        return [
            'customer' => 'Customer',
            'company_users' => 'Company users',
        ];
    }

    /**
     * @return array<string, string>
     */
    private static function channelOptions(): array
    {
        return [
            'email' => 'Email',
            'in_app' => 'In-app',
        ];
    }
}
