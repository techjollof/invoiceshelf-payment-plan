# InvoiceShelf Payment Plans

Payment Plans is an InvoiceShelf module for turning the outstanding balance of
one eligible invoice into a managed installment schedule.

## Accounting and collection model

- A plan snapshots the source invoice total, already-paid amount, outstanding
  amount, customer, and currency when it is created.
- The plan snapshots the source invoice `due_amount`; the down payment is
  deducted from that amount to determine the financed principal.
- A down payment is not an installment. Record its collection through
  InvoiceShelf's normal payment flow against the source invoice.
- Interest is calculated only on the post-down-payment financed principal and
  included in the scheduled installment amounts.
- Each generated installment is a normal InvoiceShelf invoice. Record payment
  against that invoice through the standard InvoiceShelf payment flow.
- Overdue penalties are separate linked InvoiceShelf invoices. They are also
  paid through the standard payment flow.
- The module does not maintain a separate payment ledger or payment endpoint.

This keeps generated invoice numbers, payment history, balances, PDFs, email
delivery, and reporting in the InvoiceShelf host application.

## Features

- Eligible source-invoice search with customer, invoice number, reference, and
  email matching.
- Automatic and manual schedules with weekly, biweekly, monthly, and quarterly
  frequencies.
- Separate down payments and partial source-invoice payment support.
- Percentage or fixed interest, allocated across installments.
- Child or independent generated installment invoices.
- Manual generation, batch generation, and scheduled early generation of
  installment invoices.
- Draft schedule controls: merge, split, delete, reschedule, and recalculate.
- Source-invoice reconciliation detection and safe reconciliation for
  unissued schedules.
- Company-configurable overdue penalties, grace periods, notifications, and
  generated-invoice behavior.
- Customer portal schedule visibility and optional generated-invoice downloads.
- Activity history, plan progress, installment progress, and linked charges.

## Installation

Runtime PHP classes live in `app/`, matching InvoiceShelf's module runtime
autoloader. Current hosts do not merge module Composer files; module loading
does not require enabling the Composer merge plugin.

From the InvoiceShelf application root:

```bash
composer dump-autoload
php artisan install:module PaymentPlan 1.0.0
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

For an already installed module, run the normal InvoiceShelf migration and
module ability synchronization process. Installation and upgrades apply pending
migrations only; they do not reset, reseed, or delete InvoiceShelf data.

## Scheduled operations

Run the host Laravel scheduler. The module registers these daily commands:

```bash
php artisan payment-plan:generate-invoices
php artisan payment-plan:service
```

`payment-plan:generate-invoices` creates eligible missing installment invoices
according to each company's generation lead time. `payment-plan:service`
assesses overdue penalties, checks plan completion, and delivers configured
due-date reminders.

## Permissions

Assign these abilities to company roles:

- `payment-plan:view`
- `payment-plan:create`
- `payment-plan:update`
- `payment-plan:cancel`
- `payment-plan:delete`
- `payment-plan:generate-invoice`

Reconciliation uses `payment-plan:update`. Module settings require the
InvoiceShelf `manage module settings` ability.

## Development

```bash
vendor/bin/pint --dirty --format agent
php artisan test --compact --bootstrap Modules/PaymentPlan/tests/bootstrap.php Modules/PaymentPlan/tests
pnpm exec vite build --config Modules/PaymentPlan/vite.config.mjs
```

The test bootstrap registers the host runtime loader before test discovery and
loads the module's test and factory namespaces without host Composer changes.

See [User Guide](docs/USER-GUIDE.md), [Settings](docs/SETTINGS.md), and
[API Reference](docs/API.md).
