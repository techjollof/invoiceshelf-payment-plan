# Payment Plan Drop-in Migration

**Status: [COMPLETE] package boundary; [PENDING VERIFICATION] current host
revalidation**

Date started: 2026-09-24
Last verified: 2026-10-06
Verified source: the current standalone `Modules/PaymentPlan` working tree and
its committed `dist/init.js`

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
- company-scoped end-user settings and guardrails
- generated invoice email/PDF delivery controls
- due-date and generated-invoice notifications
- customer portal payment-plan API visibility controls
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
required for the module to work on an untouched host. Company settings,
notification delivery, generated invoice delivery, and customer portal API
serialization are also module-owned.

The drop-in boundary is strict: the module must not modify InvoiceShelf core
frontend files, host route files, host scheduler files, host Composer files, or
the host extension runtime. Optional invoice-page contributions are consumed
only through an official host extension contract when that contract exists.

Implementation status: standalone module boundary and clean-host package
verification are complete. The current branch still requires a fresh
initialized-host browser and full host-regression revalidation after the
latest payment-reader and UI changes.

Validation completed for the standalone implementation:

- 121 Payment Plan tests passed, 573 assertions
- PHP syntax checks passed
- Pint passed
- module frontend lint passed
- module manifest validation passed
- module package validation passed
- module frontend build passed
- untouched InvoiceShelf 3.x host Composer install passed
- untouched host Laravel package discovery passed
- untouched host module discovery and enablement passed
- untouched host PaymentPlan API routes loaded
- untouched host PaymentPlan command and daily scheduler loaded
- untouched host PaymentPlan migrations executed on in-memory SQLite
- initialized MySQL host ability synchronization passed
- initialized MySQL host browser navigation and module pages passed in the
  historical September verification run
- plan creation, confirmation, installment generation, and payment allocation
  passed in the historical September verification run
- scheduled generation and repeat-run idempotency passed in the historical
  September verification run
- uninstall with preserved data and uninstall with data cleanup passed
- rollback restoration, reinstallation, routes, scheduler, abilities, API, and
  browser page verification passed
- no parent InvoiceShelf files were committed or pushed

### Current verification gaps

- [ ] Re-run initialized-host browser verification against the current branch.
- [ ] Re-run the complete create, confirm, generate, payment, and allocation
      flow after the latest UI and payment-reader changes.
- [ ] Re-run the full host regression with sufficient memory for Dompdf tests.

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
- [complete] `src/Infrastructure/Host/CompanyContextAdapter.php`
- [complete] `src/Infrastructure/Host/InvoiceDeliveryAdapter.php`
- [complete] `src/Infrastructure/Host/NotificationRecipientReaderAdapter.php`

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
- [complete] `Modules\PaymentPlan\Contracts\Host\CompanyContext`
- [complete] `Modules\PaymentPlan\Contracts\Host\InvoiceDelivery`
- [complete] `Modules\PaymentPlan\Contracts\Host\NotificationRecipientReader`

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
- [complete] Run due-date reminder delivery from the same daily command.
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

Status: historical verification complete; current revalidation pending

Verify by copying or installing the module into an untouched compatible
InvoiceShelf installation:

1. [complete] install or copy the module package
2. [complete] enable `PaymentPlan`
3. [complete] run module migrations in an isolated in-memory SQLite host
4. [complete] synchronize module abilities against an initialized host database
5. [complete] clear application caches and run package discovery
6. [complete] confirm the Payment Plans menu and module pages load in a browser
7. [complete] create a plan by selecting an existing invoice
8. [complete] confirm, generate, and pay a plan
9. [complete] verify scheduled invoice generation
10. [complete] uninstall with and without module data cleanup
11. [complete] verify company settings and server-side guardrails
12. [complete] verify generated invoice delivery and notification
    de-duplication
13. [complete] verify customer portal API isolation and visibility controls

The checklist above records the September 25, 2026 clean-host evidence. For
the current module checkout, the following items remain
`[PENDING VERIFICATION]`:

- ability synchronization against an initialized host;
- browser verification of the current compiled module asset;
- complete create, confirm, generate, payment, and allocation flow;
- current host regression and responsive screenshot comparison.

Verification environment and evidence, September 25, 2026:

- Host: isolated InvoiceShelf 3.x checkout at
  `C:\Users\PNDT\Documents\GitHub\invoiceshelf-test`
- Application URL: `http://localhost:8099`
- Database: initialized MySQL database containing the demo user, company,
  customers, invoices, and payments
- Module package: copied from the standalone `Modules/PaymentPlan` directory;
  nested Git metadata was not copied
- Module discovery: `PaymentPlan` was discovered, enabled, and registered as
  installed
- Module database: all four module migrations were present and current
- Permissions: all five `payment-plan:*` abilities were created and granted to
  the company owner
- Backend surface: all 11 Payment Plan API routes loaded
- Scheduler: `payment-plan:generate-invoices` was registered for `0 0 * * *`
- Browser: the Payment Plans sidebar item, list page, create page, and plan
  detail flow loaded without the earlier account-settings redirect
- Lifecycle: a manual child plan was created from an existing eligible invoice,
  confirmed, and used to generate `INV-000039`
- Child relationship: the generated invoice retained normal InvoiceShelf
  numbering and linked to parent invoice ID 33 through
  `related_invoice_id`
- Payment allocation: a payment of 200000 minor units was allocated to the
  generated installment invoice; plan progress reported 20% paid and the
  installment reported `PARTIALLY_PAID`
- Scheduled generation: an active plan with a due installment generated
  `INV-000040`; a second command run generated zero invoices, and only one
  invoice existed for the installment reference
- Independent relationship: the scheduled verification plan used independent
  mode and the generated invoice had no parent `related_invoice_id`
- Code-only uninstall: preserved 3 plan rows, 6 installment rows, and all 3
  module migration rows while removing runtime registration and module
  abilities
- Data-cleanup uninstall: removed both module tables, all 3 module migration
  rows, and all module abilities and grants
- Restoration: the pre-verification SQL backup was restored, the current
  module was copied back, Composer discovery and module commands succeeded,
  and the host finished with 1 original plan, 3 original installments, 5
  granted abilities, 11 routes, and the daily scheduler entry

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
- [complete] `payment_plan_notification_deliveries`
- [complete] `payment_plan_activities`
- [complete] `payment_plan_charges`
- [complete] `payment_plan_penalty_deliveries`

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
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

`modules:sync-abilities` accepts the module registry name `PaymentPlan`, not
the public slug `payment-plan`.

The committed `Modules/PaymentPlan/dist/init.js` is used by the host, so a host
frontend rebuild is not required for installation. These commands update code
and pending module migrations in the existing installation. They do not reset
the database or remove existing users, companies, invoices, payments, or
Payment Plan records.

For a local module checkout, use the intended release or current verified
module source before applying the commands:

```powershell
composer dump-autoload
php artisan module:enable PaymentPlan
php artisan module:migrate PaymentPlan --force
php artisan modules:sync-abilities PaymentPlan
php artisan optimize:clear
```

## Rollback

If a migration phase fails:

1. [documented] restore the previous module commit
2. [not required] restore a Payment Plan-specific parent host commit
3. [documented] do not roll back or delete Payment Plan tables
4. [documented] clear Composer and Laravel caches
5. [complete] verify the Payment Plan pages and API again

Rollback verification completed on September 25, 2026. The module was removed,
the pre-verification database backup and current module source were restored,
and Composer discovery, module enablement, migrations, ability synchronization,
cache clearing, API route loading, scheduler registration, and the browser list
page were verified again.

## Acceptance rule

Current status: [complete] for the drop-in package boundary and migration
ownership. The historical clean-host evidence is retained above; current host
browser and full-regression revalidation remain [pending verification].

The implementation no longer requires manual Payment Plan-specific edits to
InvoiceShelf core files. The historical Phase 6 clean installation,
initialized-database, browser, lifecycle, scheduler, uninstall, cleanup, and
restoration checks passed; they must be rerun against the current checkout
before release. No parent-host Payment Plan commit or submodule-pointer update
is part of this target.
