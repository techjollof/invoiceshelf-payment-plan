# Payment Plans User Guide

Payment Plans lets you divide the unpaid balance of an InvoiceShelf invoice
into scheduled installments. The schedule and financing terms are managed by
this module. Generated installment invoices, payments, payment allocations,
and invoice balances continue to use InvoiceShelf's normal workflows.

## Open Payment Plans

Select **Payment Plans** from the InvoiceShelf sidebar. The list page shows
each plan's customer, original invoice, financed total, payment progress, and
status. Use its search and status filter to find a plan.

To create a plan, select **Create Payment Plan**. The standalone page is also
available at `/admin/modules/payment-plan`.

Company owners can manage defaults and rules at **Admin → Settings → Payment
Plans** (`/admin/settings/payment-plan`).

## Choose an Invoice

Select an eligible, unpaid or partially paid invoice belonging to the current
company. The default allowed invoice statuses are Sent, Viewed, and Partially
Paid; a company owner can change the allowed statuses in settings.

An invoice is not eligible if it has no outstanding balance, has no positive
total, is not a normal invoice, already has a Payment Plan, is itself a
generated installment invoice, or is already a child of another invoice.
Each source invoice can have only one Payment Plan. Once a plan has been
created for it, it cannot be selected for another plan, even if the earlier
plan is later cancelled.

## Create a Plan

The creation form guides you through the following steps:

1. **Select the original invoice.** Confirm that the customer and invoice are
   the intended ones.
2. **Configure the down payment.** Enter an amount in the company's currency.
   The remaining balance is calculated from the original invoice total.
3. **Configure interest.** Choose no interest, a percentage, or a fixed
   amount. Percentage interest is calculated on the balance after the down
   payment. The form displays percentages as normal values (for example,
   `10%`).
4. **Configure the schedule.** Choose Automatic or Manual, set the installment
   count, frequency, and first due date, then review the schedule.
5. **Choose the invoice relationship.** This controls how future generated
   installment invoices relate to the source invoice.
6. **Review and create.** Check the amounts, dates, and relationship before
   saving the plan as a draft.

The form displays entered amounts in major currency units: entering `500`
means 500 currency units, such as `$500.00`. Stored API/database amounts use
minor currency units.

### Automatic Schedule

Choose the installment count, frequency, and first due date. Supported
frequencies are weekly, bi-weekly, monthly, and quarterly, subject to the
company's allowed-frequency settings. The schedule divides the financed total
across the installments; any rounding remainder is added to the final
installment so the total reconciles exactly.

### Manual Schedule

Choose the installment count, frequency, and first due date. The module
populates installment dates using those values, and each date and amount can
be edited. The sum of all manual installment amounts must equal the financed
total exactly. It cannot be greater or less.

### Down Payment and Payments

Creating a plan records the down-payment terms; it does not itself record a
payment. Record an actual down payment against the original invoice through
InvoiceShelf's normal payment workflow. Payments against generated installment
invoices are also recorded through the normal InvoiceShelf workflow.

### Generated Invoice Relationship

- **Child invoice of parent** (default): generated installment invoices are
  linked to the selected source invoice as child invoices. The Payment Plan
  also retains its own source-invoice relationship.
- **Independent invoice**: generated invoices are standalone and have no
  parent-invoice link. The Payment Plan still retains its source-invoice
  relationship.

Both options use InvoiceShelf's normal invoice-number sequence. Payment Plan
references and installment references are separate reference values; they do
not replace or alter invoice numbers.

## Review, Confirm, and Service a Plan

After creation, the plan is a **Draft**. Review it on the plan detail page.
Confirming the draft changes it to **Active**. Depending on permissions and
the plan's state, the detail page may offer actions to edit, confirm, cancel,
or generate invoices.

Installment invoices can be generated one at a time or in a batch from the
plan detail page. An installment that already has an invoice is not duplicated
if generation is requested again.

If automatic generation is enabled in company settings, the host's scheduled
Laravel command generates due installments (or installments within the
configured lead time). The host must have its Laravel scheduler running for
this automation and scheduled reminders to run. Disabling automatic
generation does not disable manual generation.

The default status of a generated invoice and whether it is automatically
emailed are separate settings. A generated invoice marked Sent is not, by that
status alone, proof that an email was delivered.

## Track Payments

The plan detail page shows financial progress and installment progress:

- **Financial progress** is the amount paid against generated installment
  invoices compared with the financed total.
- **Installment progress** is the number of installments settled compared
  with the number scheduled.

These figures can differ when an invoice is partially paid. The module reads
payment and outstanding amounts from InvoiceShelf invoices; it does not keep a
second payment balance.

## Plan Status and Editing

- **Draft**: not yet confirmed; it can be reviewed and edited.
- **Active**: confirmed and being serviced. Editing depends on company policy
  and is blocked when generated invoices or payment activity make a change
  unsafe.
- **Completed**: the plan's installment obligations are settled.
- **Cancelled**: the plan has been cancelled, subject to its state and
  financial activity.

Cancellation is blocked when the plan has generated installment invoices,
payments against those invoices, or payment activity against the source
invoice that makes cancellation unsafe. Settings cannot override these
accounting safeguards.

## Company Settings

In **Admin → Settings → Payment Plans**, a company owner can control:

- **Feature availability:** enable or disable creation of new plans; control
  optional invoice-detail and invoice-create integrations when the host
  provides the required hooks.
- **Defaults:** initial invoice relationship, schedule mode, frequency,
  installment count, first due date rule, interest type, and generated invoice
  status.
- **Limits and eligibility:** allowed schedule modes, invoice relationships,
  interest types and frequencies; maximum interest and installment count;
  minimum/required down payment; allowed source-invoice statuses; and overdue
  grace period.
- **References and invoice content:** plan and installment reference formats,
  generated invoice item description, template source, notes, and attachment.
  Invoice numbers remain controlled by InvoiceShelf.
- **Automation and lifecycle:** scheduled invoice generation, how many days
  early invoices may be generated, and whether eligible active plans may be
  edited or cancelled.
- **Notifications:** reminders before installment due dates and notices when
  installment invoices are generated, including recipient and channel options.
- **Customer portal data:** whether plan summaries, future installments,
  invoice downloads, and financing breakdowns are included in the module's
  customer-portal API responses.

Settings are scoped to the current company. Defaults and restrictions apply
to new plans and actions; they do not silently rewrite existing plan terms,
references, or schedules.

### Host Version Notes

InvoiceShelf Modules SDK 3.4 does not provide the extension hooks needed for
the module to add actions and panels directly to the core invoice-create and
invoice-detail pages. On an untouched SDK 3.4 installation, create plans from
the standalone Payment Plans page. The related integration settings do not
add those missing host controls.

The module exposes customer-portal plan data through its API, but SDK 3.4 does
not provide a customer-portal navigation/page extension hook. Enabling portal
visibility therefore does not add a Payment Plans page to the customer
portal.

## Troubleshooting

**No invoice appears in the invoice selector**

Check that the invoice belongs to the active company, has a positive unpaid
balance, has an allowed status, is a normal invoice rather than a credit note,
and has not already been used for a Payment Plan or generated as a child
installment invoice.

**The manual schedule will not continue or save**

Check each date and amount. Every installment amount must be positive, and the
sum must equal the financed total after the down payment and interest.

**No installment invoice was generated automatically**

Confirm that the plan is Active, automatic generation is enabled for the
company, and an installment is due or within the configured lead time. Also
confirm that the InvoiceShelf scheduler is running. An installment with an
already-linked invoice will not create another one.

**A plan cannot be edited or cancelled**

The plan may be in a state that disallows the action, the company may have
disabled active-plan editing/cancellation, or financial activity may make
changing the plan unsafe. Generated invoices and payment history are
intentionally protected.
