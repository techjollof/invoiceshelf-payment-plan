# Payment Plan End-User Settings

## Current Status

**Status:** `[COMPLETE]` module settings implementation
**Verification:** `[PENDING VERIFICATION]` initialized-host browser and full
host regression checks
**Last module verification:** October 6, 2026
**Current module branch:** `feature/payment-plan-settings-hardening`
**Implementation baseline commit:** `912b7b0`

The settings described as implemented below exist in the standalone
PaymentPlan module. The remaining verification work is environmental and does
not authorize changes to the host application. Historical branch names and
test counts in older sections are retained only as implementation history and
are not the current status.

## Purpose

This document records the Payment Plan settings exposed to InvoiceShelf company
users through the module's company settings page, their behavior, and the
remaining host-dependent capabilities.

The settings should control defaults and business rules for new Payment Plans
without changing InvoiceShelf's existing invoice-number sequence.

## Setting Scope

Payment Plan settings should be stored at the company level. They must be
isolated by `company_id` and must not affect other companies in the same
InvoiceShelf installation.

Settings should be applied as defaults when a new Payment Plan is created.
Existing Payment Plans should retain their saved values unless an explicit
migration or administrative action changes them.

## Settings and Behavior

### 1. Enable Payment Plans

Controls whether the Payment Plan feature is available for the company.

- Type: boolean
- Default: enabled when the module is enabled
- Effect:
  - Hides Payment Plan creation actions when disabled.
  - Blocks new Payment Plan creation through the backend API.
  - Keeps the settings page available to authorized company owners so the
    feature can be re-enabled.
  - Preserves existing plans and keeps them available for authorized read-only
    access.
  - Does not cancel, delete, or otherwise change existing plans.
  - Does not stop automatic servicing of existing active plans. Automatic
    generation remains controlled separately by Automatically Generate Due
    Installment Invoices.

The SDK 3.4 sidebar menu is registered statically, so disabling this setting
does not remove the dedicated Payment Plans sidebar entry. The dedicated page
continues to provide read-only access to existing plans according to the
user's Payment Plan ability.

This company-level setting is separate from enabling or disabling the module
for the complete InvoiceShelf installation.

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

Controls the short line-item label for generated installment invoices. The
relationship and Payment Plan metadata are written once to the separate item
description by the module.

- Type: text template
- Recommended default:
  `Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}`

Supported placeholders should include:

- `{INSTALLMENT_NUMBER}`
- `{INSTALLMENT_COUNT}`
- `{PLAN_REFERENCE}`
- `{PARENT_INVOICE_NUMBER}`

The generated item name should remain a concise summary. Relationship metadata
must not be copied into the item name because InvoiceShelf displays the item
name and description separately. The module adds the Payment Plan and parent
or source invoice metadata once to the description.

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
- Availability: applied when the host provides the optional invoice-detail
  extension hook

The panel should show plans linked to the selected invoice automatically.

This is a presentation setting, not an authorization setting. Disabling the
panel must not hide plans from the dedicated Payment Plans page or remove API
access from otherwise authorized users.

On an untouched SDK 3.4 host, the module cannot inject a panel into the core
invoice-detail view because that SDK does not expose the required extension
hook. The setting is stored and returned by the module API. On hosts that
provide the hook, the module honors the setting when showing the panel.

### 21. Show Create Payment Plan on Invoice Create

Controls whether the Payment Plan option is displayed while creating an
invoice.

- Type: boolean
- Default: enabled
- Availability: applied when the host provides the optional invoice-create
  extension hooks

On an untouched SDK 3.4 host, the standalone Payment Plans page remains the
required creation path.

Disabling this option must only remove the Payment Plan control from the new
invoice workflow. Standalone creation and eligible invoice-detail actions
remain available unless separately disabled.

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

Controls whether the module sends a reminder before an installment is due.

- Type: boolean
- Default: disabled
- Status: implemented

The related settings define the lead time, recipients, and delivery channels.
Reminders are generated by the module's daily command using the company's
timezone. Each recipient/channel/event delivery is recorded to prevent
duplicates. Failed attempts are recorded and bounded; due reminders can be
retried when the daily command encounters the same event again.

### 24. Notify When an Installment Invoice Is Generated

Controls whether the module sends a notification after an installment invoice
is generated.

- Type: boolean
- Default: disabled
- Status: implemented

The related recipient and channel settings are applied after successful
invoice creation. Generated invoice email delivery and PDF attachment are
controlled separately so invoice status and message delivery remain distinct.
Failures are recorded with bounded attempt counts. Generated-invoice failures
do not currently have an independent retry queue; they can only be retried if
the generation notification event is invoked again.

## Remaining Proposed Settings Assessment

The settings that were previously deferred are now implemented in the module.
Their host-facing behavior differs where SDK 3.4 does not expose an invoice
extension hook.

| Setting | Relevance | Decision |
| --- | --- | --- |
| Enable Payment Plans | Very high | Implemented as a company-level creation control |
| Show Payment Plan Panel on Invoice Detail | Medium | Implemented and capability-gated by the host extension hook |
| Show Create Payment Plan on Invoice Create | High | Implemented and capability-gated by the host extension hooks |
| Notify Before Installment Due Date | High | Implemented with lead days, recipients, channels, retries, and duplicate prevention |
| Notify When an Installment Invoice Is Generated | Medium to high | Implemented with recipient/channel controls and generated-invoice delivery |

### Notification Capability Requirements

Notify Before Installment Due Date is implemented with:

- the number of days before the installment due date;
- recipients: customer, company users, or both;
- delivery channels, beginning with email and optionally in-app notification;
- company timezone handling;
- duplicate-delivery prevention;
- bounded retry and failure recording.

Notify When an Installment Invoice Is Generated includes:

- whether the customer, company users, or both are notified;
- whether the generated invoice is attached;
- automatic delivery after successful invoice creation;
- duplicate-delivery prevention and bounded failure recording.

The module does not currently run a separate retry worker for generated-invoice
notification failures.

Default Generated Invoice Status must remain separate from notification
delivery. Assigning the `Sent` status does not by itself mean an email was
delivered.

## Recommended Additional Settings Implemented

The following additional settings were recommended beyond the original
proposal. They are implemented in the module and close practical governance
gaps without making accounting-integrity rules configurable.

### 25. Default Installment Count

Controls the installment count initially populated in automatic and manual
Payment Plan forms.

- Type: integer
- Recommended default: `12`
- Validation: at least `1` and no greater than Maximum Installment Count

The value is a default and remains editable within the configured limits.

### 26. Allowed Schedule Modes

Controls which schedule modes users may select.

- Type: multi-selection
- Options:
  - Automatic
  - Manual
- Recommended default: both modes

At least one mode must remain enabled. Default Schedule Mode must be one of the
allowed modes. The restriction must be enforced in both frontend controls and
backend validation.

### 27. Allowed Invoice Relationship Modes

Controls which relationship modes may be used when generating installment
invoices.

- Type: multi-selection
- Options:
  - Child invoice of parent
  - Independent invoice
- Recommended default: both modes

At least one mode must remain enabled. Default Invoice Relationship must be one
of the allowed modes. Companies may use this setting to require every generated
installment invoice to remain linked to its original invoice.

### 28. Allowed Interest Types

Controls which interest calculation methods users may select.

- Type: multi-selection
- Options:
  - None
  - Percentage
  - Fixed amount
- Recommended default: all supported types

At least one type must remain enabled. Default Interest Type must be one of the
allowed types. This permits companies to prohibit interest entirely or prevent
the use of fixed-amount interest.

If fixed interest remains available, a future Maximum Total Interest Percentage
guardrail may be used to limit the total financing uplift consistently across
both percentage and fixed-amount interest.

### 29. Overdue Grace Period

Controls how many days after the contractual due date an installment may pass
before it is treated as operationally overdue.

- Type: non-negative integer
- Unit: days
- Recommended default: `0`

The grace period adjusts the operational overdue indicator. It does not change
the installment's contractual due date.

### 30. Penalty Invoice Status

Controls whether a generated overdue-penalty invoice is issued immediately or
created as a draft for review.

- Type: selection
- Options:
  - `sent`: create and issue immediately
  - `draft`: create a draft and wait for the host's normal send action
- Default: `sent`
- Lifecycle: live when a new penalty charge is assessed

The effective status is recorded on each penalty charge. Changing this setting
does not rewrite existing penalty invoices or change a plan's snapshotted
financial terms.

### 31. Penalty Invoice Delivery

Controls live operational delivery policy for penalty invoices.

- `Automatically notify for penalty invoices`: master switch, default disabled
- `Notify customer about penalty invoices`: default enabled
- `Notify company users about penalty invoices`: default disabled
- `Attach PDF to penalty invoice email`: default enabled

When automatic delivery is enabled, at least one recipient must be selected.
Delivery is queued once when the penalty invoice first reaches `sent`. Draft
penalty invoices are not delivered until a user releases them through the
normal InvoiceShelf invoice action.

Delivery attempts, failures, and duplicate suppression are recorded by the
module. The module does not replace InvoiceShelf's invoice, payment, or queue
systems.

## Implemented Extended Settings

### Notifications

- Reminder lead days
- Reminder recipients
- Reminder delivery channels
- Generated invoice notification recipients
- Generated invoice notification channels

### Generated Invoice Delivery

- Generated invoice template source:
  - inherit the parent invoice template;
  - use the company default template.
- Automatically email generated invoices
- Generated invoice attachment behavior
- Generated invoice notes template

### Customer Portal

- Show Payment Plans in the customer portal
- Show future installments
- Allow customers to download generated invoices
- Show interest and down-payment breakdowns

The customer portal settings are enforced by the module-owned customer portal
API. A complete portal navigation/page contribution remains host-dependent
because SDK 3.4 does not expose a customer-portal extension registration hook.

## Recommended First Release

### Implementation Status

The settings implementation is on the nested module branch
`feature/payment-plan-settings-hardening` at commit `912b7b0`. It is contained
in `Modules/PaymentPlan` and does not require Payment Plan-specific changes to
the parent InvoiceShelf application.

The first-release settings are now implemented as company-scoped defaults and
guardrails through the module-owned settings API and company settings page.
They are applied to new standalone and invoice-create Payment Plan workflows,
server-side validation, eligibility, references, generated invoice content,
scheduler timing, generated invoice status, and active-plan lifecycle rules.

Existing Payment Plans retain their saved commercial terms. InvoiceShelf's
invoice-number sequence remains unchanged.

| Setting | Status |
| --- | --- |
| Enable Payment Plans | Implemented |
| Default Invoice Relationship | Implemented |
| Default Schedule Mode | Implemented |
| Allowed Frequencies | Implemented |
| Default Frequency | Implemented |
| Default First Due Date Rule | Implemented |
| Default Interest Type | Implemented |
| Maximum Interest Percentage | Implemented |
| Require Down Payment | Implemented |
| Minimum Down Payment | Implemented |
| Maximum Installment Count | Implemented |
| Payment Plan Reference Format | Implemented |
| Installment Invoice Reference Format | Implemented |
| Automatically Generate Due Installment Invoices | Implemented |
| Generate Invoices Before Due Date | Implemented |
| Default Generated Invoice Status | Implemented |
| Generated Invoice Item Name Template | Implemented |
| Allow Editing Active Plans | Implemented |
| Allow Cancelling Active Plans | Implemented |
| Show Payment Plan Panel on Invoice Detail | Implemented; optional host hook |
| Show Create Payment Plan on Invoice Create | Implemented; optional host hooks |
| Allowed Parent Invoice Statuses | Implemented |
| Notify Before Installment Due Date | Implemented |
| Notify When an Installment Invoice Is Generated | Implemented |
| Penalty Invoice Status | Implemented |
| Penalty Invoice Delivery | Implemented |

The original proposal and the recommended settings for installment defaults,
allowed modes, grace periods, generated invoice delivery, penalty invoice
lifecycle, and customer-portal visibility are implemented as module settings.
This does not mean that every host-dependent UI surface is available on every
SDK version.

The module settings page exposes the following implemented settings:

**Feature and invoice integrations**

- Enable Payment Plans
- Show Payment Plan Panel on Invoice Detail
- Show Create Payment Plan on Invoice Create
- Allowed Parent Invoice Statuses

**Plan defaults and limits**

- Default Invoice Relationship and Allowed Invoice Relationship Modes
- Default Schedule Mode and Allowed Schedule Modes
- Default Installment Count and Maximum Installment Count
- Allowed Frequencies and Default Frequency
- Default First Due Date Rule and its day offset
- Default Interest Type, Allowed Interest Types, and Maximum Interest Percentage
- Require Down Payment and Minimum Down Payment
- Overdue Grace Period

**References and generated invoices**

- Payment Plan Reference Format
- Installment Invoice Reference Format
- Generated Invoice Item Name Template
- Default Generated Invoice Status
- Generated Invoice Template Source
- Generated Invoice Notes Template
- Automatically Email Generated Invoices
- Generated Invoice Attachment
- Penalty Invoice Status
- Penalty Invoice Delivery, recipients, and PDF attachment

**Automation, lifecycle, and notifications**

- Automatically Generate Due Installment Invoices
- Generate Invoices Before Due Date
- Allow Editing Active Plans
- Allow Cancelling Active Plans
- Notify Before Installment Due Date, including lead days, recipients, and
  channels
- Notify When an Installment Invoice Is Generated, including recipients and
  channels

**Customer portal API visibility**

- Show Payment Plans in the Customer Portal
- Show Future Installments
- Allow Customer Download of Generated Invoices
- Show Interest and Down-Payment Breakdown

The invoice-create and invoice-detail display settings are exposed on the
module settings page on every supported host. They affect inline UI only when
the active host supports the corresponding extension hooks. On an untouched
SDK 3.4 host, use the module's standalone Payment Plan workflows.

## Recommended Implementation Roadmap

### Completed Settings Release

1. Enable Payment Plans
2. Default Installment Count
3. Allowed Schedule Modes
4. Allowed Invoice Relationship Modes
5. Allowed Interest Types
6. Overdue Grace Period
7. Notification delivery
8. Generated invoice delivery
9. Customer portal API visibility

### Capability-Gated Host Integrations

1. Show Payment Plan Panel on Invoice Detail
2. Show Create Payment Plan on Invoice Create

These settings remain available on the module settings page. Their inline UI
effects are capability-gated by the corresponding host extension hooks. Their
absence must not prevent the module's standalone Payment Plan workflows from
operating.

### Remaining Host Capability Work

1. Replace module-owned compatibility contracts when official SDK contracts are
   released.
2. Add customer-portal UI/navigation registration when the SDK provides a
   customer-portal extension hook.

## Implementation and Verification Status

The settings described as implemented above are persisted per company and are
exposed through the module settings API and UI. Where a setting constrains a
financial action, the module enforces it in backend validation or policy logic
as well as in the relevant frontend controls.

Latest module verification on October 6, 2026:

- 124 Payment Plan tests passed with 592 assertions.
- Pint and the PaymentPlan Vite build passed.
- The current module documentation and compiled module asset are present.

`[PENDING VERIFICATION]` items are the initialized-host browser flow,
responsive screenshot comparison, and a clean full InvoiceShelf regression
run. The repository-wide typecheck remains a host/dependency check and is not
a PaymentPlan-only release gate.

The customer portal API visibility controls are implemented, but a customer
portal page/menu integration remains unavailable on SDK 3.4 because it does not
provide the required extension hook. Adopting official SDK contracts and adding
portal navigation are follow-up tasks for a host SDK that provides those
capabilities. Notification delivery failures are recorded; due reminders can
retry on later daily runs, while generated-invoice notification failures do not
have a dedicated retry worker yet.

## Explicitly Deferred or Proposed

- Draft parent invoice support is `[DEFERRED]`; only `SENT`, `VIEWED`, and
  `PARTIALLY_PAID` source invoices are currently eligible.
- PaymentPlan localization and settings information tooltips are
  `[PROPOSED]`; no module `lang` directory or tooltip implementation exists.
- A dedicated customer-portal navigation/page contribution is `[DEFERRED]`
  until the host SDK exposes the required extension hook.
- A two-column versus single-column edit-layout preference is
  `[PROPOSED]` and is not a current setting.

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
- Default Installment Count
- Default Frequency
- Default First Due Date Rule
- Default Interest Type
- Default Generated Invoice Status

### Limits and Validation

- Allowed Invoice Relationship Modes
- Allowed Schedule Modes
- Allowed Frequencies
- Allowed Interest Types
- Maximum Interest Percentage
- Require Down Payment
- Minimum Down Payment
- Maximum Installment Count
- Allowed Parent Invoice Statuses
- Overdue Grace Period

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

## Non-Configurable Accounting Safeguards

The following rules must remain fixed and must not be exposed as end-user
settings:

- Do not allow duplicate active Payment Plans for the same parent invoice.
- Do not allow generated installment invoices to become Payment Plan parents.
- Do not change InvoiceShelf's invoice-number sequence.
- Do not automatically rewrite existing Payment Plan references.
- Do not automatically rewrite existing Payment Plan schedules.
- Do not permit manual installment totals to exceed the financed total.
- Do not allow cancellation when payments, generated invoices, or other
  financial activity make cancellation unsafe.
- Do not bypass company isolation or Payment Plan abilities.
- Do not allow fully paid, cancelled, credit-note, or generated installment
  invoices to become Payment Plan parents.

## Out of Scope for the First Settings Release

- Changing InvoiceShelf's global invoice-number sequence
- Rewriting existing Payment Plan references
- Changing existing Payment Plan schedules automatically
- Automatic restructuring of plans with recorded payments
- A host-integrated customer-portal UI on SDK versions without a portal
  extension hook
- Settings that require unavailable SDK invoice extension contracts to affect
  core invoice views
