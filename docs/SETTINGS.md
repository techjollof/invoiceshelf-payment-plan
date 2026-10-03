# Payment Plan Settings

Payment Plan settings are scoped to one InvoiceShelf company. Most settings
govern new plans and future generated invoices. Financial terms, invoice
relationship, and overdue penalty terms are copied to each plan at creation, so
later setting changes do not rewrite an existing plan.

## Payment Plans

- **Enable Payment Plans** allows users with the create ability to make plans.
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
  planned first installment for source invoices with no previous payment.
  Configure the minimum as an amount or percentage of the source invoice total.
- **Maximum installments** caps new plan schedules.
- **Allowed parent invoice statuses** controls which source invoices can be
  selected.

## Invoice generation and notifications

- **Payment plan and installment invoice reference formats** define generated
  references. The required placeholders are shown by the settings validation.
- **Generated invoice item name** controls the installment item label.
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
- **Penalty basis** creates one penalty for each overdue installment or one
  penalty for the remaining plan balance.

Penalty invoices are separate, linked InvoiceShelf invoices. They are assessed
once for their scope, do not compound, and are settled through the normal
InvoiceShelf payment flow.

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
