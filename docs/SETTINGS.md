# Payment Plans Settings

Payment Plan settings are configured per InvoiceShelf company. They control the defaults shown when a plan is created, the values users are allowed to select, invoice-generation behavior, notifications, and customer portal data.

Settings are company-scoped. Changing a setting does not change another company in the same InvoiceShelf installation.

Settings are also forward-looking. Existing Payment Plans keep their saved financial terms, references, due dates, and schedules. A setting change applies to new plans or future actions unless the setting description says otherwise.

## Open Settings

Users with the `manage module settings` ability can open **Admin -> Settings -> Payment Plans**. The API equivalent is documented in the [API Reference](API.md).

The Payment Plan module must be enabled before its settings can be used. Disabling the module is different from disabling the company setting **Enable Payment Plans**: the module setting only controls company behavior, while module enablement controls whether the module is loaded by InvoiceShelf.

## Feature and Integration Settings

### Enable Payment Plans

Controls whether the company can create new Payment Plans.

- Type: on or off
- Default: on

When disabled, new plan creation is blocked in the UI and API. Existing plans are not deleted, cancelled, or rewritten. Authorized users can still view existing plans, and automatic servicing of existing active plans remains controlled by **Automatically Generate Due Installment Invoices**.

On SDK 3.4 hosts, the dedicated Payment Plans page remains available according to the user's abilities even when this setting is disabled, so existing plans can be reviewed.

### Show Payment Plan Panel on Invoice Detail

Controls whether the module requests an inline Payment Plan panel on an InvoiceShelf invoice detail page.

- Type: on or off
- Default: on

This setting affects presentation only. It does not remove plans from the standalone Payment Plans page or the API.

InvoiceShelf Modules SDK 3.4 does not provide the host hook required to inject this panel into the core invoice-detail page. On such hosts, the setting is stored and returned by the module, but the standalone Payment Plans page is the supported workflow.

### Show Create Payment Plan on Invoice Create

Controls whether the module requests a Payment Plan option in the new invoice workflow.

- Type: on or off
- Default: on

This setting only controls the optional inline control. It does not disable standalone plan creation or eligible invoice actions.

SDK 3.4 does not provide all required invoice-create extension hooks. On an untouched SDK 3.4 host, create plans from the standalone Payment Plans page.

### Allowed Parent Invoice Statuses

Controls which source invoice statuses may be selected as Payment Plan parents.

- Type: multiple selection
- Default: Sent, Viewed, Partially Paid

The module always excludes invoices that are fully paid, cancelled, credit notes, generated installment invoices, already-used parent invoices, or otherwise have no positive outstanding balance. Adding a status to this list does not override those accounting safeguards.

## Plan Defaults and Selection Rules

### Default Invoice Relationship

Controls the initial relationship selected when installment invoices are generated.

- **Child invoice of parent**: generated invoices are linked to the selected parent invoice.
- **Independent invoice**: generated invoices are standalone and have no parent relationship.
- Default: Child invoice of parent

Both modes use InvoiceShelf's normal invoice-number sequence. The Payment Plan reference and installment reference remain separate from the InvoiceShelf invoice number.

Users can select another relationship when both modes are allowed. The setting **Allowed Invoice Relationship Modes** can restrict the company to one mode.

### Allowed Invoice Relationship Modes

Controls which relationship modes are available to users.

- Type: multiple selection
- Options: Child invoice of parent, Independent invoice
- Default: both modes

At least one mode must remain enabled. The configured default must be one of the allowed modes.

### Default Schedule Mode

Controls the initial schedule mode in the creation form.

- **Automatic**: the module calculates installment amounts and dates from the plan terms.
- **Manual**: the user enters or edits each installment date and amount.
- Default: Automatic

The setting **Allowed Schedule Modes** can restrict the company to one mode.

### Allowed Schedule Modes

Controls which schedule modes users can select.

- Type: multiple selection
- Options: Automatic, Manual
- Default: both modes

At least one mode must remain enabled. The configured default must be one of the allowed modes.

### Default Installment Count

Controls the initial number of installments in the creation form.

- Type: whole number
- Default: 12
- Validation: at least 1 and no greater than **Maximum Installment Count**

This is a default, not a fixed count. Users can change it within the configured limit.

### Maximum Installment Count

Sets the largest number of installments allowed for a new plan.

- Type: whole number
- Default: 36
- Validation: at least 1

The limit applies to both automatic and manual schedules.

### Allowed Frequencies

Controls the frequencies available to users.

- **Weekly**
- **Biweekly**
- **Monthly**
- **Quarterly**

Default: all supported frequencies. At least one frequency must remain enabled.

### Default Frequency

Controls the frequency initially selected for a new schedule.

- Type: selection
- Default: Monthly

The default must be one of the frequencies in **Allowed Frequencies**.

### Default First Due Date Rule

Controls how the first installment date is initially populated.

- **Today**
- **Original invoice due date**
- **Days after confirmation**
- **Days after invoice date**

Default: Original invoice due date.

The day offset is used by the two `days after` options. The resulting date remains editable when the plan is created.

## Interest and Down Payment

### Default Interest Type

Controls the initial interest option.

- **None**
- **Percentage**
- **Fixed amount**
- Default: None

The setting **Allowed Interest Types** can restrict the available choices.

### Allowed Interest Types

Controls which interest methods users may select.

- Type: multiple selection
- Options: None, Percentage, Fixed amount
- Default: all supported types

At least one interest type must remain enabled. The configured default must be one of the allowed types.

### Maximum Interest Percentage

Sets the largest percentage interest rate accepted for new plans.

- Type: percentage
- Default: 100%
- Validation: 0% through 100%

The value is a validation limit. It does not rewrite the interest saved on an existing plan.

### Require Down Payment

Controls whether a new plan must include a down payment.

- Type: on or off
- Default: off

When enabled, the down payment must be greater than zero and must still satisfy the configured minimum and invoice balance rules.

### Minimum Down Payment Type and Value

Sets the minimum down payment required for a new plan.

- **Amount**: a fixed value in the invoice currency.
- **Percentage**: a percentage of the source invoice total.
- Default: amount `0`

The minimum cannot exceed the source invoice total. Currency precision and conversion follow the source invoice and company rules.

### Overdue Grace Period

Sets the number of days after the contractual due date before an installment is treated as operationally overdue.

- Type: whole number of days
- Default: 0

This changes the operational overdue calculation. It does not change the contractual due date.

## References and Generated Invoices

### Payment Plan Reference Format

Controls the reference shown for a Payment Plan.

- Default: `PP-{INVOICE_NUMBER}-{SEQ}`
- Required placeholders: `{INVOICE_NUMBER}` and `{SEQ}`
- Optional placeholder: `{DATE}`

Example: `PP-INV-000004-001`.

`{INVOICE_NUMBER}` is the source InvoiceShelf invoice number. `{SEQ}` is the sequence for plans created from that invoice. `{DATE}` is the creation date in `YYYYMMDD` format.

This reference is not the InvoiceShelf invoice number and does not change InvoiceShelf's invoice-number sequence.

### Installment Invoice Reference Format

Controls the module reference for each generated installment invoice.

- Default: `{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}`
- Required placeholders: `{PLAN_REFERENCE}` and `{INSTALLMENT_NUMBER}`

Example: `PP-INV-000004-001-I01`.

The generated invoice still receives its normal InvoiceShelf invoice number.

### Generated Invoice Item Name Template

Controls the line-item description on generated installment invoices.

- Default: `Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}`
- Supported placeholders: `{INSTALLMENT_NUMBER}`, `{INSTALLMENT_COUNT}`, `{PLAN_REFERENCE}`, `{PARENT_INVOICE_NUMBER}`

### Default Generated Invoice Status

Controls the initial status of a generated installment invoice.

- **Draft**
- **Sent**
- Default: Sent

Invoice status and email delivery are separate. A `Sent` status does not by itself prove that an email was delivered.

### Generated Invoice Template Source

Controls which InvoiceShelf template is used when an installment invoice is generated.

- **Parent**: inherit the source invoice template.
- **Company default**: use the company's default invoice template.
- Default: Parent

### Generated Invoice Notes Template

Adds optional notes to generated installment invoices.

- Type: text template
- Default: empty
- Maximum length: 1,000 characters

Supported placeholders are `{INSTALLMENT_NUMBER}`, `{INSTALLMENT_COUNT}`, `{PLAN_REFERENCE}`, `{PARENT_INVOICE_NUMBER}`, and `{GENERATED_INVOICE_NUMBER}`.

### Automatically Email Generated Invoices

Controls whether the module attempts to email a generated invoice after creation.

- Type: on or off
- Default: off

The company's InvoiceShelf mail configuration must be valid. This setting does not change the generated invoice status.

### Generated Invoice Attachment

Controls whether a generated invoice email includes a PDF attachment.

- **None**
- **PDF**
- Default: None

This setting is relevant when automatic email delivery is enabled.

## Automation and Lifecycle

### Automatically Generate Due Installment Invoices

Controls whether the scheduler generates invoices for due installments.

- Type: on or off
- Default: on

Users can still generate invoices manually when they have the required ability. Automatic generation requires the host Laravel scheduler to be running.

### Generate Invoices Before Due Date

Controls how early the scheduler may generate an installment invoice.

- Type: whole number of days
- Default: 0

`0` means on or after the due date. `3` allows generation up to three days before the due date. Generation remains idempotent, so an installment that already has an invoice is not duplicated.

### Allow Editing Active Plans

Controls whether active plans may be edited.

- Type: on or off
- Default: on

This setting does not bypass financial safety rules. Editing remains blocked when generated invoices, payments, or other activity makes restructuring unsafe.

### Allow Cancelling Active Plans

Controls whether active plans may be cancelled.

- Type: on or off
- Default: on

Cancellation remains blocked when generated invoices or payment activity make cancellation unsafe. Cancellation does not delete normal InvoiceShelf invoices.

## Notifications

### Notify Before Installment Due

Controls whether the module sends a reminder before an installment is due.

- Type: on or off
- Default: off

Related settings define the number of days before the due date, recipients, and channels. Supported recipients are **Customer** and **Company users**. Supported channels are **Email** and **In-app**.

The scheduled command records deliveries to prevent duplicates and records failed attempts for bounded retry behavior.

### Notify When an Installment Invoice Is Generated

Controls whether the module sends a notification after a generated invoice is created.

- Type: on or off
- Default: off

The same recipient and channel options are available. Generated-invoice notifications are separate from automatic invoice email delivery and from the invoice status.

## Customer Portal

### Show Payment Plans in Customer Portal

Controls whether eligible Payment Plan data is included in the customer portal API.

- Type: on or off
- Default: off

Responses remain restricted to the authenticated customer and active company.

SDK 3.4 does not provide a customer portal navigation hook, so enabling this setting does not add a Payment Plans menu item or page to the customer portal. It controls module-owned portal API data.

### Show Future Installments

Controls whether future, not-yet-due installments are included in visible customer portal plan data.

- Type: on or off
- Default: on

### Allow Customer Download of Generated Invoices

Controls whether the customer portal may expose generated invoice downloads.

- Type: on or off
- Default: on

InvoiceShelf customer authorization and file access rules still apply.

### Show Interest and Down-Payment Breakdown

Controls whether the customer portal response includes the interest and down-payment breakdown.

- Type: on or off
- Default: on

This setting controls visibility only; it does not change the plan's financial calculation.

## Non-Configurable Safeguards

The following rules are intentionally fixed:

- A source invoice cannot have duplicate Payment Plans.
- A generated installment invoice cannot become a new Payment Plan parent.
- Manual installment amounts must equal the financed total exactly.
- Generated invoice creation is idempotent.
- InvoiceShelf's normal invoice-number sequence is never replaced.
- Existing plan terms and schedules are not silently rewritten by settings changes.
- Company isolation and Payment Plan abilities always apply.
- Cancellation and editing cannot bypass protections created by payments or generated invoices.

## Host Compatibility

The standalone Payment Plans page and module API are the supported workflows on an untouched InvoiceShelf installation using Modules SDK 3.4. Inline invoice-create, invoice-detail, and customer portal navigation integrations depend on extension hooks supplied by the host SDK. When those hooks are unavailable, the related settings remain stored and documented, but they cannot add controls to core InvoiceShelf pages.
