# InvoiceShelf Payment Plans

Payment Plans is a drop-in InvoiceShelf module for turning an eligible invoice balance into a scheduled installment plan. It supports down payments, interest, automatic and manual schedules, generated installment invoices, payment progress, notifications, company settings, and customer portal API data.

The module uses InvoiceShelf's existing invoices, payments, allocations, balances, customers, authorization, and notification workflows. It does not create a second payment ledger and does not replace InvoiceShelf invoice numbering.

## Features

- Automatic or manually defined installment schedules.
- Weekly, bi-weekly, monthly, and quarterly frequencies.
- Optional down payments and percentage or fixed interest.
- Child or independent generated installment invoices.
- Normal InvoiceShelf invoice numbers with separate Payment Plan references.
- Idempotent installment generation with source-currency exchange-rate handling.
- Draft-plan schedule tools: delete, merge, split, reschedule, and recalculate.
- Activity history for plan, schedule, and invoice-generation changes.
- Company-scoped settings, permissions, limits, and notification controls.
- Manual, batch, and scheduled installment invoice generation.
- Progress calculated from InvoiceShelf invoice balances and payments.
- Customer portal Payment Plan API responses.
- Optional invoice-create and invoice-detail integrations when host extension hooks are available.

## Compatibility

| Component | Requirement |
| --- | --- |
| InvoiceShelf | Compatible `3.x` release |
| InvoiceShelf Modules SDK | `3.4.x` or later compatible `3.x` release |
| PHP | `8.4.x` |
| PHP extension | `ext-json` |
| Database | MySQL, PostgreSQL, or SQLite supported by InvoiceShelf |

The module owns its migrations, routes, services, actions, models, policies, frontend asset, abilities, menu registration, scheduler registration, and uninstall cleanup. It uses module-owned host adapters for InvoiceShelf customer, invoice, settings, delivery, and notification services.

SDK 3.4 does not expose every extension hook needed to add controls directly to InvoiceShelf's core invoice-create, invoice-detail, and customer-portal navigation views. On an untouched SDK 3.4 host, use the standalone Payment Plans page. The module remains functional without those optional inline integrations.

The module never patches, replaces, or requires edits to InvoiceShelf core
source files. Invoice-page integrations are capability-detected at runtime and
are used only when the host exposes the matching official extension contract.
This keeps the module drop-in safe across host updates; when a host does not
provide a hook, the related inline control is unavailable and the standalone
Payment Plans workflow remains supported.

## Installation

Install the module through the host's normal InvoiceShelf Modules process, or place this directory at `Modules/PaymentPlan`. The module directory must include `module.json`, `composer.json`, `src/`, `database/`, `resources/`, and the compiled `dist/init.js` asset.

Run these commands from the InvoiceShelf application root:

```bash
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

The Artisan module name is the installed module name. If the host reports that no registry row exists, run `php artisan module:list` and use the exact registered name, or run `php artisan modules:sync-abilities` without an argument.

Installation does not reset or reseed the InvoiceShelf database. Do not run `migrate:fresh`, delete the database volume, or manually create the module tables.

## Upgrade

Replace the existing `Modules/PaymentPlan` directory with the new module version and run:

```bash
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

Run `pnpm build` when module frontend source or host frontend integration files have changed. Existing plans and generated InvoiceShelf invoices are retained.

## Quick start

1. Enable the module and run its migrations.
2. Synchronize the module abilities.
3. Grant the required abilities to company roles.
4. Review **Admin -> Settings -> Payment Plans**.
5. Open **Payment Plans** from the InvoiceShelf sidebar.
6. Select **Create Payment Plan** and choose an eligible invoice.
7. Review the schedule and confirm the plan.
8. Generate installment invoices manually, in batch, or through the scheduler.
9. Manage draft schedules before financial activity begins.
10. Record payments through the normal InvoiceShelf payment workflow.

The standalone page is normally available at `/admin/modules/payment-plan`. The settings page is normally available at `/admin/settings/payment-plan`.

## Important behavior

Only normal, positive, unpaid or partially paid invoices in the active company can be selected. An invoice cannot be selected if it already has a Payment Plan, is a generated installment invoice, is already a child invoice, or has a disallowed status.

The default generated invoice relationship is **Child invoice of parent**. **Independent invoice** mode is also supported. Both modes use InvoiceShelf's normal invoice-number sequence.

The module records the Payment Plan terms but does not record a down-payment transaction. Record the down payment against the source invoice and installment payments against generated invoices through InvoiceShelf.

The frontend displays major currency units, while API and database monetary values use integer minor units. Percentage interest uses basis points: `10%` is submitted as `1000` and `100%` as `10000`.

Generated installment invoices preserve the source invoice currency and exchange
rate. Repeating a request for an installment that already has an invoice returns
the existing invoice instead of creating a duplicate.

## Draft Schedule Management

Before an installment invoice or payment exists, authorized users can delete a
draft plan or change its schedule by deleting, merging, splitting, rescheduling,
or recalculating installments. These operations preserve the financed total and
record an activity entry.

Once financial activity exists, the module blocks changes that could invalidate
the accounting record. Generated InvoiceShelf invoices and recorded payments are
never deleted or rewritten by these schedule operations.

## Permissions

Assign the module abilities to company roles after enabling the module:

- `payment-plan:view`
- `payment-plan:create`
- `payment-plan:update`
- `payment-plan:cancel`
- `payment-plan:delete`
- `payment-plan:generate-invoice`

Company settings require InvoiceShelf's separate `manage module settings`
ability. A user's available actions also depend on the plan state and existing
financial activity.

## Automation

The module registers a daily `payment-plan:generate-invoices` scheduled command.
Keep the host Laravel scheduler running for automatic invoice generation and due
reminders. Manual invoice generation remains available when automation is off.

## Documentation

- [Payment Plans User Guide](docs/USER-GUIDE.md) explains operator workflows, schedules, payments, settings, and troubleshooting.
- [End-User Settings](docs/SETTINGS.md) documents the company configuration options and their effects.
- [API Reference](docs/API.md) documents authentication, endpoints, payloads, validation, permissions, and response behavior.

## Development

The module source is organized as follows:

```text
src/       PHP services, actions, contracts, adapters, policies, and routes
database/  module migrations and factories
resources/ frontend source
tests/     unit and feature tests
dist/      compiled module frontend asset
docs/      user and API documentation
```

From the InvoiceShelf host checkout:

```bash
vendor/bin/pint --dirty --format agent
php artisan test --compact Modules/PaymentPlan/tests
pnpm build
```

Test the module on a clean compatible host, with existing company data, with same- and foreign-currency invoices, with both invoice relationship modes, and with repeated invoice-generation requests.

## License

AGPL-3.0-only. See [LICENSE](LICENSE).
