# Payment Plan Localization and Settings Tooltips

## Status

**Status:** `[PROPOSED] / [DEFERRED]`
**Implementation:** Not started
**Last reviewed:** October 6, 2026

The PaymentPlan module currently has no `lang` directory and no registered
PaymentPlan translation namespace. Settings labels and help text remain
implemented with the current module schema/UI wording. No localization or
settings-tooltip behavior should be reported as complete until this document's
completion criteria are implemented and verified.

This document defines the implementation approach for:

- Adding a PaymentPlan-owned language structure.
- Moving PaymentPlan settings text out of PHP and Vue hardcoded strings.
- Adding concise information help to PaymentPlan settings.
- Keeping the host-rendered module settings page and the PaymentPlan custom
  settings page consistent.

No implementation is considered complete until both settings surfaces use the
same translation keys and the same help content. This is a future target, not
the current module state.

## Goals

The implementation must:

1. Keep PaymentPlan settings understandable to company administrators.
2. Use the same terminology in the schema, custom settings page, and user
   documentation.
3. Allow future locales without changing PaymentPlan components.
4. Keep server-rendered settings metadata translatable by the host.
5. Make every setting's purpose available without cluttering the page.
6. Preserve all existing setting keys, defaults, validation rules, and
   behavior.
7. Keep the module independent from InvoiceShelf core translation files.

## Non-Goals

This work does not:

- Change PaymentPlan business rules.
- Rename stored setting keys.
- Change defaults or validation behavior.
- Add a second settings API.
- Add a database table for translations.
- Replace the host's existing global translation system.
- Translate every PaymentPlan screen in the first iteration.

The initial scope is the PaymentPlan settings schema and settings page. Other
module screens can migrate incrementally using the same namespace later.

## Existing Patterns

TasksProjects demonstrates the expected module localization pattern:

```text
Modules/TasksProjects/lang/en/settings.php
Modules/TasksProjects/lang/en/menu.php
```

Its server-side settings schema uses namespaced translation keys such as:

```php
'title' => 'tasksprojects::settings.general_section',
'label' => 'tasksprojects::settings.default_rate',
```

PaymentPlan should follow the same convention with the namespace:

```text
paymentplan
```

Example:

```php
'title' => 'paymentplan::settings.payment_plans_section',
'label' => 'paymentplan::settings.enable_payment_plans',
```

The host already translates schema section titles and field labels before
returning them to the frontend. Tooltip metadata must follow the same path.

## Target File Structure

Add the following files:

```text
Modules/PaymentPlan/lang/en/settings.php
Modules/PaymentPlan/lang/en/menu.php
```

The settings file should contain:

- Section titles.
- Field labels.
- Field tooltip text.
- Custom-page headings.
- Custom-page descriptions.
- Validation and status messages that are currently hardcoded in the
  settings page, where applicable.

The menu file should contain module menu labels if PaymentPlan menu entries
are migrated to translation keys.

The namespace should be registered by the PaymentPlan service provider using
Laravel's module translation loading convention. Tests must register the same
namespace when bootstrapping the module in isolation.

## Translation Key Convention

Use stable, descriptive keys. Do not use the English label as the key and do
not use stored setting keys as the only source of meaning.

Recommended structure:

```php
return [
    'payment_plans_section' => 'Payment Plans',
    'schedule_defaults_section' => 'Schedule defaults',
    'limits_validation_section' => 'Limits and validation',
    'references_notifications_section' => 'References and notifications',
    'portal_lifecycle_section' => 'Customer portal and lifecycle',

    'enable_payment_plans' => 'Enable Payment Plans',
    'enable_payment_plans_tooltip' =>
        'Allow this company to create and manage payment plans.',
];
```

Field tooltip keys should use the suffix `_tooltip`.

Longer page descriptions may use the suffix `_description`.

The language file must be the source of truth for visible text. Components
should reference translation keys instead of duplicating English strings.

## Settings Surfaces

PaymentPlan has two settings surfaces that must remain aligned.

### 1. Host-rendered module settings

This is the generic module settings screen exposed through the host settings
system.

The PaymentPlan schema currently provides:

- Section titles.
- Field keys.
- Field types.
- Labels.
- Defaults.
- Validation rules.
- Select options.

The schema should additionally provide optional tooltip metadata:

```php
[
    'key' => 'enable_payment_plans',
    'type' => FieldType::Switch_->value,
    'label' => 'paymentplan::settings.enable_payment_plans',
    'tooltip' => 'paymentplan::settings.enable_payment_plans_tooltip',
    'default' => $defaults['enable_payment_plans'],
    'rules' => [],
]
```

The host module-settings controller must translate the `tooltip` value in the
same way it translates `title` and `label`.

The generic settings form must pass the translated tooltip to the appropriate
form component. This should be implemented once in the host renderer and
reused by all modules.

### 2. PaymentPlan custom settings page

The custom page at the PaymentPlan settings route currently contains
hardcoded labels and descriptions. It should use the host's global `$t`
translator or the module's existing runtime translation access pattern.

The custom page must use the same keys as the server schema. It must not
maintain a second set of wording for the same setting.

For example:

```vue
<BaseInputGroup
  :label="$t('paymentplan.settings.default_frequency')"
  :tooltip="$t('paymentplan.settings.default_frequency_tooltip')"
>
```

For switch cards that are not rendered through `BaseInputGroup`, use the same
tooltip/help presentation pattern as the host settings form.

## Tooltip UX

### Short explanations

Use `BaseInputGroup`'s existing `tooltip` prop for individual fields. The
component already renders an accessible information icon and provides a
screen-reader-readable hint.

This is the preferred approach for:

- Select fields.
- Number fields.
- Text fields.
- Textareas.
- Simple switches presented as form fields.

### Longer explanations

Use `BaseHelpPopover` when the explanation needs multiple sentences or
contains important behavioral detail. This is appropriate for settings such
as:

- Invoice relationship mode.
- Overdue penalty basis.
- Automatically generated invoice behavior.
- Customer portal visibility.
- Active-plan editing and cancellation safeguards.

Do not use a literal `(i)` character or create a new custom SVG icon. Use the
existing `InformationCircleIcon` through the host component library.

### Tooltip content

Tooltip text should answer:

1. What does this setting control?
2. When does it take effect?
3. What is the most important consequence?

Keep ordinary tooltips to one or two short sentences. Put detailed accounting
rules in the PaymentPlan documentation instead of making every tooltip a
paragraph.

## Help Text Inventory

Every setting should have a clear explanation. The first implementation should
cover these groups.

### Feature availability

- Enable Payment Plans.
- Show the invoice detail panel.
- Show the create-payment-plan option on invoice creation.

### Schedule defaults

- Invoice relationship.
- Schedule mode.
- Auto-distribute manual installments.
- Default frequency.
- Default installment count.
- First due date rule.
- First due date offset.
- Default interest type.
- Generated invoice status.

### Limits and validation

- Allowed schedule modes.
- Allowed invoice relationships.
- Allowed frequencies.
- Allowed interest types.
- Maximum interest percentage.
- Require initial payment.
- Minimum initial payment type.
- Minimum initial payment.
- Maximum installments.
- Allowed parent invoice statuses.
- Overdue grace period.
- Enable overdue penalties.
- Overdue penalty type.
- Overdue penalty percentage.
- Overdue penalty amount.
- Overdue penalty basis.

### References and notifications

- Payment Plan reference format.
- Installment invoice reference format.
- Generated invoice item name.
- Automatically generate due invoices.
- Generate before due date.
- Generated invoice template source.
- Automatically email generated invoices.
- Generated invoice attachment.
- Generated invoice notes.
- Notify before installment due date.
- Notification days.
- Notification recipients.
- Notification channels.
- Notify when an installment invoice is generated.
- Generated-invoice notification recipients.
- Generated-invoice notification channels.

### Customer portal and lifecycle

- Allow editing active plans.
- Allow cancelling active plans.
- Show Payment Plans in the customer portal.
- Show future installments.
- Allow generated-invoice downloads.
- Show interest and initial-payment breakdown.

## Accounting-Sensitive Wording

Tooltip wording must preserve the accounting model:

- Existing payments on the source invoice are already collected and are not
  scheduled again.
- Payment plans finance the source invoice's outstanding amount.
- Generated installment invoices remain the collection mechanism.
- InvoiceShelf's normal payment and allocation workflow remains authoritative.
- Changing settings does not rewrite existing plans unless the setting's
  documented behavior explicitly says so.
- Overdue penalties create separate linked charges and must not silently alter
  existing installment invoices.

Avoid ambiguous wording such as:

- "Down payment" when the value represents an already-paid source balance.
- "Recalculate everything" when only future draft scheduling is affected.
- "Apply interest to the invoice" when interest is represented as a linked
  PaymentPlan charge.

## Accessibility Requirements

Information help must be accessible by:

- Mouse hover.
- Keyboard focus.
- Screen readers.
- Touch devices.

Requirements:

- Use a real button or the accessible `BaseInputGroup` tooltip behavior.
- Provide an accessible label for icon-only controls.
- Do not rely on color alone.
- Keep focus indicators visible.
- Ensure the tooltip or popover does not cover the field's value or save
  controls.
- Preserve right-to-left layout behavior.
- Keep tooltip text readable at mobile widths.

## Implementation Order

### Phase 1: Translation foundation

1. Add `lang/en/settings.php`.
2. Add `lang/en/menu.php` if menu strings are migrated.
3. Register the `paymentplan` translation namespace.
4. Add tests proving the namespace resolves in module tests.

### Phase 2: Schema localization

1. Replace hardcoded section titles with translation keys.
2. Replace hardcoded field labels with translation keys.
3. Replace translated select options where the host supports them.
4. Add `tooltip` metadata to every settings field.
5. Translate tooltip metadata in the host module-settings controller.
6. Pass tooltips through the generic host settings form.

### Phase 3: Custom settings page

1. Add module translation access to `PaymentPlanSettings.vue`.
2. Replace hardcoded headings and descriptions.
3. Use the same field labels and tooltip keys as the schema.
4. Add information icons to switch cards and grouped settings.
5. Use `BaseHelpPopover` only for explanations that are too long for a
   normal tooltip.

### Phase 4: Verification

1. Verify no PaymentPlan settings label remains hardcoded.
2. Verify no raw `paymentplan::...` key is returned to the frontend.
3. Verify all schema fields have tooltip metadata.
4. Verify English translation keys are complete.
5. Run PaymentPlan feature and unit tests.
6. Run host module-settings tests.
7. Run frontend lint and the PaymentPlan Vite build.
8. Verify the settings UI at mobile and desktop widths.
9. Verify keyboard and screen-reader access to every information control.

## Testing Plan

### Schema tests

Add or extend tests to verify:

- The PaymentPlan settings schema is registered.
- Every default setting has one schema field.
- Every field has a translated label.
- Every field has a tooltip key.
- Every tooltip key exists in `lang/en/settings.php`.
- Section title keys exist.
- Select option values remain unchanged.
- Stored setting keys remain unchanged.

### Host translation tests

Verify:

- The host translates section titles.
- The host translates labels.
- The host translates tooltips.
- The API does not expose unresolved translation keys.
- A missing optional tooltip does not break older modules.

### Frontend tests

Verify:

- The custom settings page renders translated labels.
- Tooltip icons appear for settings with help text.
- Tooltip content matches the selected setting.
- Icon controls are keyboard accessible.
- Long help uses a popover instead of an overflowing tooltip.

### Regression tests

Existing settings behavior must continue to pass:

- Settings load with defaults.
- Settings save and reload.
- Company settings remain isolated.
- Validation rules remain unchanged.
- Module installation still registers the settings schema.
- Disabling Payment Plans does not delete or modify existing plans.

## Compatibility and Migration

This is a presentation and translation change.

- No database migration is required.
- No stored setting key changes are allowed.
- Existing company settings must continue to load.
- Existing API payload shapes must remain compatible.
- Older hosts that ignore unknown `tooltip` metadata must continue to render
  labels and controls normally.
- The custom page may use its own tooltip rendering until the host renderer
  supports the shared metadata, but both must consume the same translation
  keys.

## Future Completion Criteria

The work is complete when:

- PaymentPlan has an English language directory.
- The module registers its translation namespace.
- Schema section titles and field labels use translation keys.
- Every PaymentPlan setting has concise help text.
- The host settings screen displays the help icon.
- The custom PaymentPlan settings screen displays equivalent help.
- No stored setting or business rule changed.
- Tests and frontend build pass.
- The documentation and user-facing wording agree.

## Current Decision

Keep this work out of the current release scope. It must not change stored
setting keys, defaults, validation, accounting behavior, or host application
files. Reopen it when the module localization convention and host settings
metadata contract are ready to be implemented together.

