# Payment Plan Drop-in Migration

Date started: 2026-09-24

## Purpose

Move Payment Plan from a feature integrated directly into the InvoiceShelf
repository to a package that can be installed into a compatible InvoiceShelf
3.x host without copying Payment Plan code into host files.

The migration must preserve the current Payment Plan behavior:

- payment plan list, create, edit, and detail pages
- automatic and manual schedules
- down payments and interest
- child and independent installment invoice modes
- normal InvoiceShelf invoice numbering
- Payment Plan and installment references
- existing InvoiceShelf payment and allocation behavior
- duplicate prevention and idempotent invoice generation
- multi-company isolation and permissions
- scheduled installment invoice generation
- invoice-create and invoice-detail integrations

## Current position

The module already has the SDK package shape:

- `module.json` schema version 2
- module-owned migrations
- module-owned API routes
- module-owned services, actions, models, policies, and tests
- module-owned frontend pages
- module-owned uninstall cleanup
- module-owned permissions and menu registration

Phase 2 is implemented for the currently installed SDK 3.4. The module uses
official SDK contracts where they exist and owns temporary fallback contracts
only for customer reads, invoice reads, and normal invoice creation, which SDK
3.4 does not provide.

The module now owns its invoice-create and invoice-detail frontend
contributions, and its scheduler registration. The host retains only generic
SDK 3.4 fallback-contract bindings and infrastructure adapters for capabilities
that are not yet present in the installed SDK.

## Host code currently required

The following host files still contain Payment Plan integration:

- `app/Platform/Modules/ModuleServiceProvider.php`
- `app/Platform/Modules/Infrastructure/EloquentCustomerReader.php`
- `app/Platform/Modules/Infrastructure/EloquentInvoiceReader.php`
- `app/Platform/Modules/Infrastructure/EloquentInvoiceCreator.php`

These files must not be removed until equivalent generic host contracts and
extension points are available.

## Migration phases

### Phase 1: Package boundary

Status: complete

- Keep all current behavior working.
- Record the host coupling and migration order.
- Make frontend page registration package-owned through a compiled module asset.
- Register `dist/init.js` from `PaymentPlanServiceProvider`.
- Remove the direct Payment Plan route import from the host main bundle.
- Keep invoice-create and invoice-detail rendering generic through extension
  slots.

### Phase 2: Generic host contracts

Status: complete for SDK 3.4 compatibility

Keep the host boundary generic:

- customer lookup and customer search
- invoice lookup and invoice listing
- normal invoice creation

Use official SDK contracts when available. For capabilities missing from the
installed SDK, keep equivalent generic contracts inside the PaymentPlan
module until the SDK gains them.

Current contracts:

- `Modules\PaymentPlan\Contracts\Host\CustomerReader`
- `Modules\PaymentPlan\Contracts\Host\InvoiceReader`
- `Modules\PaymentPlan\Contracts\Host\InvoiceCreator`

The module binds these fallback interfaces to small adapters over the generic
host capability contracts. The host binds those generic contracts to Eloquent
infrastructure adapters. The module does not import InvoiceShelf Eloquent
models, and the host does not import PaymentPlan contracts.

Future SDK migration is limited to changing these imports and bindings when
official equivalents become available. It is not a prerequisite for using the
module with SDK 3.4.

### Phase 3: Invoice frontend extension points

Status: complete

Add generic SDK extension points for:

- invoice-create form sections
- invoice-create save hooks
- invoice-detail panels
- invoice context data

Payment Plan registers these contributions from its own frontend asset. The
InvoiceShelf invoice views only provide generic context getters and extension
slots.

The installed SDK 3.4 type declarations do not yet include these invoice
extension methods, so `Modules/PaymentPlan/resources/scripts/host.ts` carries
the temporary module-side declaration. When the SDK publishes the same
contracts, the module can replace that declaration without changing the
integration behavior.

### Phase 4: Module-owned scheduling

Status: complete

Scheduled installment generation is registered by
`PaymentPlanServiceProvider` when the module is enabled. No PaymentPlan
schedule entry remains in `routes/console.php`.

### Phase 5: Remove host-specific Payment Plan code

Status: in progress

After Phases 2 through 4 are working:

- retain the generic host capability adapters while SDK 3.4 lacks the
  official customer/invoice capabilities
- remove the direct Payment Plan import from `resources/scripts/main.ts` (done)
- remove the Payment Plan route bridge from the host router (done)
- remove Payment Plan markup and save logic from invoice views (done)
- remove the Payment Plan scheduler entry from `routes/console.php` (done)
- remove Payment Plan-specific root Composer autoload entries (done)

### Phase 6: Clean-install verification

Status: not started

Verify in a clean compatible InvoiceShelf installation:

1. install the module package
2. enable `PaymentPlan`
3. run module migrations
4. synchronize module abilities
5. clear application caches
6. confirm the Payment Plans menu and pages load
7. confirm invoice-create and invoice-detail integrations
8. create, confirm, generate, and pay a plan
9. uninstall with and without module data cleanup

## Data migration

No data rewrite is required for the first migration phase.

Existing module tables remain owned by the Payment Plan package:

- `payment_plans`
- `payment_plan_installments`

Existing rows must remain available after the host integration is moved.
Installations that already have these tables must run only pending module
migrations. They must not drop tables, reset the database, reseed users, or
replace the existing InvoiceShelf database volume.

## Applying the current phase

From the InvoiceShelf repository:

```powershell
git submodule update --init --recursive
& ".\node_modules\.bin\vite.cmd" build --config Modules/PaymentPlan/vite.config.mjs
composer dump-autoload
php artisan migrate --force
php artisan module:enable PaymentPlan
php artisan modules:sync-abilities payment-plan
php artisan optimize:clear
```

These commands update code and pending migrations in the existing installation.
They do not reset the database or remove existing users, companies, invoices,
payments, or Payment Plan records.

## Rollback

If a migration phase fails:

1. restore the previous module commit
2. restore the previous host commit if host files were changed
3. do not roll back or delete Payment Plan tables
4. clear Composer, Laravel, and frontend caches
5. verify the existing Payment Plan pages and API again

## Acceptance rule

The migration is complete only when the Payment Plan package can be copied or
installed into a compatible InvoiceShelf host and all Payment Plan behavior
works without manual Payment Plan-specific edits to InvoiceShelf core files.
