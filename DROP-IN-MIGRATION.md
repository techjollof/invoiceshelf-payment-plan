# Payment Plan Drop-in Migration

Date started: 2026-09-24
Verified implementation commit: `04acb25` (`Keep module dev dependencies out of host merge`)

## Purpose

Move Payment Plan from a feature integrated directly into the InvoiceShelf
repository to a package that can be installed into an untouched compatible
InvoiceShelf 3.x host without copying Payment Plan code into host files.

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
- standalone invoice selection and detail links
- optional invoice-create and invoice-detail integrations when the host exposes
  those extension hooks

## Current position

The module already has the SDK package shape:

- [complete] `module.json` schema version 2
- [complete] module-owned migrations
- [complete] module-owned API routes
- [complete] module-owned services, actions, models, policies, and tests
- [complete] module-owned frontend pages
- [complete] module-owned uninstall cleanup
- [complete] module-owned permissions and menu registration

The module is self-contained for an untouched SDK 3.4 host. Its own
compatibility adapters read InvoiceShelf customers and invoices and create
normal InvoiceShelf invoices without requiring parent-repository bindings.

The module owns its pages, API, migrations, permissions, scheduler
registration, and invoice-generation path. Inline invoice-create and
invoice-detail contributions are detected and used when available, but are not
required for the module to work on an untouched host.

Implementation status: standalone module implementation complete. Clean-host
runtime verification is partially complete; initialized-database and browser
verification remain pending.

Validation completed for commits `c3c3d1d` and `04acb25`:

- 29 focused backend tests passed, 133 assertions
- PHP syntax checks passed
- Pint passed
- module manifest validation passed
- module package validation passed
- module frontend build passed
- untouched InvoiceShelf 3.x host Composer install passed
- untouched host Laravel package discovery passed
- untouched host module discovery and enablement passed
- untouched host PaymentPlan API routes loaded
- untouched host PaymentPlan command and daily scheduler loaded
- untouched host PaymentPlan migrations executed on in-memory SQLite
- no parent InvoiceShelf files were committed or pushed

## Host changes required

- [not required] Parent InvoiceShelf host changes.
- [not required] New host service-container bindings.
- [not required] Host invoice-view edits.
- [not required] Host scheduler edits.
- [not required] Host Composer autoload edits.

The module contains its own host compatibility adapters:

- [complete] `src/Infrastructure/Host/CustomerReaderAdapter.php`
- [complete] `src/Infrastructure/Host/InvoiceReaderAdapter.php`
- [complete] `src/Infrastructure/Host/InvoiceCreatorAdapter.php`

These adapters use stable InvoiceShelf 3.x application services internally.
They are module-owned and are loaded only when the module is enabled.

## Migration phases

### Phase 1: Package boundary

Status: complete

- [complete] Keep all current behavior working.
- [complete] Record the host coupling and migration order.
- [complete] Make frontend page registration package-owned through a compiled module asset.
- [complete] Register `dist/init.js` from `PaymentPlanServiceProvider`.
- [complete] Remove the direct Payment Plan route import from the host main bundle.
- [complete] Keep invoice-create and invoice-detail rendering generic through extension
  slots.

### Phase 2: Generic host contracts

Status: complete for untouched SDK 3.4 compatibility

Keep the host boundary generic:

- [complete] customer lookup and customer search
- [complete] invoice lookup and invoice listing
- [complete] normal invoice creation

- [complete] Use module-owned compatibility contracts for the capabilities
  missing from SDK 3.4.

Current contracts:

- [complete] `Modules\PaymentPlan\Contracts\Host\CustomerReader`
- [complete] `Modules\PaymentPlan\Contracts\Host\InvoiceReader`
- [complete] `Modules\PaymentPlan\Contracts\Host\InvoiceCreator`

- [complete] Bind the module contracts to module-owned InvoiceShelf adapters.
- [complete] Keep host bindings out of the parent repository.
- [complete] Keep the module installable without `app/Platform/Modules`
  changes.

- [deferred] Replace the compatibility adapters with official SDK invoice
  contracts if the SDK adds them.

### Phase 3: Optional invoice frontend extension points

Status: optional; not required for untouched-host operation

The installed SDK 3.4 does not expose invoice-create/detail extension hooks.
Therefore these contributions are supported only when an extended host
provides compatible hooks:

- [optional] invoice-create form sections
- [optional] invoice-create save hooks
- [optional] invoice-detail panels
- [optional] invoice context data

- [complete] Register module pages from its own frontend asset.
- [complete] Use invoice-create and invoice-detail contributions when an
  extended host
  exposes the optional hooks.
- [complete] Skip those optional contributions safely on an untouched host.

- [complete] Keep the temporary SDK 3.4 type declaration in
  `Modules/PaymentPlan/resources/scripts/host.ts`.
- [deferred] Replace the temporary declaration when the SDK publishes the same
  invoice extension contracts.

### Phase 4: Module-owned scheduling

Status: complete

- [complete] Register scheduled installment generation from
  `PaymentPlanServiceProvider` when the module is enabled.
- [complete] Remove the Payment Plan schedule entry from `routes/console.php`.

### Phase 5: Remove host-specific Payment Plan code

Status: complete in the module

The standalone target does not require the earlier parent-host prototype:

- [complete] Keep all Payment Plan backend bindings inside the module.
- [complete] Keep module frontend pages inside the compiled module asset.
- [complete] Avoid required Payment Plan edits in host frontend files.
- [complete] Avoid required Payment Plan edits in host scheduler files.
- [complete] Avoid required Payment Plan edits in host Composer files.
- [complete] Do not include the earlier parent-host prototype changes in the
  module release PR.

### Phase 6: Clean-install verification

Status: in progress; runtime checks pass, database/browser checks remain

Verify by copying or installing the module into an untouched compatible
InvoiceShelf installation:

1. [complete] install or copy the module package
2. [complete] enable `PaymentPlan`
3. [complete] run module migrations in an isolated in-memory SQLite host
4. [pending] synchronize module abilities against an initialized host database
5. [complete] clear application caches and run package discovery
6. [pending] confirm the Payment Plans menu and module pages load in a browser
7. [pending] create a plan by selecting an existing invoice
8. [pending] confirm, generate, and pay a plan
9. [pending] verify scheduled invoice generation
10. [pending] uninstall with and without module data cleanup

Optional extended-host verification:

- [optional] invoice-create switch and automatic plan creation
- [optional] invoice-detail linked-plan panel

Verification prerequisite:

- [required] Use an initialized InvoiceShelf database containing a user and
  company.
- [not required] Use the parent repository's uncommitted host changes.

## Data migration

[complete] No data rewrite is required for the first migration phase.

Existing module tables remain owned by the Payment Plan package:

- [complete] `payment_plans`
- [complete] `payment_plan_installments`

- [complete] Existing rows must remain available after the host integration is
  moved.
- [complete] Installations that already have these tables must run only pending
  module migrations.
- [complete] Do not drop tables, reset the database, reseed users, or replace
  the existing InvoiceShelf database volume.

## Applying the current phase

From the untouched InvoiceShelf repository after copying the module package:

```powershell
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities payment-plan
php artisan optimize:clear
```

The committed `Modules/PaymentPlan/dist/init.js` is used by the host, so a host
frontend rebuild is not required for installation. These commands update code
and pending module migrations in the existing installation. They do not reset
the database or remove existing users, companies, invoices, payments, or
Payment Plan records.

For the local module checkout, use the current standalone commit before
applying the commands:

```powershell
git -C Modules/PaymentPlan checkout 04acb25
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities payment-plan
php artisan optimize:clear
```

## Rollback

If a migration phase fails:

1. [documented] restore the previous module commit
2. [not required] restore a Payment Plan-specific parent host commit
3. [documented] do not roll back or delete Payment Plan tables
4. [documented] clear Composer and Laravel caches
5. [pending verification] verify the Payment Plan pages and API again

## Acceptance rule

Current status: [runtime clean-host checks partially complete; initialized
database and browser verification pending].

The implementation no longer requires manual Payment Plan-specific edits to
InvoiceShelf core files. The migration is accepted after Phase 6 clean
installation and browser verification pass. No parent-host Payment Plan commit
or submodule-pointer update is part of this target.

Until Phase 6 is completed, the module is implementation-ready and verified
for clean-host Composer, discovery, routing, migrations, and scheduling, but
not yet claimed as verified through an initialized database and browser flow.
