# InvoiceShelf Payment Plans

Payment Plans adds installment scheduling and financing to InvoiceShelf. It
creates a schedule for an existing invoice and can generate a normal
InvoiceShelf invoice for each installment. InvoiceShelf remains responsible for
invoice balances, payments, payment allocation, and customer credit; the module
does not create a separate payment ledger.

## Features

- Automatic or manually defined installment schedules
- Down payments and optional percentage or fixed interest
- Child or independent generated installment invoices
- Per-company defaults, limits, invoice references, and delivery settings
- Manual and scheduled invoice generation
- Payment progress derived from the generated InvoiceShelf invoices
- Optional due-date and invoice-generation notifications
- Company-scoped permissions and customer-portal API visibility controls

## Compatibility

- InvoiceShelf 3.x
- PHP 8.4.x
- InvoiceShelf Modules SDK 3.4.x or a later 3.x release

The module includes its own migrations and frontend asset. On an untouched
InvoiceShelf 3.x host with SDK 3.4, the standalone Payment Plans pages and API
work without Payment Plan changes to InvoiceShelf core files. Inline
invoice-create/detail controls and customer-portal navigation require
extension hooks not provided by SDK 3.4; use the standalone Payment Plans page
on that host.

## Install From Source

Install the module using the host's module installation process, or copy this
directory to `Modules/PaymentPlan` in the InvoiceShelf application. Then run
from the InvoiceShelf application root:

```bash
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

These commands enable the module and run its pending migrations. They do not
reset or reseed the InvoiceShelf database. The module name used by Artisan is
`PaymentPlan`; `payment-plan` is the public slug used for abilities and routes.

## Use

Open **Payment Plans** from the InvoiceShelf sidebar, then choose **Create
Payment Plan**. The module page is available at:

```text
/admin/modules/payment-plan
```

Company owners can configure company-specific behavior at **Admin → Settings →
Payment Plans** (`/admin/settings/payment-plan`).

See the [Payment Plans User Guide](docs/USER-GUIDE.md) for eligibility,
creation, schedules, generated invoices, payments, settings, and troubleshooting.

## Development

Development specifications, migration notes, implementation tracking, and
verification reports are kept in [`dev-docs/`](dev-docs/). They are intended
for contributors, not as end-user instructions.

## License

AGPL-3.0-only. See [LICENSE](LICENSE).
