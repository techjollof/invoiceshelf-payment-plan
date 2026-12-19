<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Carbon\CarbonImmutable;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;
use Modules\PaymentPlan\Contracts\Host\BulkSettingsReader;

final class PaymentPlanSettingsService
{
    public const PREFIX = 'module.payment-plan.';

    public const FREQUENCIES = ['weekly', 'biweekly', 'monthly', 'quarterly', 'days'];

    public const PARENT_STATUSES = ['SENT', 'VIEWED', 'PARTIALLY_PAID'];

    public const SCHEDULE_MODES = ['automatic', 'manual'];

    public const INVOICE_RELATIONSHIP_MODES = ['child', 'independent'];

    public const INTEREST_TYPES = ['none', 'percentage', 'fixed'];

    public const OVERDUE_PENALTY_TYPES = ['none', 'percentage', 'fixed'];

    public const OVERDUE_PENALTY_SCOPES = ['per_installment', 'remaining_balance'];

    public const OVERDUE_PENALTY_BASES = ['installment_total', 'principal_only'];

    public const PENALTY_INVOICE_STATUSES = ['sent', 'draft'];

    public const NOTIFICATION_RECIPIENTS = ['customer', 'company_users'];

    public const NOTIFICATION_CHANNELS = ['email', 'in_app'];

    /**
     * @var array<string, mixed>
     */
    private const DEFAULTS = [
        'enable_payment_plans' => true,
        'default_invoice_relationship' => 'child',
        'default_schedule_mode' => 'automatic',
        'auto_distribute_manual_installments' => true,
        'allowed_schedule_modes' => self::SCHEDULE_MODES,
        'allowed_invoice_relationship_modes' => self::INVOICE_RELATIONSHIP_MODES,
        'allowed_frequencies' => self::FREQUENCIES,
        'default_frequency' => 'monthly',
        'default_frequency_interval_days' => 30,
        'default_installment_count' => 12,
        'default_first_due_date_rule' => 'invoice_due_date',
        'default_first_due_date_days' => 0,
        'allowed_interest_types' => self::INTEREST_TYPES,
        'default_interest_type' => 'none',
        'maximum_interest_percentage' => 100.0,
        'require_down_payment' => false,
        'minimum_down_payment_type' => 'amount',
        'minimum_down_payment_value' => 0.0,
        'maximum_installment_count' => 36,
        'payment_plan_reference_format' => 'PP-{INVOICE_NUMBER}-{SEQ}',
        'installment_invoice_reference_format' => '{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}',
        'automatically_generate_due_invoices' => true,
        'generate_invoices_before_due_days' => 0,
        'default_generated_invoice_status' => 'sent',
        'generated_invoice_item_name_template' => 'Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}',
        'allow_editing_active_plans' => true,
        'allow_cancelling_active_plans' => true,
        'allowed_parent_invoice_statuses' => self::PARENT_STATUSES,
        'show_payment_plan_panel_on_invoice_detail' => true,
        'show_create_payment_plan_on_invoice_create' => true,
        'overdue_grace_period_days' => 0,
        'enable_overdue_penalties' => false,
        'overdue_penalty_type' => 'percentage',
        'overdue_penalty_percentage' => 0.0,
        'overdue_penalty_amount' => 0.0,
        'overdue_penalty_max_amount' => 0.0,
        'overdue_penalty_scope' => 'per_installment',
        'overdue_penalty_basis' => 'installment_total',
        'penalty_invoice_status' => 'sent',
        'penalty_invoice_auto_email' => false,
        'penalty_invoice_notify_customer' => true,
        'penalty_invoice_notify_company_users' => false,
        'penalty_invoice_notify_channels' => ['email'],
        'penalty_invoice_attach_pdf' => true,
        'notify_before_installment_due' => false,
        'notify_before_installment_due_days' => 3,
        'notify_before_installment_due_recipients' => ['customer'],
        'notify_before_installment_due_channels' => ['email'],
        'notify_when_installment_invoice_generated' => false,
        'notify_when_installment_invoice_generated_recipients' => ['customer'],
        'notify_when_installment_invoice_generated_channels' => ['email'],
        'generated_invoice_template_source' => 'parent',
        'automatically_email_generated_invoices' => false,
        'generated_invoice_attachment' => 'none',
        'generated_invoice_notes_template' => '',
        'show_payment_plans_in_customer_portal' => false,
        'show_future_installments_in_customer_portal' => true,
        'allow_customer_download_generated_invoices' => true,
        'show_interest_down_payment_breakdown' => true,
    ];

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return self::DEFAULTS;
    }

    public function __construct(
        private readonly SettingsStore $settings,
        private readonly BulkSettingsReader $bulkSettings,
        private readonly ?PaymentPlanGlobalSettingsService $globalSettings = null,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function all(int $companyId): array
    {
        $storedSettings = $this->bulkSettings->allCompany($companyId);
        $values = [];

        foreach (self::DEFAULTS as $key => $default) {
            $values[$key] = $this->cast(
                $default,
                $storedSettings[self::PREFIX.$key] ?? $default,
            );
        }

        $values['allowed_frequencies'] = $this->allowed(
            $values['allowed_frequencies'],
            self::FREQUENCIES,
        );
        $values['allowed_schedule_modes'] = $this->allowed(
            $values['allowed_schedule_modes'],
            self::SCHEDULE_MODES,
        );
        $values['allowed_invoice_relationship_modes'] = $this->allowed(
            $values['allowed_invoice_relationship_modes'],
            self::INVOICE_RELATIONSHIP_MODES,
        );
        $values['allowed_parent_invoice_statuses'] = $this->allowed(
            $values['allowed_parent_invoice_statuses'],
            self::PARENT_STATUSES,
        );
        $values['allowed_interest_types'] = $this->allowed(
            $values['allowed_interest_types'],
            self::INTEREST_TYPES,
        );
        $values['notify_before_installment_due_recipients'] = $this->allowed(
            $values['notify_before_installment_due_recipients'],
            self::NOTIFICATION_RECIPIENTS,
        );
        $values['notify_before_installment_due_channels'] = $this->allowed(
            $values['notify_before_installment_due_channels'],
            self::NOTIFICATION_CHANNELS,
        );
        $values['notify_when_installment_invoice_generated_recipients'] = $this->allowed(
            $values['notify_when_installment_invoice_generated_recipients'],
            self::NOTIFICATION_RECIPIENTS,
        );
        $values['notify_when_installment_invoice_generated_channels'] = $this->allowed(
            $values['notify_when_installment_invoice_generated_channels'],
            self::NOTIFICATION_CHANNELS,
        );
        $values['penalty_invoice_notify_channels'] = $this->allowed(
            $values['penalty_invoice_notify_channels'],
            self::NOTIFICATION_CHANNELS,
        );

        if (! in_array($values['default_frequency'], $values['allowed_frequencies'], true)) {
            $values['default_frequency'] = $values['allowed_frequencies'][0];
        }

        $values['default_frequency_interval_days'] = min(
            max(1, (int) $values['default_frequency_interval_days']),
            3650,
        );

        if (! in_array($values['default_schedule_mode'], $values['allowed_schedule_modes'], true)) {
            $values['default_schedule_mode'] = $values['allowed_schedule_modes'][0];
        }

        if (! in_array($values['default_invoice_relationship'], $values['allowed_invoice_relationship_modes'], true)) {
            $values['default_invoice_relationship'] = $values['allowed_invoice_relationship_modes'][0];
        }

        if (! in_array($values['default_interest_type'], $values['allowed_interest_types'], true)) {
            $values['default_interest_type'] = $values['allowed_interest_types'][0];
        }

        if (! in_array($values['overdue_penalty_type'], self::OVERDUE_PENALTY_TYPES, true)) {
            $values['overdue_penalty_type'] = 'percentage';
        }

        if (! in_array($values['overdue_penalty_scope'], self::OVERDUE_PENALTY_SCOPES, true)) {
            $values['overdue_penalty_scope'] = 'per_installment';
        }

        if (! in_array($values['overdue_penalty_basis'], self::OVERDUE_PENALTY_BASES, true)) {
            $values['overdue_penalty_basis'] = 'installment_total';
        }

        if (! in_array($values['penalty_invoice_status'], self::PENALTY_INVOICE_STATUSES, true)) {
            $values['penalty_invoice_status'] = 'sent';
        }

        $values['default_installment_count'] = min(
            max(1, $values['default_installment_count']),
            max(1, $values['maximum_installment_count']),
        );

        return $values;
    }

    /**
     * @return array<string, mixed>
     */
    public function allWithGlobalState(int $companyId): array
    {
        return [
            ...$this->all($companyId),
            'global_enabled' => $this->globalSettings()->enabled(),
        ];
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    public function update(int $companyId, array $values): array
    {
        $effective = array_replace($this->all($companyId), $values);

        if (
            array_key_exists('penalty_invoice_status', $values)
            && ! in_array($values['penalty_invoice_status'], self::PENALTY_INVOICE_STATUSES, true)
        ) {
            throw new \InvalidArgumentException('The penalty invoice status is invalid.');
        }

        if (
            $effective['penalty_invoice_auto_email']
            && ! $effective['penalty_invoice_notify_customer']
            && ! $effective['penalty_invoice_notify_company_users']
        ) {
            throw new \InvalidArgumentException(
                'At least one penalty invoice notification recipient is required when automatic email is enabled.',
            );
        }

        foreach (self::DEFAULTS as $key => $default) {
            if (! array_key_exists($key, $values)) {
                continue;
            }

            $this->settings->putCompany(
                $companyId,
                self::PREFIX.$key,
                $this->normalize($default, $values[$key]),
            );
        }

        return $this->all($companyId);
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    public function updateWithGlobalState(int $companyId, array $values): array
    {
        $this->update($companyId, $values);

        return $this->allWithGlobalState($companyId);
    }

    public function get(int $companyId, string $key): mixed
    {
        if (! array_key_exists($key, self::DEFAULTS)) {
            return null;
        }

        $default = self::DEFAULTS[$key];

        $value = $this->cast(
            $default,
            $this->settings->getCompany($companyId, self::PREFIX.$key, $default),
        );

        if ($key === 'penalty_invoice_status' && ! in_array($value, self::PENALTY_INVOICE_STATUSES, true)) {
            return 'sent';
        }

        if ($key === 'overdue_penalty_type' && ! in_array($value, self::OVERDUE_PENALTY_TYPES, true)) {
            return 'percentage';
        }

        if ($key === 'overdue_penalty_scope' && ! in_array($value, self::OVERDUE_PENALTY_SCOPES, true)) {
            return 'per_installment';
        }

        if ($key === 'overdue_penalty_basis' && ! in_array($value, self::OVERDUE_PENALTY_BASES, true)) {
            return 'installment_total';
        }

        $allowedValues = match ($key) {
            'allowed_frequencies' => self::FREQUENCIES,
            'allowed_schedule_modes' => self::SCHEDULE_MODES,
            'allowed_invoice_relationship_modes' => self::INVOICE_RELATIONSHIP_MODES,
            'allowed_parent_invoice_statuses' => self::PARENT_STATUSES,
            'allowed_interest_types' => self::INTEREST_TYPES,
            'notify_before_installment_due_recipients',
            'notify_when_installment_invoice_generated_recipients' => self::NOTIFICATION_RECIPIENTS,
            'notify_before_installment_due_channels',
            'notify_when_installment_invoice_generated_channels',
            'penalty_invoice_notify_channels' => self::NOTIFICATION_CHANNELS,
            default => null,
        };

        if ($allowedValues !== null) {
            return $this->allowed($value, $allowedValues);
        }

        return $value;
    }

    public function isEnabledForCompany(int $companyId): bool
    {
        return $this->globalSettings()->enabled()
            && (bool) $this->get($companyId, 'enable_payment_plans');
    }

    private function globalSettings(): PaymentPlanGlobalSettingsService
    {
        return $this->globalSettings ?? app(PaymentPlanGlobalSettingsService::class);
    }

    public function minimumDownPayment(
        int $companyId,
        int $invoiceTotal,
        int $currencyPrecision = 2,
    ): int {
        $settings = $this->all($companyId);
        $value = max(0, (float) $settings['minimum_down_payment_value']);

        if ($settings['minimum_down_payment_type'] === 'percentage') {
            return (int) round($invoiceTotal * min(100, $value) / 100);
        }

        return min($invoiceTotal, (int) round($value * (10 ** max(0, $currencyPrecision))));
    }

    public function overduePenaltyAmount(int $companyId, int $currencyPrecision = 2): int
    {
        return max(0, (int) round(
            (float) $this->get($companyId, 'overdue_penalty_amount')
            * (10 ** max(0, $currencyPrecision)),
        ));
    }

    public function overduePenaltyMaxAmount(int $companyId, int $currencyPrecision = 2): int
    {
        return max(0, (int) round(
            (float) $this->get($companyId, 'overdue_penalty_max_amount')
            * (10 ** max(0, $currencyPrecision)),
        ));
    }

    /**
     * @param  array<string, mixed>  $invoice
     */
    public function firstDueDate(int $companyId, array $invoice = []): string
    {
        $settings = $this->all($companyId);
        $rule = $settings['default_first_due_date_rule'];
        $days = max(0, (int) $settings['default_first_due_date_days']);

        if ($rule === 'invoice_due_date' && ! empty($invoice['due_date'])) {
            return CarbonImmutable::parse($invoice['due_date'])->format('Y-m-d');
        }

        $date = $rule === 'days_after_invoice_date' && ! empty($invoice['invoice_date'])
            ? CarbonImmutable::parse($invoice['invoice_date'])
            : CarbonImmutable::today();

        if (in_array($rule, ['days_after_confirmation', 'days_after_invoice_date'], true)) {
            $date = $date->addDays($days);
        }

        return $date->format('Y-m-d');
    }

    public function formatPlanReference(
        int $companyId,
        string $invoiceNumber,
        int $sequence,
    ): string {
        $template = (string) $this->get($companyId, 'payment_plan_reference_format');
        $replacements = [
            '{INVOICE_NUMBER}' => $invoiceNumber,
            '{SEQ}' => str_pad((string) $sequence, 3, '0', STR_PAD_LEFT),
            '{DATE}' => now()->format('Ymd'),
        ];
        $reference = strtr($template, $replacements);

        if (strlen($reference) > 50 && str_contains($template, '{INVOICE_NUMBER}')) {
            $excess = strlen($reference) - 50;
            $replacements['{INVOICE_NUMBER}'] = substr(
                $invoiceNumber,
                0,
                max(1, strlen($invoiceNumber) - $excess),
            );
        }

        return $this->formatTemplate($template, $replacements, 50);
    }

    public function formatInstallmentReference(
        int $companyId,
        string $planReference,
        int $installmentNumber,
    ): string {
        return $this->formatTemplate(
            (string) $this->get($companyId, 'installment_invoice_reference_format'),
            [
                '{PLAN_REFERENCE}' => $planReference,
                '{INSTALLMENT_NUMBER}' => str_pad((string) $installmentNumber, 2, '0', STR_PAD_LEFT),
            ],
            255,
        );
    }

    public function formatInstallmentItemName(
        int $companyId,
        string $planReference,
        string $parentInvoiceNumber,
        int $installmentNumber,
        int $installmentCount,
    ): string {
        return $this->formatTemplate(
            (string) $this->get($companyId, 'generated_invoice_item_name_template'),
            [
                '{INSTALLMENT_NUMBER}' => (string) $installmentNumber,
                '{INSTALLMENT_COUNT}' => (string) $installmentCount,
                '{PLAN_REFERENCE}' => $planReference,
                '{PARENT_INVOICE_NUMBER}' => $parentInvoiceNumber,
            ],
            255,
        );
    }

    public function formatGeneratedInvoiceNotes(
        int $companyId,
        string $planReference,
        string $parentInvoiceNumber,
        string $generatedInvoiceNumber,
        int $installmentNumber,
        int $installmentCount,
    ): string {
        return $this->formatTemplate(
            (string) $this->get($companyId, 'generated_invoice_notes_template'),
            [
                '{INSTALLMENT_NUMBER}' => (string) $installmentNumber,
                '{INSTALLMENT_COUNT}' => (string) $installmentCount,
                '{PLAN_REFERENCE}' => $planReference,
                '{PARENT_INVOICE_NUMBER}' => $parentInvoiceNumber,
                '{GENERATED_INVOICE_NUMBER}' => $generatedInvoiceNumber,
            ],
            1000,
        );
    }

    /**
     * @param  array<string, string>  $replacements
     */
    private function formatTemplate(
        string $template,
        array $replacements,
        int $maximumLength,
    ): string {
        return substr(strtr($template, $replacements), 0, $maximumLength);
    }

    private function normalize(mixed $default, mixed $value): string
    {
        if (is_bool($default)) {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN) ? '1' : '0';
        }

        if (is_array($default)) {
            return json_encode(array_values((array) $value), JSON_UNESCAPED_SLASHES) ?: '[]';
        }

        return (string) $value;
    }

    private function cast(mixed $default, mixed $value): mixed
    {
        if (is_bool($default)) {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN);
        }

        if (is_int($default)) {
            return (int) $value;
        }

        if (is_float($default)) {
            return (float) $value;
        }

        if (is_array($default)) {
            if (is_array($value)) {
                return array_values($value);
            }

            $decoded = json_decode((string) $value, true);

            return is_array($decoded) ? array_values($decoded) : $default;
        }

        return (string) $value;
    }

    /**
     * @param  list<string>  $allowed
     * @return list<string>
     */
    private function allowed(mixed $value, array $allowed): array
    {
        $filtered = array_values(array_intersect($allowed, is_array($value) ? $value : []));

        return $filtered === [] ? $allowed : $filtered;
    }
}
