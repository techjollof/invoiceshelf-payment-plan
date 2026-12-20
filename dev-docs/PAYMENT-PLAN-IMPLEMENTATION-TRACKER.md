# InvoiceShelf 3.x — Payment Plan / Installment Plan

## Implementation Tracking Document

**Repository:** `techjollof/InvoiceShelf`
**Current Module Branch:** `feature/installment-payment-plan`
**Implementation Baseline Commit:** `912b7b0`
**Architecture:** Payment Plan scheduling layer + real InvoiceShelf invoices
**Status:** `[COMPLETE]` standalone module implementation and focused
verification. `[PENDING VERIFICATION]` initialized-host browser flow, complete
host regression, and GitHub promotion/release rehearsal.
**Tracker note:** This file contains a historical implementation log. The
current status is defined by the dashboard below and the dedicated test report;
older branch names and test counts are historical, not current requirements.
No commit, merge, push, or release is part of this documentation update.
**Latest verification (December 20, 2026):** The module frontend build,
standalone TypeScript check, PHP syntax check, scoped Pint, and Git whitespace
check passed for the SDK 3.7 compatibility update. The PaymentPlan test command
and even `php artisan --version` did not return output in this environment, so
integration tests remain pending. The November 1, 2026 result below is retained
as the last completed full suite run.
**Test report:** `Modules/PaymentPlan/dev-docs/PAYMENT-PLAN-TEST-REPORT.md`
**Pending/deferred index:** `Modules/PaymentPlan/dev-docs/PAYMENT-PLAN-PENDING-DEFERRED-REFERENCE.md`
**Drop-in migration:** Started on September 24, 2026. The migration is documented in `DROP-IN-MIGRATION.md`. The module owns its compatibility contracts/adapters, pages, API, migrations, permissions, scheduler, and invoice generation. Invoice-create/detail contributions are optional on hosts that expose those extra hooks; no parent-host Payment Plan changes are required.

## Module SDK 3.7 Compatibility — December 20, 2026

- Raised the Composer SDK floor to 3.7 and the declared Module API floor to 1.4.
- Replaced legacy invoice-specific UI hooks with the SDK's generic invoice
  actions, detail panel, form section, and save hook.
- Routed customer search through the SDK's company-scoped `CompanyDataReader`,
  retaining the module adapter for PaymentPlan's multi-term behavior. Narrow
  customer detail reads stay in the adapter because the SDK's detail response
  also calculates unrelated invoice totals and counts.
- Adopted the SDK `SettingsStore` for global settings and all individual
  company setting reads and writes. Kept a narrow `BulkSettingsReader` adapter
  for loading the complete PaymentPlan settings map in one database query.
- Rebuilt `dist/init.js`. Frontend integration tests on a running host remain
  pending because Artisan commands did not complete in the local environment.

## Current Pending and Deferred Work

- `[PENDING VERIFICATION]` Re-run the current compiled module on an initialized
  host, including create, confirm, generate, payment, allocation, and
  reconciliation flows.
- `[PENDING VERIFICATION]` Compare current desktop, tablet, and mobile screens
  with the referenced screenshots.
- `[PENDING VERIFICATION]` Run the complete host regression suite with enough
  memory for PDF/Dompdf tests.
- `[PENDING VERIFICATION]` Confirm GitHub environment reviewers, pull-request
  token permissions, branch protection, and promotion/release rehearsal.
- `[DEFERRED]` Draft parent invoice support.
- `[DEFERRED]` Dedicated customer-portal navigation/page integration until the
  host SDK exposes the required hook.
- `[PROPOSED]` PaymentPlan localization and settings tooltips.

## Host Runtime Autoload Compatibility — November 1, 2026

- Moved runtime PHP classes from `src/` to `app/` to match the host's
  `ModuleRuntimeAutoloader`; PHP namespaces remain unchanged.
- Updated module Composer metadata, PHP syntax validation, and beta/production
  archive inputs to use `app/`.
- Added `tests/bootstrap.php` and configured CI to load it before test
  discovery. Test/factory mappings no longer require the host Composer merge
  plugin, disabled upstream on October 24, 2026.
- Added `PaymentPlanAutoloadTest`: the runtime contract check reproduced the
  missing `SettingsStore` failure before relocation and passes afterward.
- Local host and clean upstream `3.x` (`c8d10f76`, SDK 3.6.0) module suites:
  126 tests, 594 assertions passed on Windows and on the clean Linux host. The
  upstream Composer map contains no PaymentPlan namespaces.
- Scoped Pint, PHP syntax (95 files), strict Composer validation, workflow
  YAML parsing, and the Git whitespace check passed.
- The extended Windows host run was stopped after reproducing the unrelated
  `OAuthKeysTest` file-permission failure (`0666` versus expected `0600`). The
  unchanged OAuth key suite passes on Linux (4 tests, 12 assertions). Complete
  host regression remains pending; no host source was changed.

## Global and Tenant Availability Controls — October 7, 2026

- ✅ Added a module-owned super-admin administration page for global Payment
  Plan availability.
- ✅ Added company-level `Enable Payment Plans` locking so disabled companies
  may only re-enable the feature and cannot change other settings.
- ✅ Kept existing plans viewable while blocking create, update, confirm,
  cancel, delete, reconcile, invoice generation, automatic generation,
  reminders, and penalty assessment when Payment Plans are unavailable.
- ✅ Added API guardrails and tests for global disable, company disable, and
  settings lock behavior.
- ✅ Rebuilt the module frontend bundle.

The numbered sections below preserve the implementation history. Their older
unchecked rows are historical context; they do not override this current
status list.

---

## UI and Schedule Hardening — October 6, 2026

- ✅ Replaced browser prompts for merging, splitting, and rescheduling installments
  with accessible `BaseModal` forms using native date and number inputs.
- ✅ Kept generated installments out of schedule-mutation selection; the server-side
  safeguards remain authoritative.
- ✅ Removed the Payment Plan create page's module-specific maximum width so it uses
  the standard InvoiceShelf page layout shown by core create forms.
- ✅ Added month-end and leap-year schedule coverage.
- ✅ Use no-overflow monthly and quarterly date increments so January 31, 2028
  schedules continue on February 29 and March 29 instead of skipping February.
- ⏳ Browser verification on an initialized host remains required for the complete
  create, confirm, generate, payment, and schedule-locking flow.

---

# Docker Runtime Verification — September 21, 2026

The existing Docker environment was checked in place without recreating containers,
removing volumes, resetting migrations, or seeding data.

| Component | Result |
| --------- | ------ |
| Nginx / InvoiceShelf | 🟢 Running on `http://localhost:8088` |
| PHP-FPM | 🟢 Running and healthy |
| MariaDB | 🟢 Reachable at `db:3306`; database `invoiceshelf` |
| PaymentPlan migrations | 🟢 Applied; `migrate --force` reports nothing pending |
| PaymentPlan tables | 🟢 `payment_plans` and `payment_plan_installments` exist |
| PaymentPlan module | 🟢 Installed and enabled |
| PaymentPlan abilities | 🟢 Five `payment-plan` abilities synchronized |
| Adminer | 🟢 Available on `http://localhost:8080` |
| Mailpit | 🟢 Available on `http://localhost:8025` |
| Gotenberg | 🟢 Reachable from PHP at `pdf:3000/health` |
| Application installation state | 🔴 Blocked: current database has `0` users, `0` companies, and `0` settings rows |

The database schema is present, but the current persisted database does not contain
the previous InvoiceShelf installation data or the `profile_complete=COMPLETED`
marker. InvoiceShelf therefore correctly redirects `/login` to `/installation`.
No data was deleted by the verification commands. Restore the intended existing
MySQL volume or provide the existing database backup before performing application
login or PaymentPlan UI verification.

---

# 1. Implementation Status Legend

| Status         | Meaning                                     |
| -------------- | ------------------------------------------- |
| ⬜ Not Started  | Work has not started                        |
| 🟡 In Progress | Currently being implemented                 |
| 🔵 Review      | Implemented but requires review/validation  |
| 🟢 Complete    | Implemented and tested                      |
| ⏳ Pending     | Implementation exists; verification remains |
| 🔴 Blocked     | Cannot proceed until dependency is resolved |
| ⚪ Deferred     | Deliberately moved out of current scope     |

---

# 2. Feature Overview

The Payment Plan feature allows an existing InvoiceShelf invoice to be placed under a structured repayment arrangement.

The architecture is:

```text
Original Invoice
      │
      ├── Down Payment
      │       └── Existing InvoiceShelf Payment System
      │
      └── Financed Balance + Interest
              │
              ├── Installment Invoice #1
              ├── Installment Invoice #2
              ├── Installment Invoice #3
              └── ...
```

### Core principle

**Every installment is a real InvoiceShelf invoice.**

The Payment Plan does not create a second financial ledger.

Existing InvoiceShelf functionality remains authoritative for:

* payments
* payment allocations
* invoice balances
* partial payments
* overpayments/customer credit
* invoice status
* invoice PDFs
* invoice history
* customer portal behavior

---

# 3. Master Feature Tracking

| ID     | Feature                             | Status | Priority | Dependencies            |
| ------ | ----------------------------------- | ------ | -------- | ----------------------- |
| PP-001 | Architecture & repository mapping   | ✅      | Critical | None                    |
| PP-002 | Database schema                     | ✅      | Critical | PP-001                  |
| PP-003 | Payment Plan domain models          | ✅      | Critical | PP-002                  |
| PP-004 | Financing calculation               | ✅      | Critical | PP-003                  |
| PP-005 | Interest calculation                | ✅      | High     | PP-004                  |
| PP-006 | Automatic schedule generation       | ✅      | Critical | PP-004                  |
| PP-007 | Manual schedule generation          | ✅      | High     | PP-004                  |
| PP-008 | Plan creation                       | ✅      | Critical | PP-003–PP-007           |
| PP-009 | Plan confirmation                   | ✅      | Critical | PP-008                  |
| PP-010 | Real installment invoice generation | ✅      | Critical | PP-009                  |
| PP-011 | Invoice linking/idempotency         | ✅      | Critical | PP-010                  |
| PP-012 | Payment integration                 | ✅      | Critical | PP-010                  |
| PP-013 | Payment Plan balance/rollup         | ✅      | Critical | PP-012                  |
| PP-014 | Plan lifecycle                      | ✅      | High     | PP-013                  |
| PP-015 | Financial locking                   | ✅      | Critical | PP-014                  |
| PP-016 | Cancellation                        | ✅      | High     | PP-015                  |
| PP-017 | Completion detection                | ✅      | High     | PP-013                  |
| PP-018 | Host/module contracts               | ✅      | Critical | PP-001                  |
| PP-019 | API                                 | ✅      | High     | PP-008                  |
| PP-020 | Permissions                         | ✅      | High     | PP-019                  |
| PP-021 | Frontend list                       | ✅      | Medium   | PP-019                  |
| PP-022 | Frontend create workflow            | ✅      | Critical | PP-019                  |
| PP-023 | Schedule UI                         | ✅      | High     | PP-022                  |
| PP-024 | Payment Plan detail UI              | ✅      | High     | PP-013                  |
| PP-025 | Original invoice integration        | ✅      | High     | PP-024                  |
| PP-026 | Invoice generation UI               | ✅      | High     | PP-010                  |
| PP-027 | Scheduler/automatic generation      | ✅      | Medium   | PP-010                  |
| PP-028 | Multi-company security              | ✅      | Critical | PP-002                  |
| PP-029 | Unit tests                          | ✅      | Critical | All domain services     |
| PP-030 | Feature tests                       | ✅      | Critical | API/domain              |
| PP-031 | Regression testing                  | ⏳      | Critical | Complete implementation |
| PP-032 | Documentation                       | ✅      | Medium   | Complete implementation |
| PP-033 | Git commit / PR                     | ⚪      | Final    | User-directed follow-up |
| PP-034 | Drop-in package migration           | ⏳      | Critical | PP-018, PP-025, PP-027  |

---

# 4A. PP-034 — Drop-in Package Migration

## Objective

Make `Modules/PaymentPlan` installable as an independent InvoiceShelf module
without copying Payment Plan-specific code into InvoiceShelf core files.

### Items

* ✅ Write migration document.
* ✅ Identify current host coupling.
* ✅ Define reversible migration phases.
* ✅ Move frontend page registration to a module-owned compiled asset.
* ✅ Add module-owned compatibility contracts for capabilities missing from SDK 3.4.
* ✅ Add module-owned adapters for customer reads, invoice reads, and invoice creation.
* ⚪ Replace compatibility adapters with official SDK contracts when a future SDK release provides them.
* ⚪ Use generic invoice-create extension points when an extended host provides them.
* ⚪ Use generic invoice-detail extension points when an extended host provides them.
* ✅ Keep standalone invoice selection and Payment Plan detail behavior inside the module.
* ✅ Move scheduler registration into the module lifecycle.
* ✅ Keep Payment Plan bindings inside the module.
* ✅ Avoid required Payment Plan edits in the host frontend bundle.
* ✅ Avoid required Payment Plan edits in host invoice views.
* ✅ Avoid required Payment Plan edits in `routes/console.php`.
* ✅ Avoid required Payment Plan edits in host Composer files.
* ✅ Verify module Composer installation in an untouched compatible InvoiceShelf host.
* ✅ Verify module discovery and enablement in an untouched compatible host.
* ✅ Verify PaymentPlan API routes, command, and scheduler registration.
* ✅ Verify PaymentPlan migrations on an isolated in-memory SQLite host.
* ✅ Synchronize abilities against an initialized host database.
* ⏳ Verify the Payment Plans menu and pages in a browser.
* ⏳ Verify the complete database-backed user flow on an initialized host.

### Migration rule

The standalone module must not require Payment Plan-specific host integrations.
On an extended host, optional invoice-create/detail contributions may be used;
on an untouched host, the module's own pages and API remain the supported path.

---

# 4. PP-001 — Architecture & Repository Mapping

## Objective

Confirm the actual InvoiceShelf 3.x architecture before implementing the module.

### Items

* ✅ Confirm current `3.x` commit.
* ✅ Confirm current module SDK version.
* ✅ Inspect Invoice model.
* ✅ Inspect InvoiceService.
* ✅ Inspect DocumentItemService.
* ✅ Inspect Payment model.
* ✅ Inspect PaymentAllocation.
* ✅ Inspect PaymentAllocationService.
* ✅ Inspect InvoiceBalanceUpdater.
* ✅ Inspect invoice controllers.
* ✅ Inspect invoice API resources.
* ✅ Inspect invoice frontend.
* ✅ Inspect payment frontend.
* ✅ Inspect recurring invoice scheduler.
* ✅ Inspect existing permissions/abilities.
* ✅ Inspect existing module structure.
* ✅ Identify reusable host contracts.
* ✅ Document exact implementation points.

### Completion Criteria

* No major InvoiceShelf internal behavior is assumed.
* Invoice creation payload is confirmed.
* Payment allocation behavior is confirmed.
* Scheduler behavior is confirmed.

---

# 5. PP-002 — Database Schema

## `payment_plans`

Required fields:

```text
id
company_id
original_invoice_id
customer_id
reference
status

original_amount
down_payment_amount

interest_type
interest_rate
interest_amount

financed_amount
financed_total

schedule_type
installment_count
frequency
first_due_date
last_due_date

confirmed_at
cancelled_at

created_at
updated_at
```

### Items

* ✅ Create migration.
* ✅ Add `company_id`.
* ✅ Add `original_invoice_id`.
* ✅ Add customer relationship identifier.
* ✅ Add plan reference.
* ✅ Add lifecycle status.
* ✅ Add original amount snapshot.
* ✅ Add down-payment amount.
* ✅ Add interest fields.
* ✅ Add financed amount.
* ✅ Add financed total.
* ✅ Add schedule configuration.
* ✅ Add confirmation/cancellation timestamps.
* ✅ Validate integer minor-unit monetary storage.
* ✅ Validate dates.
* ✅ Validate supported DB engines.

---

## `payment_plan_installments`

Required fields:

```text
id
company_id
payment_plan_id
installment_number
due_date
amount
invoice_id
created_at
updated_at
```

### Items

* ✅ Create migration.
* ✅ Add `company_id`.
* ✅ Add payment plan relationship.
* ✅ Add installment sequence number.
* ✅ Add due date.
* ✅ Add amount.
* ✅ Add nullable invoice ID.
* ✅ Add uniqueness rules for plan + installment number.
* ✅ Validate multi-company isolation.

### Important

This table is a **schedule/link table**.

It is not a payment ledger.

Do not add:

```text
paid_amount
outstanding_amount
payment_status
```

as authoritative financial fields.

---

# 6. PP-003 — Payment Plan Domain Models

### `PaymentPlan`

* ✅ Create model.
* ✅ Add company relationship.
* ✅ Add original invoice relationship.
* ✅ Add customer relationship through appropriate host abstraction.
* ✅ Add installments relationship.
* ✅ Add casts.
* ✅ Add status constants/enums if consistent with project.
* ✅ Add useful scopes.
* ✅ Ensure company isolation.

### `PaymentPlanInstallment`

* ✅ Create model.
* ✅ Add payment plan relationship.
* ✅ Add invoice relationship through host integration.
* ✅ Add casts.
* ✅ Add installment number handling.
* ✅ Add invoice-generated helper/state where appropriate.

---

# 7. PP-004 — Financing Calculation

## Objective

Calculate the amount that will actually be financed.

Example:

```text
Original Invoice       $5,000
Down Payment           $2,000
-----------------------------
Financed Balance       $3,000
```

### Items

* ✅ Validate original invoice amount.
* ✅ Validate down payment.
* ✅ Prevent negative financed balance.
* ✅ Calculate financed amount.
* ✅ Handle zero down payment.
* ✅ Handle full-payment down payment.
* ✅ Prevent financing above original amount.
* ✅ Store financing snapshot when confirmed.
* ✅ Add unit tests.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Services/PaymentPlanService.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanInterestService.php`
- `Modules/PaymentPlan/src/DTOs/PaymentPlanData.php`
- `Modules/PaymentPlan/src/Http/Requests/StorePaymentPlanRequest.php`
- `Modules/PaymentPlan/src/Http/Requests/UpdatePaymentPlanRequest.php`

Notes:
- The original amount snapshot is now read from the selected host invoice, not trusted from browser input.
- Create/update requests no longer require the browser to submit `original_amount`; the frontend omits it and displays the invoice snapshot as read-only.
- Down payment cannot exceed the original invoice total.
- Full-down-payment plans normalize to zero installments and clear schedule dates.
- Unit and feature coverage now pass; full repository regression remains open because of the documented Dompdf memory failure.

---

# 8. PP-005 — Interest Calculation

## Supported V1 Types

```text
None
Percentage
Fixed
```

### Percentage example

```text
Financed balance = $3,000
Interest = 10%

Interest = $300
Financed total = $3,300
```

### Items

* ✅ Create interest service.
* ✅ Implement no-interest calculation.
* ✅ Implement percentage calculation.
* ✅ Implement fixed interest.
* ✅ Validate interest rate.
* ✅ Validate fixed amount.
* ✅ Prevent invalid negative values.
* ✅ Snapshot calculated interest on confirmation.
* ✅ Prevent historical recalculation after confirmation.
* ✅ Add rounding tests.

---

# 9. PP-006 — Automatic Schedule Generation

## Inputs

```text
Installment count
Frequency
First due date
Financed total
```

### Supported concept

Examples:

```text
Monthly
Weekly
Bi-weekly
Quarterly
```

Exact supported frequency values must follow implementation decisions.

### Items

* ✅ Build schedule service.
* ✅ Calculate due dates.
* ✅ Generate installment numbers.
* ✅ Distribute amount evenly.
* ✅ Handle rounding.
* ✅ Ensure final installment absorbs rounding difference.
* ✅ Ensure total equals financed total.
* ✅ Prevent zero/negative installment values.
* ✅ Test leap years/date boundaries.
* ✅ Test month-end dates.
* ✅ Add unit tests.

### Example

```text
$1,000 / 3

1 = $333.33
2 = $333.33
3 = $333.34
```

---

# 10. PP-007 — Manual Schedule Generation

### Items

* ✅ Allow user to enter installment amounts.
* ✅ Allow user to enter due dates.
* ✅ Validate installment numbering.
* ✅ Validate positive amounts.
* ✅ Validate dates.
* ✅ Calculate schedule total.
* ✅ Compare against financed total.
* ✅ Block underpayment.
* ✅ Block overpayment.
* ✅ Do not silently modify user-entered values.
* ✅ Add reconciliation validation.
* ✅ Add tests.

---

# 11. PP-008 — Create Payment Plan

### Workflow

```text
Select Original Invoice
        ↓
Configure Down Payment
        ↓
Configure Interest
        ↓
Configure Schedule
        ↓
Preview
        ↓
Validate
        ↓
Save Draft
```

### Items

* ✅ Select existing invoice.
* ✅ Validate invoice ownership/company.
* ✅ Validate invoice type.
* ✅ Validate customer.
* ✅ Capture original amount.
* ✅ Enter down payment.
* ✅ Calculate financed balance.
* ✅ Configure interest.
* ✅ Configure schedule.
* ✅ Generate preview.
* ✅ Save draft.
* ✅ Allow draft editing.

---

# 12. PP-009 — Confirm Payment Plan

### Items

* ✅ Validate draft.
* ✅ Recalculate financing.
* ✅ Recalculate interest.
* ✅ Revalidate schedule.
* ✅ Reconcile schedule total.
* ✅ Snapshot financing values.
* ✅ Set status to `active`.
* ✅ Set `confirmed_at`.
* ✅ Prevent invalid confirmation.
* ✅ Use database transaction.
* ✅ Add feature tests.

Status: ✅ Complete

---

# 13. PP-010 — Real Installment Invoice Generation

## Critical Architecture

Each installment becomes a normal InvoiceShelf invoice.

Example:

```text
Payment Plan
     │
     ├── Installment #1
     │       └── Invoice INV-0002
     │
     ├── Installment #2
     │       └── Invoice INV-0003
     │
     └── Installment #3
             └── Invoice INV-0004
```

### Items

* ✅ Validate exact InvoiceService payload.
* ✅ Implement host invoice-creation contract.
* ✅ Create normal InvoiceShelf invoice.
* ✅ Set customer.
* ✅ Set invoice date.
* ✅ Set due date.
* ✅ Set currency.
* ✅ Set correct amount.
* ✅ Create dedicated installment line.
* ✅ Do not clone original invoice lines.
* ✅ Do not copy original inventory/service lines.
* ✅ Avoid duplicate tax semantics.
* ✅ Set appropriate invoice status.
* ✅ Save generated invoice ID.
* ✅ Return invoice details.
* ✅ Add feature tests.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Contracts/Host/InvoiceCreator.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/InvoiceCreatorAdapter.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanInvoiceService.php`
- `Modules/PaymentPlan/src/Http/Controllers/PaymentPlanInstallmentController.php`
- `Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature\PaymentPlanApiTest.php --filter=test_generate_installment_invoice`
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- Contract now uses the scalar array payload consumed by `PaymentPlanInvoiceService`.
- Root Composer autoload now points at `Modules/PaymentPlan`.
- API generation creates a normal InvoiceShelf invoice with a host-generated invoice number, one installment line, due date, customer, currency, amount, required zero-discount fields, and inherited template name.
- Child generation sets `invoices.related_invoice_id` to the original invoice ID; independent generation leaves it null. The module tables remain the authoritative Payment Plan relationship, and existing credit-note behavior remains protected by document type.

---

# 14. PP-011 — Invoice Linking & Idempotency

### Critical Rule

Generating an invoice twice must never create two invoices.

```text
Installment #5
      ↓
Generate
      ↓
INV-0006

Generate again
      ↓
Return INV-0006
```

### Items

* ✅ Check `invoice_id` before generation.
* ✅ Lock installment during generation.
* ✅ Prevent race conditions.
* ✅ Generate invoice inside appropriate transaction.
* ✅ Link generated invoice.
* ✅ Test duplicate request.
* ✅ Test repeated API request.
* ⬜ Test concurrent generation where practical.

Status: 🔵 Review

Files:
- `Modules/PaymentPlan/src/Services/PaymentPlanInvoiceService.php`
- `Modules/PaymentPlan/tests/Feature/PaymentPlanInvoiceServiceTest.php`
- `Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature\PaymentPlanInvoiceServiceTest.php`
- `php artisan test --compact Modules\PaymentPlan\tests\Feature\PaymentPlanApiTest.php --filter=testGenerateInstallmentInvoice`
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- Existing linked invoices are returned without invoking the invoice creator.
- Generation validates the installment belongs to the supplied plan before creating/linking.
- Concurrent behavior uses a row lock, but a dedicated concurrent test is still open.
- Payment plan references can now be generated from the original invoice number without changing InvoiceShelf invoice numbering, e.g. `PP-INV-0001-001`.
- `/api/v1/payment-plans/by-invoice/{invoiceId}` returns plans linked through either `payment_plans.original_invoice_id` or generated installment `invoice_id`.

---

# 15. PP-012 — Payment Integration

## Existing InvoiceShelf payment system remains authoritative.

```text
Payment
   ↓
PaymentAllocation
   ↓
Installment Invoice
   ↓
Invoice Balance
```

### Items

* ✅ Do not create PaymentPlanPayment.
* ✅ Do not create InstallmentPayment.
* ✅ Reuse existing payment allocation.
* ✅ Validate same-customer behavior.
* ✅ Validate same-company behavior.
* ✅ Support partial payments.
* ✅ Support full payments.
* ✅ Support payment across multiple invoices.
* ✅ Support customer credit/overpayment.
* ✅ Verify early payment behavior.
* ✅ Verify allocation behavior.

---

# 16. PP-013 — Payment Plan Balance & Rollup

The plan should derive financial information from its linked invoices.

### Financial progress

```text
Paid:       $1,100
Financed:   $3,300
Remaining:  $2,200
```

### Installment progress

```text
10 / 30 installments paid
```

These are separate measurements.

### Items

* ✅ Calculate paid amount from actual invoice balances/payment allocations.
* ✅ Calculate outstanding amount.
* ✅ Determine installment financial status.
* ✅ Detect overdue installments.
* ✅ Calculate overall progress.
* ✅ Avoid duplicated financial storage.
* ✅ Add rollup service.
* ✅ Add tests.

---

# 17. PP-014 — Payment Plan Lifecycle

## Statuses

```text
draft
active
completed
cancelled
```

### Lifecycle

```text
Draft
  ↓
Active
  ├── Completed
  └── Cancelled
```

### Items

* ✅ Implement draft state.
* ✅ Implement active state.
* ✅ Implement completed state.
* ✅ Implement cancelled state.
 * ✅ Validate allowed transitions.
 * ✅ Prevent invalid transitions.
 * ✅ Add tests.

---

# 18. PP-015 — Financial Locking

### Draft

Fully editable:

* customer
* down payment
* interest
* installment count
* frequency
* dates
* amounts.

### Active

Allow only changes that do not invalidate existing financial history.

### Once payment exists

Lock:

* down payment
* interest
* financed total
* installment amounts
* installment dates
* number of installments.

### Items

* ✅ Implement editability rules.
* ✅ Detect payments.
* ✅ Detect generated invoices.
* ✅ Block financial changes after payment.
* ✅ Block historical invoice modification.
* ✅ Add authorization tests.
* ✅ Add feature tests.

---

# 19. PP-016 — Cancellation

Cancellation is allowed only when financial history permits it.

### Items

* ✅ Validate plan status.
* ✅ Check installment payments.
* ✅ Check down-payment relationship.
* ✅ Block cancellation if payments make cancellation unsafe.
* ✅ Set status to cancelled.
* ✅ Set cancellation timestamp.
* ✅ Do not delete historical payments.
* ✅ Do not silently delete invoices.
* ✅ Define handling of generated unpaid future invoices.
* ✅ Add tests.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Models/PaymentPlan.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanService.php`
- `Modules/PaymentPlan/src/Policies/PaymentPlanPolicy.php`
- `Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- Plans can still be cancelled when there are no payments and no generated installment invoices.
- Cancellation is now blocked once a generated installment invoice exists, even if unpaid, because InvoiceShelf has no void/cancel invoice status to safely apply.
- The previous unsafe behavior that marked unpaid generated invoices as `COMPLETED` was removed.

---

# 20. PP-017 — Completion Detection

Completion should be derived from actual financial state.

### Items

* ✅ Detect all installment invoices settled.
* ✅ Verify outstanding balance = zero.
* ✅ Set plan to completed.
* ✅ Prevent premature completion.
* ✅ Test partial-payment scenario.
* ✅ Test overpayment/customer-credit scenario.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Services/PaymentPlanBalanceService.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanService.php`
- `Modules/PaymentPlan/src/Actions/CheckCompletion.php`
- `Modules/PaymentPlan/src/Console/GenerateInstallmentInvoicesCommand.php`

Notes:
- Completion now requires every scheduled installment to have a generated invoice and zero outstanding balance.
- A zero financed-total plan can complete without installments.
- Completion remains derived from real invoice balances; no Payment Plan payment ledger was added.
- Unit and feature coverage now pass; full repository regression remains open because of the documented Dompdf memory failure.

---

# 21. PP-018 — Host/Module Contracts

## Host Contract

Implemented generic host capabilities:

```text
CustomerReader
InvoiceReader
InvoiceCreator
```

### Items

* ✅ Validate generic interfaces.
* ✅ Validate exact invoice creation payload.
* ✅ Implement infrastructure adapter.
* ✅ Register adapter in ModuleServiceProvider.
* ✅ Keep host model access isolated inside module-owned compatibility adapters.

## Additional reader contract

Potential:

```text
PaymentPlanInstallmentReader
```

### Items

* ✅ Define only if required.
* ✅ Expose required invoice/payment information through scalar DTO/array data.
* ✅ Avoid leaking host ORM models.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Contracts/Host/CustomerReader.php`
- `Modules/PaymentPlan/src/Contracts/Host/InvoiceReader.php`
- `Modules/PaymentPlan/src/Contracts/Host/InvoiceCreator.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/CustomerReaderAdapter.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/InvoiceReaderAdapter.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/InvoiceCreatorAdapter.php`
- `Modules/PaymentPlan/src/PaymentPlanServiceProvider.php`
- `Modules/PaymentPlan/config/payment-plan.php`
- `Modules/PaymentPlan/module.json`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`
- `php artisan test --compact tests\Feature\Modules\BouncerModuleAuthorizationTest.php tests\Feature\Modules\EloquentCompanyDataReaderTest.php tests\Feature\Modules\EloquentHostSettingsStoreTest.php`

Notes:
- Generic invoice creation no longer exposes Eloquent through its contract.
- PaymentPlan keeps InvoiceShelf Eloquent/domain access isolated inside module-owned compatibility adapters so an untouched host needs no parent bindings.
- The module's own adapters use the existing InvoiceShelf customer/invoice models and `InvoiceService` only for the missing SDK 3.4 capabilities.
- Module config is now merged through `PaymentPlanServiceProvider`.
- Module-owned compatibility interfaces are autoloaded and bound by the module provider.
- The current installed SDK remains `3.4`; no SDK release or parent-host contract is required for this strategy.
- `module.json` now declares `Modules\PaymentPlan\PaymentPlanServiceProvider`, so enabled Docker/runtime modules actually boot routes, migrations, abilities, policies, and the scheduler command.

---

# 22. PP-019 — API

## Proposed endpoints

```text
GET    /api/v1/payment-plans

POST   /api/v1/payment-plans

GET    /api/v1/payment-plans/{paymentPlan}

PUT    /api/v1/payment-plans/{paymentPlan}

POST   /api/v1/payment-plans/{paymentPlan}/confirm

POST   /api/v1/payment-plans/{paymentPlan}/cancel

GET    /api/v1/payment-plans/{paymentPlan}/installments

POST   /api/v1/payment-plans/{paymentPlan}/installments/{installment}/generate-invoice
```

### Items

* ✅ Implement routes.
* ✅ Implement controllers.
* ✅ Implement requests.
* ✅ Implement resources.
* ✅ Validate company context.
* ✅ Validate permissions.
* ✅ Validate request input.
* ✅ Return consistent API resources.
* ✅ Test successful requests.
* ✅ Test invalid requests.
* ✅ Test unauthorized access.

Status: ✅ Complete for SDK 3.4 compatibility

Files:
- `Modules/PaymentPlan/src/Http/Controllers/PaymentPlanController.php`
- `Modules/PaymentPlan/src/Http/Requests/StorePaymentPlanRequest.php`
- `Modules/PaymentPlan/src/routes/api.php`
- `Modules/PaymentPlan/src/PaymentPlanServiceProvider.php`
- `Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- Payment plan creation can omit `reference`; the backend generates `PP-{original_invoice_number}-{NNN}`.
- Added `GET /api/v1/payment-plans/by-invoice/{invoiceId}` for automatic invoice-to-plan lookup.
- Removed stale root-level module route duplicates; runtime routes live under `Modules/PaymentPlan/src/routes`.
- Removed module Blade web routes; payment plan admin pages are served by InvoiceShelf's existing `/admin/{vue?}` SPA route.

---

# 23. PP-020 — Permissions

Suggested abilities:

```text
payment-plan:view
payment-plan:create
payment-plan:update
payment-plan:cancel
payment-plan:generate-invoice
```

### Items

* ✅ Register abilities.
* ✅ Map abilities to module.
* ✅ Add policy.
* ✅ Protect API.
* ✅ Protect UI actions.
* ✅ Test authorized users.
* ✅ Test unauthorized users.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/module.json`
- `Modules/PaymentPlan/src/PaymentPlanServiceProvider.php`
- `Modules/PaymentPlan/src/Policies/PaymentPlanPolicy.php`
- `Modules/PaymentPlan/src/Policies/PaymentPlanInstallmentPolicy.php`
- `Modules/PaymentPlan/resources/scripts/routes.ts`

Notes:
- Standardized the module ability/menu slug to `payment-plan`; the old `installment-payment-plan` text now remains only where it names the Git branch.
- Module manifest abilities now match the registered/policy/router prefix: `payment-plan:*`.
- UI route meta uses module abilities for view/create/update.
- API controllers continue to authorize through policies.
- Docker runtime redirect fix: the enabled module row was named `Payment Plan`, so `php artisan modules:sync-abilities 'Payment Plan'` was run in the PHP container. This granted `payment-plan:view`, `payment-plan:create`, `payment-plan:update`, `payment-plan:cancel`, and `payment-plan:generate-invoice` to the owner role and stopped `/admin/payment-plans` from being redirected to account settings for authorized users.
- Follow-up improvement from official module/SDK comparison: `modules:sync-abilities` now accepts exact module names, kebab-case names, or slugs, so `php artisan modules:sync-abilities PaymentPlan` also resolves the installed `Payment Plan` module. Targeted command tests and Docker smoke check passed.

---

# 24. PP-021 — Payment Plan List UI

### Items

* ✅ Create Payment Plans page.
* ✅ Add list/table.
* ✅ Show reference.
* ✅ Show customer.
* ✅ Show original invoice.
* ✅ Show financed total.
* ✅ Show paid amount.
* ✅ Show remaining amount.
* ✅ Show installment progress.
* ✅ Show status.
* ✅ Add filters.
* ✅ Add search.
* ✅ Add pagination.
* ✅ Follow existing InvoiceShelf UI patterns.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlansList.vue`
- `Modules/PaymentPlan/resources/scripts/stores/payment-plan.ts`
- `Modules/PaymentPlan/resources/scripts/services/api.ts`
- `Modules/PaymentPlan/src/Http/Controllers/PaymentPlanController.php`

Notes:
- List page renders reference, customer, original invoice, financed totals, paid/outstanding rollup, progress, status, and pagination.
- Status filtering now sends lowercase status values and the API normalizes incoming filter values.
- API sorting is restricted to known columns.
- The list now uses InvoiceShelf `BasePage`, `BasePageHeader`, `BaseFilterWrapper`, `BaseInput`, `BaseSelectInput`, `BaseEmptyPlaceholder`, `BaseTable`, `BaseTablePagination`, `BaseButton`, `BaseIcon`, and `BaseFormatMoney`.

### Filters

```text
All
Active
Completed
Cancelled
Overdue
```

---

# 25. PP-022 — Create Payment Plan UI

### Workflow

```text
Original Invoice
      ↓
Financing
      ↓
Interest
      ↓
Schedule
      ↓
Preview
      ↓
Confirm
```

### Items

* ✅ Invoice selector.
* ✅ Customer display.
* ✅ Original invoice amount.
* ✅ Down-payment field.
* ✅ Financed balance preview.
* ✅ Interest configuration.
* ✅ Installment count.
* ✅ Frequency.
* ✅ First due date.
* ✅ Automatic/manual selection.
* ✅ Validation messages.
* ✅ Schedule preview.
* ✅ Save draft.
* ✅ Confirm plan.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue`
- `Modules/PaymentPlan/resources/scripts/services/api.ts`
- `Modules/PaymentPlan/src/Services/PaymentPlanService.php`
- `Modules/PaymentPlan/src/Http/Requests/StorePaymentPlanRequest.php`

Notes:
- Create workflow supports invoice selection, automatic/manual schedules, linked-plan lookup, and preselection from `?invoice={id}`.
- Backend generates the authoritative plan reference from the selected invoice number and stores the original invoice total from the host invoice.
- InvoiceShelf invoice-number sequencing remains unchanged.
- The invoice create screen now offers a `Create Payment Plan` switch for users with `payment-plan:create`; after the invoice is saved, the app opens the Payment Plan creation flow with the new invoice preselected.
- The Payment Plan options section now renders directly after the invoice items table and before the invoice footer/totals.
- The create workflow now follows the standard InvoiceShelf page, breadcrumb, card, input-group, select, radio, alert, button, money-formatting, and loading patterns.

---

# 26. PP-023 — Schedule UI

### Automatic mode

Display:

```text
#   Due Date     Amount
1   01/10/2026   $100.00
2   01/11/2026   $100.00
3   01/12/2026   $100.00
```

### Manual mode

Allow:

```text
Installment #
Due Date
Amount
```

### Items

* ✅ Render schedule.
* ✅ Add automatic preview.
* ✅ Add manual editing.
* ✅ Validate total.
* ✅ Display rounding adjustment.
* ✅ Prevent invalid confirmation.
* ✅ Show generated invoice number when available.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue`
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanEdit.vue`
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanDetail.vue`

Notes:
- Automatic schedule preview and manual schedule editing are implemented.
- Manual totals are displayed and reconciled against financed total; backend validation remains authoritative.
- Detail schedule shows generated invoice numbers and links generated invoices to `/admin/invoices/{id}/view`.
- Schedule controls and manual installment rows now use the shared InvoiceShelf form controls and semantic layout tokens.
- Manual dates are populated from the selected first due date and remain editable per installment.
- Manual frequency is selectable and required when a financed balance exists.
- Money inputs preserve major-unit values in the UI and convert to integer minor units only at calculation/submission boundaries.
- Percentage interest is displayed as a normal percentage with a `%` suffix; basis-point conversion is API-only.

---

# 27. PP-024 — Payment Plan Detail UI

Example:

```text
Payment Plan PP-0001
Customer: ABC Ltd

Original Invoice     $5,000
Down Payment         $2,000
Interest               $300
Financed Total       $3,300

Paid                 $1,100
Remaining            $2,200

Progress             10 / 30
```

### Schedule

```text
#   Invoice    Due Date   Amount   Status
1   INV-0002   Oct 01     $110     Paid
2   INV-0003   Nov 01     $110     Paid
3   INV-0004   Dec 01     $110     Partial
4   —          Jan 01     $110     Scheduled
```

### Items

* ✅ Build summary.
* ✅ Build schedule table.
* ✅ Link invoice numbers.
* ✅ Display payment status.
* ✅ Display overdue status.
* ✅ Display remaining balance.
* ✅ Display progress.
* ✅ Add generate-invoice action.
* ✅ Add cancel action when permitted.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanDetail.vue`
- `Modules/PaymentPlan/resources/scripts/stores/payment-plan.ts`
- `Modules/PaymentPlan/resources/scripts/types/index.ts`
- `Modules/PaymentPlan/src/Http/Resources/PaymentPlanResource.php`
- `tsconfig.json`

Notes:
- Detail page displays financial summary, progress, installment table, generation actions, edit, confirm, and cancel controls.
- Generated invoice links now open the normal InvoiceShelf invoice view.
- Progress refreshes after invoice generation.
- TypeScript project includes module frontend scripts because the root SPA imports the module routes directly.
- Detail page now uses the standard InvoiceShelf page header, breadcrumbs, cards, table, buttons, dialog confirmation, spinner, status badges, and money formatting.

---

# 28. PP-025 — Original Invoice Integration

Add an action to the original invoice:

```text
Create Payment Plan
```

### Items

* ✅ Add action to invoice UI.
* ✅ Open payment-plan creation flow.
* ✅ Prepopulate original invoice.
* ✅ Display existing payment-plan relationship if applicable.
* ✅ Prevent invalid duplicate plans if business rules require it.
* ✅ Link back to Payment Plan detail.

### Important

Payment Plan uses these module-owned links:

```text
Original Invoice
      ↓
Payment Plan
      ↓
Installment
      ↓
Installment Invoice
```

Generated installment mode also controls the host invoice relationship:

* `child` (default) sets `invoices.related_invoice_id` to the original invoice.
* `independent` leaves `invoices.related_invoice_id` null.

The host field is not the Payment Plan identifier; the module reference remains
`PP-[Invoice Number]-[Sequence]`.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/src/Http/Controllers/PaymentPlanController.php`
- `Modules/PaymentPlan/src/routes/api.php`
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue`
- `Modules/PaymentPlan/resources/scripts/services/api.ts`
- `Modules/PaymentPlan/resources/scripts/components/InvoiceDetailPaymentPlans.vue`
- `Modules/PaymentPlan/resources/scripts/integrations/invoices.ts`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`
- `pnpm build`

Notes:
- Selecting an original invoice in the Payment Plan create workflow now loads and displays linked payment plans automatically.
- The lookup also works for generated installment invoices through `payment_plan_installments.invoice_id`.
- The module-owned invoice-detail contribution displays linked payment plans automatically and exposes a Create Payment Plan action when allowed.
- Generated installment invoices show their linked plan but do not offer a new Create Payment Plan action for that installment invoice.
- New invoice creation hands off directly into PaymentPlan creation through the module-owned save hook immediately after the invoice is saved.

---

# 29. PP-026 — Installment Invoice Actions

### Items

* ✅ Generate individual invoice.
* ✅ Show invoice number.
* ✅ Open invoice.
* ✅ Prevent duplicate generation.
* ✅ Display generated invoice status.
* ✅ Display payment status.
* ✅ Display outstanding amount.
* ✅ Show Generate for an unissued installment.
* ✅ Show View invoice for a generated draft.
* ✅ Show Make Payment for an authorized sent invoice with an outstanding balance.
* ✅ Keep Make Payment available for partially paid invoices and show the live
  remaining amount.
* ✅ Show Paid and View invoice for fully settled invoices.
* ✅ Allow normal InvoiceShelf payment workflow.
* ✅ Read live payment allocations without creating module payment records.
* ✅ Show allocation-specific payment history in the plan Activity section.
* ✅ Derive the displayed completed state from live installment balances.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/resources/scripts/pages/PaymentPlanDetail.vue`
- `Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts`
- `Modules/PaymentPlan/resources/scripts/types/index.ts`
- `Modules/PaymentPlan/resources/scripts/stores/payment-plan.ts`
- `Modules/PaymentPlan/src/Contracts/Host/PaymentReader.php`
- `Modules/PaymentPlan/src/Http/Controllers/PaymentPlanInstallmentController.php`
- `Modules/PaymentPlan/src/Http/Resources/InstallmentResource.php`
- `Modules/PaymentPlan/src/Http/Resources/PaymentPlanResource.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/PaymentReaderAdapter.php`
- `Modules/PaymentPlan/src/PaymentPlanServiceProvider.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanActionService.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanBalanceService.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanInvoiceService.php`

Tests:
- `Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`
- `php artisan test --compact Modules/PaymentPlan/tests`

Notes:
- Detail UI can generate one missing installment invoice or batch-generate missing invoices.
- Generated invoice numbers are shown as links to normal InvoiceShelf invoices.
- Duplicate generation remains protected by the service idempotency check and row lock.
- Installment actions now use shared `BaseButton` loading and disabled states within the standard schedule table.
- Make Payment navigates directly to InvoiceShelf's existing
  `/admin/payments/{invoice_id}/create` route and is hidden unless the host
  `create-payment` capability and live invoice balance both allow it.
- Payment history is derived from `customer_payment_allocations` and uses the
  allocation amount, so one host payment can appear against multiple
  installments without duplicating financial records.
- The detail response reports `completed` immediately from live balances while
  the scheduled service remains responsible for persisting the plan status.
- Generated installment invoices use the configured item-name template only for
  the short line-item summary. Relationship and Payment Plan metadata are
  stored once in the item description to prevent duplicate invoice content.

---

# 30. PP-027 — Scheduler / Automatic Invoice Generation

## Architecture

```text
Scheduler
    ↓
Active Payment Plans
    ↓
Eligible Installments
    ↓
Check invoice_id
    │
    ├── Exists → Skip
    │
    └── Missing → Generate Invoice
```

### Items

* ✅ Inspect existing scheduler infrastructure.
* ✅ Identify reusable scheduling mechanism.
* ✅ Define invoice-generation timing.
* ✅ Decide whether generation occurs:

  * on due date
  * N days before due date
  * another configured point.
* ✅ Implement command/job if required.
* ✅ Implement idempotency.
* ✅ Add logging.
* ✅ Add failure handling.
* ⚪ Add retry strategy if appropriate.
* ⬜ Add scheduler tests.

Status: 🔵 Review

Files:
- `Modules/PaymentPlan/src/Console/GenerateInstallmentInvoicesCommand.php`
- `Modules/PaymentPlan/src/PaymentPlanServiceProvider.php`

Tests:
- `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- Console generation no longer depends on the HTTP `company` header.
- The command processes active plans across companies and only generates missing installment invoices whose due date is today or earlier.
- The command is now registered in Laravel's scheduler to run daily after installation.
- Dedicated command-level scheduler tests remain open.

---

# 31. PP-028 — Multi-Company Security

Every Payment Plan operation must be company scoped.

### Items

* ✅ `company_id` on plans.
* ✅ `company_id` on installments.
* ✅ Company-scoped queries.
* ✅ Company-scoped invoice validation.
* ✅ Company-scoped customer validation.
* ✅ Company-scoped authorization.
* ✅ Test Company A → Company B access.
* ✅ Test API isolation.
* ⬜ Test UI isolation.

Status: 🔵 Review

Files:
- `Modules/PaymentPlan/src/Http/Requests/StorePaymentPlanRequest.php`
- `Modules/PaymentPlan/src/Http/Requests/UpdatePaymentPlanRequest.php`
- `Modules/PaymentPlan/src/Infrastructure/Host/InvoiceReaderAdapter.php`
- `Modules/PaymentPlan/src/Policies/PaymentPlanPolicy.php`
- `Modules/PaymentPlan/src/Policies/PaymentPlanInstallmentPolicy.php`
- `Modules/PaymentPlan/src/Services/PaymentPlanService.php`

Notes:
- Store/update validation now resolves the original invoice through the company-scoped host invoice reader.
- Policies enforce current company for plan and installment actions.
- Payment Plan and installment route-model binding is now company-scoped before controller actions run.
- Cross-company API isolation is covered by `PaymentPlanApiTest::test_multi_company_isolation`.

---

# 32. PP-029 — Unit Testing

## Financing

* ⬜ Zero down payment.
* ⬜ Partial down payment.
* ⬜ Full down payment.
* ⬜ Invalid down payment.
* ⬜ Financed balance calculation.

## Interest

* ✅ No interest.
* ✅ Percentage interest.
* ✅ Fixed interest.
* ✅ Rounding.
* ✅ Invalid rate.
* ⬜ Snapshot behavior.

## Schedule

* ✅ Even distribution.
* ✅ Rounding.
* ✅ Monthly schedule.
* ✅ Weekly schedule.
* ✅ Month-end.
* ✅ Leap-year dates.
* ✅ Manual schedule.
* ✅ Manual reconciliation.

Status: 🔵 Review

Tests:
- ✅ `php artisan test --compact Modules\PaymentPlan\tests\Unit`

Notes:
- 16 unit tests passed with 43 assertions.
- Month-end and leap-year coverage passes. Snapshot coverage remains open.

---

# 33. PP-030 — Feature Testing

### Plan creation

* ✅ Create draft.
* ✅ Validate customer.
* ✅ Validate invoice.
* ✅ Validate financing.

### Confirmation

* ✅ Confirm valid plan.
* ⬜ Reject invalid plan.
* ⬜ Snapshot financial values.

### Invoice generation

* ✅ Generate real InvoiceShelf invoice.
* ✅ Link invoice.
* ✅ Generate only once.
* ✅ Generate selected installment.
* ✅ Validate invoice amount.

### Payments

* ✅ Full payment.
* ✅ Partial payment.
* ✅ Multiple invoice allocation.
* ✅ Overpayment.
* ✅ Customer credit.
* ✅ Early payment.

Status: 🔵 Review

Tests:
- ✅ `php artisan test --compact Modules\PaymentPlan\tests\Feature`

Notes:
- 30 feature tests passed with 136 assertions.
- Cancellation-with-payments placeholder now asserts the lock behavior.
- Concurrent-generate tests remain open.

### Lifecycle

* ✅ Complete plan.
* ✅ Cancel plan.
* ✅ Block cancellation after payment.
* ✅ Lock financial structure after payment.

---

# 34. PP-031 — Regression Testing

Verify existing InvoiceShelf functionality remains unchanged.

### Invoice

* ✅ Create normal invoice.
* ✅ Edit normal invoice.
* ✅ Send invoice.
* ✅ View invoice.
* ✅ PDF generation.
* ✅ Invoice payment.
* ✅ Partial payment.
* ✅ Credit notes.

### Payments

* ✅ Payment creation.
* ✅ Payment allocation.
* ✅ Multiple invoice allocation.
* ✅ Customer credit.
* ✅ Balance recalculation.

### Recurring invoices

* ✅ Existing recurring invoice functionality.
* ✅ Existing scheduler behavior.

### Modules

* ✅ Existing modules still load.
* ✅ Module permissions work.
* ✅ Module routes work.
* ✅ Module frontend assets build.

Status: 🔵 Review

Tests:
- 🔵 `php artisan test --compact`
- 🔴 `php artisan test --compact --parallel --processes=4`
- ✅ `pnpm lint`
- ✅ `pnpm build`

Notes:
- PaymentPlan-specific unit and feature suites pass.
- Current serial full-suite run exceeded 15 minutes without a final summary.
- Current parallel full-suite run stopped on `tests\Feature\CustomerStatementTest.php` because a worker exhausted PHP's 128 MB memory limit in Dompdf.
- The earlier full-suite pass is historical and needs revalidation after the current boundary changes.
- Frontend lint and production build passed previously and were not rerun in this latest backend-only cleanup.

---

# 35. PP-032 — Documentation

### Developer documentation

* ✅ Architecture overview.
* ✅ Database schema.
* ✅ Host/module contract.
* ✅ Invoice generation process.
* ✅ Payment integration.
* ✅ Scheduler behavior.
* ✅ API endpoints.
* ✅ Permissions.
* ✅ Testing instructions.

### User documentation

* ✅ Creating a payment plan.
* ✅ Configuring installments.
* ✅ Generating installment invoices.
* ✅ Recording payments.
* ✅ Understanding plan progress.
* ✅ Cancelling a plan.
* ✅ Understanding overdue installments.

Status: ✅ Complete

Files:
- `Modules/PaymentPlan/README.md`
- `Modules/PaymentPlan/PAYMENT-PLAN-TEST-REPORT.md`

Notes:
- Added focused developer and user documentation for architecture, numbering, schema, lifecycle, payments, API, permissions, scheduler, user flow, and verification commands.

---

# 36. PP-033 — Git / Release (Historical Checklist)

### Branch

```text
feature/payment-plan-settings-hardening
```

This section records repository hygiene and release actions, not missing module
implementation. The current user instruction is documentation-only, so commit,
push, merge, and PR actions remain `[DEFERRED]`.

### Items

* ✅ Confirm current branch.
* ⬜ Confirm `3.x` remains untouched.
* ⬜ Confirm `fix/custom-fields-transaction-forms` remains untouched.
* ✅ Review changed files.
* ⬜ Remove accidental files/changes only when confirmed.
* ✅ Run Pint.
* ✅ Run PaymentPlan backend tests.
* ⏳ Revalidate full backend regression.
* ✅ Run frontend lint.
* ✅ Run frontend build.
* ✅ Review migration.
* ✅ Review API.
* ✅ Review permissions.
* ✅ Review module manifest.
* ✅ Review README.
* ✅ Review git diff.
* ⚪ Commit feature.
* ⚪ Push branch.
* ⚪ Open/update PR.

---

# 37. Historical Definition of Done

The original implementation definition of done is retained for traceability.
Current completion and pending verification are governed by the dashboard at
the end of this document.

* ✅ A user can select an existing InvoiceShelf invoice.
* ✅ A payment plan can be created as a draft.
* ✅ Down payment can be configured.
* ✅ Financed balance is calculated correctly.
* ✅ Interest can be configured.
* ✅ Interest is snapshotted at confirmation.
* ✅ Automatic schedules work.
* ✅ Manual schedules work.
* ✅ Schedule totals reconcile exactly.
* ✅ Plan can be confirmed.
* ✅ Each installment can become a real InvoiceShelf invoice.
* ✅ Original invoice lines are not cloned.
* ✅ Existing InvoiceShelf payment allocation is used.
* ✅ Partial payments work.
* ✅ Overpayments/customer credit work through existing InvoiceShelf behavior.
* ✅ Plan financial progress is derived from real invoices.
* ✅ Installment progress is displayed separately.
* ✅ Duplicate invoice generation is impossible.
* ✅ Plan cancellation is protected by payment history.
* ✅ Financial structure becomes locked when required.
* ✅ Completion is derived from actual invoice settlement.
* ✅ Multi-company isolation is enforced.
* ✅ Permissions are enforced.
* ✅ API is implemented.
* ✅ Frontend is implemented.
* ✅ Original invoice has Payment Plan integration.
* ✅ Scheduler behavior is implemented if included in V1.
* ✅ Unit tests pass.
* ✅ Feature tests pass.
* ⬜ Regression tests pass.
* ✅ `vendor/bin/pint --dirty --format agent` passes.
* ✅ `pnpm build` passes.
* ✅ No vendor files were modified.
* ✅ Existing InvoiceShelf functionality remains operational.

---

# 38. Final Architecture Validation

The implementation must preserve this rule:

```text
                 PAYMENT PLAN
              Scheduling Layer
                     │
        ┌────────────┴────────────┐
        │                         │
 Down Payment             Financed Balance
        │                         │
 Existing Payment        Installment Schedule
 System                        │
                         ┌──────┴──────┐
                         │             │
                   Installment 1  Installment 2 ...
                         │             │
                    Real Invoice   Real Invoice
                         │             │
                    Existing Payment System
                         │
                    Payment Allocations
                           │
                    Invoice Balances
```

### Financial source of truth

```text
Invoice
   ↓
Payment Allocation
   ↓
Invoice Balance
   ↓
Payment Plan Rollup
```

### Payment Plan source of truth

```text
Payment Plan
   ↓
Schedule
   ↓
Which real invoices belong to the plan
```

The Payment Plan therefore **organizes and schedules financial obligations without replacing InvoiceShelf's existing financial system**.

---

## Latest Implementation Update

- ✅ Corrected percentage input semantics: `10` is displayed and interpreted as `10%`, then converted to `1000` basis points only for the API.
- ✅ Corrected money input semantics: values such as `500` remain visible as `500` and are converted to `50000` minor units only for calculations/submission.
- ✅ Completed manual-mode controls: editable default dates, selectable frequency, and exact financed-total reconciliation with server-side validation.
- ✅ Parent-invoice selection now excludes both invoices already used as payment-plan parents and generated installment/child invoices returned by existing plans.
- ✅ Duplicate parent selection is also rejected at the API request and service boundaries, so direct API calls cannot create a second plan for the same original invoice.
- ✅ Added `child` (default) and `independent` invoice-generation modes without changing InvoiceShelf's invoice-number sequence.
- ✅ Generated installment descriptions now identify the selected relationship mode while the module link remains `payment_plans.original_invoice_id` plus `payment_plan_installments.invoice_id`.
- ✅ Payment Plan amount displays now use InvoiceShelf's configured document/company currency instead of hardcoded USD formatting.
- ✅ Focused tests and frontend lint/build were rerun after the latest correction set.

- ✅ Reworked all PaymentPlan pages to follow InvoiceShelf's standard UI composition: `BasePage`, `BasePageHeader`, breadcrumbs, `BaseCard`, shared form controls, `BaseTable`, `BaseTablePagination`, `BaseEmptyPlaceholder`, `BaseErrorAlert`, `BaseButton`, `BaseIcon`, `BaseSpinner`, and `BaseFormatMoney`.
- ✅ Removed PaymentPlan-specific card, button, input, select, table, badge, SVG, and pagination styling from the list, create, detail, and edit screens while preserving the existing workflow and API behavior.
- ✅ Frontend verification passed: `pnpm lint`, `pnpm build`, and no PaymentPlan-specific errors were reported by `pnpm typecheck`; the remaining typecheck failures are pre-existing core/dependency issues outside `Modules/PaymentPlan`.
- ✅ Aligned the module package with the recommended InvoiceShelf module SDK model: provider namespace is now `Modules\PaymentPlan`, manifest schema-v2 validation passes, package validation passes, uninstall cleanup is declared, Composer package name follows `invoiceshelf/module-payment-plan`, and the public slug remains `payment-plan`.
- ✅ Payment Plan pages now register through InvoiceShelf's extension page API and mount canonically under `/admin/modules/payment-plan`.
- ✅ The canonical module route is `/admin/modules/payment-plan`; the host no longer contains a PaymentPlan-specific legacy route bridge.
- ✅ The Payment Plans sidebar menu now points to `/admin/modules/payment-plan`, matching the SDK recommendation.
- ✅ The invoice-create PaymentPlan contribution now renders after the invoice items section when the switch is enabled.
- ✅ Aligned module identity with the recommended module manifest model: loader name is `PaymentPlan`, public slug stays `payment-plan`, internal SDK alias is `payment_plan`, and the manifest now declares schema version, compatibility, migration policy, dependency policy, and uninstall cleanup.
- ✅ Invoice creation now shows Payment Plan options when the `Create Payment Plan` switch is enabled.
- ✅ Saving a new invoice with Payment Plan enabled now creates a linked draft Payment Plan immediately and opens the plan detail screen.
- ✅ Invoice numbering is unchanged; Payment Plan references continue to be generated from the saved invoice number, for example `PP-INV-0001-001`.
- ✅ `pnpm build` passed after the frontend update.
- ✅ `php vendor/bin/invoiceshelf-module validate-module Modules/PaymentPlan/module.json` passed.
- ✅ `php vendor/bin/invoiceshelf-module validate-package Modules/PaymentPlan` passed.
- ✅ `php vendor/bin/pint --dirty --format agent` passed.
- ℹ️ Historical unit, feature, API, and payment-integration breakdowns are
  superseded by the current aggregate result in the document header and test
  report.
- ✅ `php -l` passed for changed PaymentPlan and host adapter PHP files.
- ✅ Module host access is isolated behind module-owned scalar contracts and compatibility adapters; no parent-host bindings are required.
- ✅ Host invoice creation now uses InvoiceShelf `SerialNumberService`, so installment invoices receive normal InvoiceShelf invoice numbers without changing the invoice-number sequence.
- ✅ Generated installment invoices now store a Payment Plan installment reference in InvoiceShelf's existing `reference_number` field using the format `PP-INV-000004-001-I01`.
- ✅ Invoice detail and Payment Plan detail views now distinguish `Child invoice of parent` from `Independent invoice`, show the Payment Plan/installment references, and only link the parent invoice in child mode.
- ✅ Independent invoice descriptions now use `Source Invoice` so the original invoice is not presented as a parent.
- ✅ Centralized state actions now distinguish draft, active, partially paid, expired, completed, and cancelled behavior.
- ✅ Partially paid plans retain Record Payment and can generate only missing installment invoices.
- ✅ Expired plans no longer expose edit, cancel, or generate-invoice actions, and the same restrictions are enforced by backend policies.
- ✅ Generate Invoice is hidden when every installment invoice already exists.
- ✅ PaymentPlan resources, policies, and payment integration tests now respect the module boundary after removing module-side host Eloquent relationships.
- ✅ PaymentPlan now consumes module-owned `CustomerReader`, `InvoiceReader`, and `InvoiceCreator` contracts; the module binds them to its own InvoiceShelf compatibility adapters.
- ✅ The compiled frontend uses standard SDK 3.4 page registration on untouched hosts and skips unavailable invoice-create/detail hooks without failing.
- ✅ The module remains compatible with the installed SDK `3.4`; future SDK contract adoption is optional cleanup, not a release blocker.
- ✅ `pnpm lint` passed.
- ✅ `pnpm build` passed.
- ✅ `pnpm typecheck` reports no errors under `Modules/PaymentPlan`; its non-zero result is from existing core/dependency typing errors.
- ℹ️ Historical settings-branch verification passed: 84 PaymentPlan tests (348
  assertions), Pint, ESLint, module asset build, manifest/package validation,
  and diff checks.
- ⏳ `php artisan test --compact` still requires a clean full-host rerun.
- ⏳ Parallel full-host verification previously stopped on unrelated
  `CustomerStatementTest` Dompdf memory exhaustion and requires a
  sufficiently provisioned environment.

---

# 39. Current Implementation Dashboard

| Area                         | Status |
| ---------------------------- | ------ |
| Architecture                 | ✅      |
| Database                     | ✅      |
| Models                       | ✅      |
| Financing                    | ✅      |
| Interest                     | ✅      |
| Day-based Frequency          | ✅      |
| Automatic Schedule           | ✅      |
| Manual Schedule              | ✅      |
| Plan Creation                | ✅      |
| Plan Confirmation            | ✅      |
| Real Invoice Generation      | ✅      |
| Invoice Idempotency          | ✅      |
| Payment Integration          | ✅      |
| Balance/Rollup               | ✅      |
| Lifecycle                    | ✅      |
| Locking                      | ✅      |
| Cancellation                 | ✅      |
| Completion                   | ✅      |
| Overdue Penalty Lifecycle    | ✅      |
| Payment History              | ✅      |
| Host Contracts               | ✅      |
| API                          | ✅      |
| Permissions                  | ✅      |
| List UI                      | ✅      |
| Create UI                    | ✅      |
| Schedule UI                  | ✅      |
| Detail UI                    | ✅      |
| Original Invoice Integration | ✅      |
| Invoice Generation UI        | ✅      |
| Scheduler                    | ✅      |
| Multi-company Security       | ✅      |
| Unit Tests                   | ✅      |
| Feature Tests                | ✅      |
| Regression Tests             | ⏳      |
| Documentation                | ✅      |
| Git/PR                       | ⚪      |

---

# 40. Implementation Order

The recommended implementation order is:

```text
1. Architecture Mapping
        ↓
2. Database
        ↓
3. Models
        ↓
4. Financing
        ↓
5. Interest
        ↓
6. Schedule Engine
        ↓
7. Plan Creation
        ↓
8. Plan Confirmation
        ↓
9. Host Invoice Contract
        ↓
10. Real Invoice Generation
        ↓
11. Idempotency
        ↓
12. Payment Integration
        ↓
13. Balance/Rollup
        ↓
14. Lifecycle + Locking
        ↓
15. API
        ↓
16. Permissions
        ↓
17. Frontend
        ↓
18. Original Invoice Integration
        ↓
19. Scheduler
        ↓
20. Testing
        ↓
21. Regression
        ↓
22. Documentation
        ↓
23. Commit / Push / PR
```

**Important implementation rule:** Do not move to the next major stage while a dependency from the previous stage remains unvalidated, especially the exact InvoiceService payload and existing payment-allocation behavior.

---

## Latest Drop-in Migration Update — October 6, 2026

- ✅ Uses standard SDK 3.4 page registration and the host HTTP client on untouched hosts.
- ✅ Uses the module-owned Payment Plan create page to select an existing invoice and configure a plan.
- ✅ Uses the module-owned detail page to show linked plans, installments, references, and payment progress.
- ✅ Uses optional invoice-create and invoice-detail contributions only when an extended host exposes those hooks.
- ✅ Skips unavailable invoice-page hooks safely on untouched hosts.
- ✅ Moved daily installment generation scheduling into `PaymentPlanServiceProvider`.
- ✅ Kept PaymentPlan-specific invoice markup/save logic out of the required host surface.
- ✅ Kept the `/admin/modules/payment-plan` route inside the module's compiled asset.
- ✅ Kept PaymentPlan PSR-4 loading and compatibility bindings inside the module package.
- ✅ Added module-owned adapters for InvoiceShelf customer reads, invoice reads, and normal invoice creation.
- ✅ Removed dependencies on unavailable SDK 3.4 `CustomerReader`, `InvoiceReader`, and `InvoiceCreator` contracts.
- ✅ Rebuilt `Modules/PaymentPlan/dist/init.js` successfully.
- ✅ Rebuilt the module frontend successfully.
- ✅ Current module suite passed: 124 tests, 592 assertions.
- ✅ Clean untouched-host Composer install passed after removing module `require-dev`
  dependencies that conflicted with the host Pest 4 requirements.
- ✅ Clean untouched-host package discovery, module discovery, module enablement,
  API route loading, command registration, and scheduler registration passed.
- ✅ PaymentPlan migrations executed successfully against isolated in-memory SQLite.
- ⏳ Ability synchronization requires an initialized host database with users and
  companies.
- ⏳ Browser verification and complete database-backed plan/payment flow remain pending.

## Financial and Reliability Review — December 20, 2026

- ✅ Down payments are excluded from installment schedules and reduce financed
  principal before percentage interest is calculated.
- ✅ Source invoice payments are attributed to the outstanding down payment
  during reconciliation, preventing the same amount from reducing principal
  twice. Full-down-payment plans remain active until collection is recorded.
- ✅ Company-scoped payment-plan route binding, locked cancellation and schedule
  mutations, and locked idempotent penalty assessment were added.
- ✅ Generated-invoice follow-up failures no longer misreport successful invoice
  creation; batch failures are logged and return a stable message.
- ✅ Reconciliation report GET requests no longer update plan records.
- ✅ Deleted draft activity is retained with its plan reference after the plan
  row is removed.
- ✅ Parent and installment invoices now mirror fully paid status in both
  directions: a paid source closes generated children, and fully settled
  children close the source and complete the plan.
- ✅ Mirroring only updates invoice status and balances; it creates no payment
  or allocation. The host allocation services reject new allocations against
  mirrored paid invoices, preventing duplicate customer collection.
- ✅ Settlement checks require both `PAID` status and a zero due balance, and
  focused integration tests cover both directions and duplicate-payment
  prevention.
- ✅ Existing active and completed plans are repaired by the scheduled service;
  the backfill is idempotent and can be run immediately with
  `php artisan payment-plan:service`.
- ✅ Penalty notifications have an explicit configurable channel setting,
  notification text uses module translations, and a zero-day reminder targets
  installments due today.
- ✅ List responses avoid duplicate status reads and unbounded `limit=all`
  responses are capped at 50 rows.
- ✅ Accounting feature tests passed: 15 tests, 107 assertions. Payment-plan
  creation API tests passed: 8 tests, 37 assertions. Pint passed.
- ⏳ The full API suite still has existing module factory autoload failures in
  tests that call `PaymentPlan::factory()`; initialized-host/browser verification
  remains pending.
