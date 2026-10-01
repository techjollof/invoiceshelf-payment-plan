# Payment Plans User Guide

Payment Plans divides the unpaid balance of an InvoiceShelf invoice into scheduled installments. The module stores the financing terms and schedule, while InvoiceShelf continues to own invoices, invoice numbers, payments, allocations, balances, customers, and email delivery.

This guide covers the normal company-user workflow. For every company setting, see [Payment Plans Settings](SETTINGS.md). For integrations and API payloads, see the [API Reference](API.md).

## Before You Begin

The module must be enabled and migrated in the InvoiceShelf host. Your user must have the Payment Plan ability required for the action you want to perform. Company settings may also restrict which schedule modes, frequencies, interest types, relationship modes, and source invoice statuses are available.

On an untouched host using InvoiceShelf Modules SDK 3.4, use the standalone Payment Plans page. The SDK does not provide all hooks required for the module to add controls directly to the core invoice-create, invoice-detail, or customer portal navigation views.

## Open Payment Plans

Select **Payment Plans** from the InvoiceShelf sidebar, or open `/admin/modules/payment-plan`. The list shows the customer, source invoice, Payment Plan reference, financed amount, payment progress, and status. Use search, status filters, sorting, and pagination to locate a plan.

Select **New Payment Plan** to start a plan. The settings page is available at `/admin/settings/payment-plan` to users with the `manage module settings` ability.

## Select an Eligible Invoice

Choose a normal InvoiceShelf invoice from the active company. The invoice must have a positive outstanding balance and a status allowed by **Allowed Parent Invoice Statuses**. The default allowed statuses are Sent, Viewed, and Partially Paid.

The selector excludes invoices that:

- Are fully paid, cancelled, or credit notes.
- Have no positive outstanding balance.
- Already have a Payment Plan.
- Are generated installment invoices.
- Already have a parent invoice relationship.
- Belong to another company.

Each source invoice can have only one Payment Plan. A cancelled plan does not make the source invoice selectable again, because allowing reuse could create duplicate or conflicting financing records.

Review the customer, invoice number, total, amount already paid, and amount still outstanding before continuing.

## Create a Payment Plan

The creation form uses the source invoice to determine the customer, currency, precision, and outstanding balance. The normal workflow is:

1. Select an eligible source invoice.
2. Enter or review the down payment.
3. Choose the interest method and value.
4. Choose Automatic or Manual scheduling.
5. Set the installment count, frequency, and first due date.
6. Choose the generated invoice relationship.
7. Review the calculated totals and schedule.
8. Save the plan as a draft.

The form displays normal currency units. Entering `500` means 500 currency units, such as `$500.00`. API and database monetary values use integer minor units, so a two-decimal currency represents `$500.00` as `50000`.

### Down Payment

A down payment reduces the balance that is financed by the installments. It must not be negative or greater than the source invoice amount, and it must satisfy the company's minimum down payment rules.

Creating a plan records the down-payment term. It does not record a payment. Record an actual down payment against the source invoice through InvoiceShelf's normal payment workflow. The source invoice balance and payment allocations remain the accounting source of truth.

### Interest

The available interest methods are:

- **None**: no interest is added.
- **Percentage**: interest is calculated using the configured percentage and the module's financing rules.
- **Fixed amount**: a fixed currency amount is added.

The company may disable one or more methods or set a maximum percentage. The form displays a percentage as a normal value, such as `10%`; API clients use basis points, where `10%` is `1000`.

## Choose a Schedule

### Automatic Schedule

Automatic mode calculates the installment amounts and dates from the financed total, installment count, frequency, and first due date. Supported frequencies are weekly, biweekly, monthly, and quarterly, subject to company settings.

The module allocates rounding differences so that the installment total reconciles exactly with the financed total. Any remaining minor-unit difference is applied to the final installment.

### Manual Schedule

Manual mode allows the user to review and edit each installment date and amount. The date is populated automatically from the selected first due date rule but remains editable.

Every manual installment amount must be positive, and the sum of all manual installments must equal the financed total exactly. The total cannot be higher or lower. The backend applies this rule even if a client-side form is bypassed.

The installment count, frequency, and date settings still describe the plan and are used when the form creates the initial manual rows. The user may then adjust the individual rows within the validation rules.

## Choose the Generated Invoice Relationship

The relationship controls how invoices are created when installments are generated:

- **Child invoice of parent**: the generated invoice is linked to the selected source invoice. This is the default and preserves a visible parent-child relationship.
- **Independent invoice**: the generated invoice is standalone and has no parent invoice relationship. The Payment Plan still retains its own source invoice reference.

Both modes create normal InvoiceShelf invoices and use the normal InvoiceShelf invoice-number sequence. The Payment Plan reference and installment reference are separate identifiers and do not replace the invoice number.

## Review and Confirm

A newly saved plan starts in **Draft** status. Review the customer, source invoice, down payment, interest, financed total, relationship mode, installment dates, installment amounts, and reference values.

Confirming a draft changes it to **Active**. Active plans can be serviced and can generate installment invoices, subject to company settings and permissions.

## Generate Installment Invoices

Installment invoices can be generated:

- Individually from a specific installment.
- In batch for all pending installments on a plan.
- Automatically by the Laravel scheduler for due installments.

Only active plans can generate invoices. If an installment already has an invoice, requesting generation again returns or uses the existing invoice instead of creating a duplicate.

The generated invoice uses the source invoice currency and applicable exchange-rate rules. Its InvoiceShelf invoice number is generated by InvoiceShelf. The module separately applies the configured installment reference, item name, notes, template source, status, and optional attachment behavior.

Automatic generation requires:

- The plan to be Active.
- **Automatically Generate Due Installment Invoices** to be enabled.
- The installment to be due or within **Generate Invoices Before Due Date**.
- The host Laravel scheduler to be running.

Turning off automatic generation does not remove the manual generation action.

## Record Payments

Record payments through InvoiceShelf's normal payment workflow:

- Record a down-payment transaction against the original source invoice.
- Record installment payments against the generated installment invoices.

The module reads InvoiceShelf balances and payment allocations to calculate progress. It does not maintain a second payment ledger. Generated invoice status and email delivery also remain separate: an invoice marked Sent is not proof that an email was delivered.

## Monitor Progress

The plan detail page displays financial and installment progress.

**Financial progress** compares the amount paid on generated installment invoices with the financed total. **Installment progress** compares settled installments with the total number scheduled.

The two measures can differ. For example, a partially paid invoice can increase financial progress without marking the installment as fully settled.

The detail view also shows the source invoice, generated invoices, due dates, amounts, payment status, and any available relationship information.

## Plan Statuses

- **Draft**: the plan has been created but not confirmed.
- **Active**: the plan is confirmed and can be serviced.
- **Completed**: the installment obligations have been settled.
- **Cancelled**: the plan has been cancelled and cannot continue.
- **Expired**: the plan has passed its applicable lifecycle conditions without remaining serviceable.

Available actions depend on status, permissions, company settings, generated invoices, and payment activity.

## Edit, Delete, or Change a Schedule

Draft plans can normally be reviewed and edited before confirmation. Active-plan editing and cancellation are controlled by **Allow Editing Active Plans** and **Allow Cancelling Active Plans**.

Those settings do not bypass financial safeguards. Editing or cancellation may remain blocked when the plan has generated invoices, recorded payments, source-invoice activity, or another condition that would make changing the financial record unsafe.

Draft plans with no generated invoice or payment activity can also be deleted. Draft installments can be deleted, merged, split, rescheduled, or recalculated before invoice generation. These actions preserve the financed total and are recorded in the plan activity list.

Cancelling a plan does not delete the source invoice or generated InvoiceShelf invoices.

## Notifications and Email

The module can notify customers and company users before an installment is due and after an installment invoice is generated. Company settings control whether notifications are enabled, how many days before the due date reminders are sent, recipients, and delivery channels.

Automatic emailing of generated invoices is a separate setting from generated-invoice notifications. It also has separate controls for the invoice PDF attachment and the generated invoice status.

Email behavior depends on the host InvoiceShelf mail configuration. Failed deliveries are recorded according to the module's notification handling and do not change the invoice's accounting status.

## Customer Portal Data

The module can expose Payment Plan data through its customer portal API. Company settings control whether plans are visible, whether future installments are included, whether generated invoices can be downloaded, and whether interest and down-payment details are shown.

SDK 3.4 does not provide a customer portal navigation hook. Enabling portal visibility therefore exposes module-owned API data but does not add a Payment Plans page or menu item to the customer portal.

## Permissions

Payment Plan actions are protected by InvoiceShelf abilities. Typical abilities include viewing plans, creating plans, updating plans, cancelling plans, and generating installment invoices. Company settings require the separate `manage module settings` ability.

A user may see a plan but still be unable to edit, cancel, generate invoices, or change settings. The available actions are determined by both authorization and the plan's current state.

## Configuration Overview

The company settings page controls:

- Feature availability and optional inline invoice integrations.
- Default schedule mode, frequency, installment count, due-date rule, interest type, and invoice relationship.
- Allowed schedule modes, frequencies, interest types, invoice relationships, and parent invoice statuses.
- Down-payment requirements, interest limits, installment limits, and overdue grace periods.
- Payment Plan and installment reference formats.
- Generated invoice status, template source, item name, notes, email delivery, and PDF attachment.
- Automatic generation timing and active-plan editing or cancellation.
- Due reminders, generated-invoice notifications, recipients, and channels.
- Customer portal API visibility and financial breakdown visibility.

Read [Payment Plans Settings](SETTINGS.md) for the default values, supported options, placeholders, and host limitations for every setting.

## Troubleshooting

### No invoice appears in the selector

Confirm that the invoice belongs to the active company, has a positive outstanding balance, has an allowed status, is a normal invoice, and has not already been used as a Payment Plan parent or generated installment invoice.

### The manual schedule cannot be saved

Check that every installment amount is positive and that the total equals the financed total exactly. Also check the maximum installment count, allowed schedule mode, allowed frequency, and date values.

### The percentage or amount looks wrong

The web form uses normal currency and percentage values. `500` means 500 currency units and `10%` means ten percent. API clients must use minor currency units for amounts and basis points for percentages.

### An installment invoice was not generated

Confirm that the plan is Active, the installment is pending, the user has the generation ability, and no invoice is already linked to the installment. For automatic generation, confirm the company setting and Laravel scheduler.

### A generated invoice was not emailed

Check the company's InvoiceShelf mail configuration, **Automatically Email Generated Invoices**, notification settings, and attachment setting. Generated invoice status does not guarantee email delivery.

### An action is missing

Check the user's ability, the plan status, the source invoice eligibility, company settings, and whether the host supports the optional inline extension hook. On SDK 3.4, use the standalone Payment Plans page when invoice-create, invoice-detail, or customer portal controls are unavailable.
