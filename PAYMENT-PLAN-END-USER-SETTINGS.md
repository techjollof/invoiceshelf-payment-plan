# Payment Plan End-User Settings

## Purpose

This document defines Payment Plan settings that may be exposed to InvoiceShelf
company users through the company settings area.

The settings should control defaults and business rules for new Payment Plans
without changing InvoiceShelf's existing invoice-number sequence.

## Setting Scope

Payment Plan settings should be stored at the company level. They must be
isolated by `company_id` and must not affect other companies in the same
InvoiceShelf installation.

Settings should be applied as defaults when a new Payment Plan is created.
Existing Payment Plans should retain their saved values unless an explicit
migration or administrative action changes them.

## Proposed Settings

### 1. Enable Payment Plans

Controls whether the Payment Plan feature is available for the company.

- Type: boolean
- Default: enabled when the module is enabled
- Effect:
  - Hides Payment Plan menu entries and creation actions when disabled.
  - Existing plans remain available for authorized read-only access unless the
    product policy requires them to be hidden.

### 2. Default Invoice Relationship

Controls how generated installment invoices are linked to the original invoice.

- Type: selection
- Options:
  - `Child invoice of parent`
  - `Independent invoice`
- Default: `Child invoice of parent`

Behavior:

- Child mode stores the original invoice as the generated invoice's parent.
- Independent mode creates a standalone invoice with no parent relationship.
- Both modes use the normal InvoiceShelf invoice-number sequence.

### 3. Default Schedule Mode

Controls the initial schedule mode in the Payment Plan form.

- Type: selection
- Options:
  - `Automatic`
  - `Manual`
- Default: `Automatic`

Users may change the mode for an individual Payment Plan if they have the
required permission.

### 4. Allowed Frequencies

Controls which frequencies are available to users.

- Type: multi-selection
- Options:
  - Weekly
  - Biweekly
  - Monthly
  - Quarterly
- Default: all supported frequencies

At least one frequency must remain enabled. If the saved default frequency is
removed from this list, the system should select the first remaining frequency.

### 5. Default Frequency

Controls the frequency initially selected for automatic schedules.

- Type: selection
- Options:
  - Weekly
  - Biweekly
  - Monthly
  - Quarterly
- Default: Monthly

The default must be one of the configured Allowed Frequencies.

### 6. Default First Due Date Rule

Controls how the first installment due date is initially calculated.

- Type: selection plus optional numeric value
- Options:
  - Today
  - Original invoice due date
  - A number of days after confirmation
  - A number of days after invoice date
- Default: Original invoice due date

The calculated date must remain editable by the user when creating a Payment
Plan.

### 7. Default Interest Type

Controls the initial interest calculation mode.

- Type: selection
- Options:
  - None
  - Fixed amount
  - Percentage
- Default: None

Interest values must be stored in the Payment Plan and recalculated using the
same minor-unit rules as the existing Payment Plan service.

### 8. Maximum Interest Percentage

Sets a company-level upper limit for percentage interest.

- Type: numeric percentage
- Default: 100%
- Validation: from `0%` through `100%`

This setting is a validation guardrail. It must not override the actual
interest rate saved on an existing plan.

### 9. Require Down Payment

Controls whether a down payment is mandatory.

- Type: boolean
- Default: disabled

When enabled, a new Payment Plan must contain a down payment greater than zero.

### 10. Minimum Down Payment

Sets the minimum required down payment.

- Type: amount or percentage
- Default: zero
- Validation: must not exceed the original invoice amount

The configured value should be applied after invoice currency conversion and
must use the company's currency precision.

### 11. Maximum Installment Count

Controls the maximum number of installments a user may create.

- Type: integer
- Default: 36
- Validation: at least `1`

The limit applies to both automatic and manual schedules.

### 12. Payment Plan Reference Format

Controls the default Payment Plan reference format.

- Type: text template
- Recommended default: `PP-{INVOICE_NUMBER}-{SEQ}`

Example:

```text
PP-INV-000004-001
```

Supported placeholders should include:

- `{INVOICE_NUMBER}`: the original InvoiceShelf invoice number
- `{SEQ}`: the sequence for plans created from that invoice
- `{DATE}`: the creation date, if date-based references are enabled

The reference must remain separate from InvoiceShelf's invoice-number sequence.

### 13. Installment Invoice Reference Format

Controls the reference number assigned to generated installment invoices.

- Type: text template
- Recommended default: `{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}`

Example:

```text
PP-INV-000004-001-I01
```

This is a reference value only. The generated invoice number must continue to
use InvoiceShelf's normal invoice-number sequence.

### 14. Automatically Generate Due Installment Invoices

Controls whether the Payment Plan scheduler generates invoices automatically.

- Type: boolean
- Default: enabled

When disabled, users may still generate installment invoices manually if they
have the required permission.

### 15. Generate Invoices Before Due Date

Controls how early the scheduler may generate an installment invoice.

- Type: integer number of days
- Default: `0`
- Validation: `0` or greater

Examples:

- `0`: generate on or after the due date
- `3`: generate three days before the due date
- `7`: generate one week before the due date

Invoice generation must remain idempotent regardless of this value.

### 16. Default Generated Invoice Status

Controls the initial status of generated installment invoices.

- Type: selection
- Options:
  - Draft
  - Sent
- Default: Sent

The selected status must not bypass normal InvoiceShelf invoice validation or
authorization rules.

### 17. Generated Invoice Item Name Template

Controls the line-item description for generated installment invoices.

- Type: text template
- Recommended default:
  `Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}`

Supported placeholders should include:

- `{INSTALLMENT_NUMBER}`
- `{INSTALLMENT_COUNT}`
- `{PLAN_REFERENCE}`
- `{PARENT_INVOICE_NUMBER}`

The description should identify the Payment Plan and parent invoice when
available.

### 18. Allow Editing Active Plans

Controls whether active plans may be edited.

- Type: boolean
- Default: enabled

This setting must not bypass state restrictions. Editing must remain blocked
when the plan has recorded payments, generated installment invoices, or other
financial activity that makes restructuring unsafe.

### 19. Allow Cancelling Active Plans

Controls whether active plans may be cancelled.

- Type: boolean
- Default: enabled

Cancellation must remain blocked when payments, generated installment invoices,
or original-invoice payments prevent safe cancellation.

### 20. Show Payment Plan Panel on Invoice Detail

Controls whether linked Payment Plans are displayed on the invoice detail
page.

- Type: boolean
- Default: enabled
- Availability: only when the host provides the optional invoice-detail
  extension hook

The panel should show plans linked to the selected invoice automatically.

### 21. Show Create Payment Plan on Invoice Create

Controls whether the Payment Plan option is displayed while creating an
invoice.

- Type: boolean
- Default: enabled
- Availability: only when the host provides the optional invoice-create
  extension hooks

On an untouched SDK 3.4 host, the standalone Payment Plans page remains the
required creation path.

### 22. Allowed Parent Invoice Statuses

Controls which invoice statuses may be used as Payment Plan parents.

- Type: multi-selection
- Recommended default:
  - Sent
  - Viewed
  - Partially paid

Draft, fully paid, cancelled, credit-note, and already-generated installment
invoices must remain excluded regardless of this setting.

### 23. Notify Before Installment Due Date

Controls whether a future notification workflow should notify users before an
installment is due.

- Type: boolean
- Default: disabled
- Status: future capability

If enabled in a future release, this setting should also expose the number of
notification days and the recipient policy.

### 24. Notify When an Installment Invoice Is Generated

Controls whether a future notification workflow should notify users when an
installment invoice is generated.

- Type: boolean
- Default: disabled
- Status: future capability

This setting should not be exposed until the related notification workflow is
implemented.

## Recommended First Release

The first settings release should expose only settings that are already
supported by the current module behavior:

1. Default Invoice Relationship
2. Default Schedule Mode
3. Allowed Frequencies
4. Default Frequency
5. Default First Due Date Rule
6. Default Interest Type
7. Maximum Interest Percentage
8. Require Down Payment
9. Minimum Down Payment
10. Maximum Installment Count
11. Payment Plan Reference Format
12. Installment Invoice Reference Format
13. Automatically Generate Due Installment Invoices
14. Generate Invoices Before Due Date
15. Default Generated Invoice Status
16. Generated Invoice Item Name Template
17. Allow Editing Active Plans
18. Allow Cancelling Active Plans
19. Allowed Parent Invoice Statuses

The invoice-create and invoice-detail display settings should be exposed only
on hosts that support the optional extension hooks.

The notification settings should remain documented but hidden until their
notification workflows exist.

## Validation and Safety Rules

All settings must follow these rules:

- Store values per company.
- Apply settings only as defaults or validation guardrails for new actions.
- Preserve saved values on existing Payment Plans.
- Enforce the same rules in backend validation and frontend controls.
- Do not change InvoiceShelf's invoice-number sequence.
- Do not permit duplicate parent Payment Plans.
- Do not permit generated installment invoices to become Payment Plan parents.
- Do not allow manual installment totals to exceed the financed total.
- Keep child and independent invoice relationship behavior distinct.
- Respect Payment Plan abilities and company isolation.
- Use semantic UI theme tokens in the settings interface.

## Suggested Settings Grouping

The company settings page may group the settings into:

### Defaults

- Default Invoice Relationship
- Default Schedule Mode
- Default Frequency
- Default First Due Date Rule
- Default Interest Type
- Default Generated Invoice Status

### Limits and Validation

- Allowed Frequencies
- Maximum Interest Percentage
- Require Down Payment
- Minimum Down Payment
- Maximum Installment Count
- Allowed Parent Invoice Statuses

### References and Invoice Content

- Payment Plan Reference Format
- Installment Invoice Reference Format
- Generated Invoice Item Name Template

### Automation

- Automatically Generate Due Installment Invoices
- Generate Invoices Before Due Date

### Permissions and Visibility

- Enable Payment Plans
- Allow Editing Active Plans
- Allow Cancelling Active Plans
- Show Payment Plan Panel on Invoice Detail
- Show Create Payment Plan on Invoice Create

### Notifications

- Notify Before Installment Due Date
- Notify When an Installment Invoice Is Generated

## Out of Scope for the First Settings Release

- Changing InvoiceShelf's global invoice-number sequence
- Rewriting existing Payment Plan references
- Changing existing Payment Plan schedules automatically
- Automatic restructuring of plans with recorded payments
- Notification delivery workflows
- Settings that require unavailable SDK invoice extension contracts
