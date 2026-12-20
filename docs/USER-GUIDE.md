# Payment Plans User Guide

## Before creating a plan

Open **Payment Plans** and select **Create Payment Plan**, or create one from
an eligible invoice. An eligible source invoice must belong to the selected
company, have a positive amount due, be in an allowed status, and not already
have a payment plan. Credit notes, fully paid invoices, invoices with a parent
relationship, and generated installment invoices are not eligible.

If a super administrator disables Payment Plans globally, companies can still
view existing plans but cannot create or change plans. If Payment Plans are
disabled for only the current company, the company settings page allows only
the enable switch until the feature is turned back on.

## Create a plan

The creation form uses the current source invoice balance:

- **Original amount** is the source invoice total and is read-only.
- **Already paid** is the amount already applied to the source invoice.
- **Outstanding to finance** is the source invoice amount due minus the down
  payment. This becomes the payment plan principal.
- **Down payment** is separate from the installment schedule. Record its
  collection through InvoiceShelf's normal payment flow against the source
  invoice; the plan does not create a separate payment record.
- **Interest** can be none, a percentage, or a fixed amount, subject to the
  company settings. Interest is included in the installment amounts.
- **Invoice relationship** controls whether generated invoices are child
  invoices of the source invoice or independent invoices linked by reference.

Choose an automatic schedule to distribute the total by the selected frequency,
or choose a manual schedule to enter every due date and amount. A manual
schedule must equal the financed principal plus interest. The down payment is
excluded from that schedule.

All plan amounts follow the source invoice currency. Whole-unit currencies
accept no decimal fraction; three-decimal currencies retain three decimal
places. Automatic schedules keep the exact total by assigning any minor-unit
rounding remainder to the final installment.

Creating a plan creates a draft. Confirm the draft before generating
installment invoices.

## Generated installment invoices and payments

Each schedule row can generate a normal InvoiceShelf invoice. The invoice total
already includes that row's principal and interest components.

- Use **Generate** for an individual unissued row.
- Use **Generate All Missing** to generate every unissued row.
- The scheduler can generate missing invoices automatically before their due
  dates when enabled in company settings.
- A row with a sent invoice and an outstanding balance shows **Make Payment**.
  It opens InvoiceShelf's normal payment form with that invoice and its current
  outstanding amount already selected.
- A partially paid row keeps **Make Payment** available for the remaining
  balance.
- A draft invoice shows **View invoice**. Release it through InvoiceShelf's
  normal invoice action before recording payment.
- A fully paid row shows **Paid** and **View invoice**.
- Record and manage payments using InvoiceShelf's normal invoice payment
  screens. Payment Plans reads the generated invoice's paid status, balance,
  and payment allocations to calculate progress and payment history.

Payment Plans does not create a separate payment record. When the source invoice
is fully paid, every generated installment invoice is closed as paid and the
plan is completed. When every generated installment invoice is fully paid, the
source invoice is closed as paid and the plan is completed. This status mirror
does not create a second payment or allocation, so the customer is never
charged twice. A mirrored invoice cannot receive a new allocation through the
normal payment workflow.

Plans that were already settled before this synchronization was installed are
repaired by the scheduled service. Run `php artisan payment-plan:service` once
after deployment to update existing plans immediately.

The Activity section on the plan detail page includes live payment-allocation
entries. Each entry shows the amount allocated to the selected installment,
payment number, payment date, and the staff member who recorded it. A single
host payment allocated across multiple installments appears once for each
allocation amount.

## Draft and schedule management

Before any installment invoice is generated or payment is recorded, a draft
schedule can be changed safely:

- edit plan terms;
- merge two or more installments;
- split an installment into two or more rows;
- reschedule selected due dates;
- delete an installment and carry its amount to another row;
- recalculate an automatic schedule.

Once an installment invoice is generated or an installment has payment
activity, the financial structure is locked. This protects issued documents
and payment history from being rewritten.

## Plan states and progress

- **Draft** plans can be reviewed, changed, confirmed, or deleted while they
  have no protected financial activity.
- **Active** plans can generate missing installment invoices. Their displayed
  state is derived from current invoice balances, so the detail page can show
  **Completed** immediately after the last installment is paid; the scheduled
  service still persists the lifecycle status.
- **Partially paid** is an active plan with both paid and outstanding generated
  installment invoice balances.
- **Expired** is an active plan with an outstanding balance after its final due
  date. It is read-only until the outstanding invoices are resolved.
- **Completed** plans have no outstanding generated installment invoices or
  linked sent penalty invoices. A draft penalty is shown as pending release and
  is excluded until it is sent.
- **Cancelled** plans are read-only.

The plan detail page shows financial progress in currency and schedule progress
as the number of fully settled installments. A partially paid installment
increases financial progress without counting as fully settled.

## Source-invoice reconciliation

Payment Plans compares the source invoice snapshot with the current source
invoice when a plan is viewed, edited, confirmed, or used to generate an
installment invoice. It requires review when the source invoice total, customer,
currency, or amount due changes.

For a lower source balance:

- A draft automatic schedule can be regenerated to the revised principal.
- A draft manual schedule requires revised row amounts.
- An active plan with no generated installment invoices can reduce its
  automatic schedule, or accept revised manual amounts.

Plans with generated installment invoices are review-only. The module will not
alter or delete issued invoices during reconciliation. Source identity changes
or an increased source balance also require administrator review rather than
automatic schedule changes.

## Overdue penalties

If enabled when the plan is created, penalty terms are copied to the plan:

- grace period after a due date;
- percentage or fixed amount;
- maximum amount per generated penalty charge, if configured;
- each overdue installment or the remaining plan balance.

After the grace period, the scheduled service creates a normal linked
InvoiceShelf penalty invoice. Penalties are assessed once per configured scope,
do not compound, and are paid through the normal InvoiceShelf payment flow.
Penalty invoices can be configured as sent immediately or as drafts for review.
A draft is not collectible, is excluded from the plan and portal amount due,
and appears as pending release. Send it through InvoiceShelf's normal invoice
action to set its due date to the release date. Releasing a draft penalty
reopens a completed plan until the penalty is settled.

Deleting an unissued draft penalty through InvoiceShelf records a payment-plan
waiver. Sent penalty invoices are not changed by Payment Plan; use InvoiceShelf
credit or cancellation behavior where appropriate.

## Notifications and email

Company settings can send due-date reminders before an installment is due and
notifications when an installment invoice is generated. Recipients can include
the customer, company users, or both, using the enabled email or in-app
channels.

Automatic email delivery of a generated installment invoice is a separate
setting from the generated-invoice notification. Invoice status, successful
generation, and successful email delivery are separate outcomes.

Penalty-invoice delivery is also separate from its status. It is off by default
and can notify the customer, company users, or both when a penalty first
reaches sent. Delivery uses the existing host queue and does not change
financial balances.

## Customer portal

Company settings can expose payment plans in the customer portal. Customers see
only their own plans and installments. Administrators can choose whether future
unissued installments, interest and down-payment breakdowns, and generated
invoice download links are visible.

The customer portal exposes schedule and generated-invoice information only; it
does not add a separate Payment Plan payment workflow.
