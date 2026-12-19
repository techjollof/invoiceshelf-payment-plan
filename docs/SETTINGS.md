# Payment Plan Settings

Payment Plan settings are scoped to one InvoiceShelf company. Most settings
govern new plans and future generated invoices. Financial terms, invoice
relationship, and overdue penalty terms are copied to each plan at creation, so
later setting changes do not rewrite an existing plan.

Changing Payment Plan settings requires InvoiceShelf's existing **manage module
settings** permission.

Super administrators may also disable Payment Plans globally from the module's
administration settings page. A global disable leaves existing plans viewable
but blocks new write actions for every company. When a company disables Payment
Plans, only the company enable switch remains editable until the feature is
enabled again.

## Payment Plans

- **Enable Payment Plans** allows users with the create ability to make plans
  for the current company.
- **Show invoice detail panel** shows payment-plan relationships on invoices.
- **Show invoice-create option** shows the create-payment-plan option while
  creating an invoice.

## Schedule defaults

- **Invoice relationship**: generate a child invoice of the source invoice or
  an independent invoice linked by reference.
- **Schedule mode**: automatic or manual by default.
- **Auto-distribute manual installments**: pre-fills a manual schedule evenly;
  users may still adjust it before saving.
- **Default frequency**: weekly, biweekly, monthly, or quarterly.
- **Default installment count**: starting number of schedule rows.
- **First due date**: today, source invoice due date, a number of days after
  confirmation, or a number of days after the source invoice date.
- **Interest type**: none, percentage, or fixed amount.
- **Generated invoice status**: create installment invoices as draft or sent.

## Limits and validation

- **Allowed schedule modes**, **invoice relationships**, **frequencies**, and
  **interest types** limit choices available in the create and edit forms.
- **Maximum interest percentage** limits percentage interest for new or
  editable plans.
- **Require initial payment** and **minimum initial payment** enforce a
  separate down payment for source invoices, in addition to any payments
  already recorded against the source invoice.
  Configure the minimum as an amount or percentage of the source invoice total.
- **Maximum installments** caps new plan schedules.
- **Allowed parent invoice statuses** controls which source invoices can be
  selected.
- Fixed monetary values use the source invoice currency precision. For example,
  JPY accepts whole units and KWD accepts three decimal places.

## Invoice generation and notifications

- **Payment plan and installment invoice reference formats** define generated
  references. The required placeholders are shown by the settings validation.
- **Generated invoice item name** controls only the short installment line-item
  label. Relationship and Payment Plan metadata are added once to the item
  description, so the generated invoice does not display the same block twice.
- **Automatically generate due invoices** enables scheduled creation.
- **Generate before due date** is the number of days before a due date that the
  scheduler may create a missing installment invoice.
- **Generated invoice template source** uses the source invoice template or the
  company default template.
- **Automatically email generated invoices** sends newly generated installment
  invoices through InvoiceShelf.
- **Generated invoice attachment** controls whether a PDF is attached.
- **Generated invoice notes** can include supported schedule and invoice
  placeholders.
- **Due-date notifications** and **invoice-generated notifications** control
  whether notices are sent, their lead time, recipients, and channels.

## Overdue penalties

- **Overdue grace period** is the number of days after an installment due date
  before it is considered overdue for penalty assessment.
- **Enable overdue penalties** applies the configured penalty terms to new
  plans.
- **Penalty type** is percentage or fixed amount.
- **Penalty percentage** or **penalty amount** supplies the selected value.
- **Maximum penalty amount per charge** caps one generated penalty invoice.
  `0` means no cap; it is not a lifetime cap for the plan.
- **Penalty scope** creates one penalty for each overdue installment or one
  penalty for the remaining plan balance.
- **Penalty invoice status** creates the linked penalty invoice as sent or as a
  draft for review. The default is sent.

Penalty invoices are separate, linked InvoiceShelf invoices. They are assessed
once for their scope, do not compound, and are settled through the normal
InvoiceShelf payment flow. They are untaxed and due on the date they become
sent. A draft is not included in plan balances until a user releases it with
InvoiceShelf's normal send action.

## Penalty delivery

- **Automatically notify for penalty invoices** controls operational delivery;
  it is off by default.
- Choose whether to notify the customer, company users, or both. At least one
  recipient is required when automatic delivery is enabled.
- **Attach PDF to customer email** uses InvoiceShelf's PDF generator.

Delivery settings are read when the invoice is sent. The module records each
recipient type and channel once and uses the host queue's retry behavior. A
delivery failure is shown on the plan detail page without changing the invoice
or payment state.

## Customer portal and lifecycle

- **Allow editing active plans** permits editing only while there are no
  generated installment invoices and no installment payments.
- **Allow cancelling active plans** permits cancellation only while there are
  no generated installment invoices and no installment payments.
- **Show Payment Plans in the customer portal** enables the customer portal
  endpoints.
- **Show future installments** controls whether customers can see unissued
  future schedule rows.
- **Allow generated-invoice downloads** controls portal PDF download links.
- **Show interest and initial-payment breakdown** controls financial breakdown
  fields in the portal response.

The host scheduler must run for automatic invoice generation, overdue penalty
assessment, plan completion checks, and due-date reminders.
