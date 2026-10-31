# Payment Plan Test Report

## Current Status

**Status:** `[COMPLETE]` module-focused verification
**Pending:** `[PENDING VERIFICATION]` initialized-host browser verification and
full host regression
**Last verified:** November 1, 2026
**Branch:** `feature/payment-plan-settings-hardening`
**Implementation baseline commit:** `912b7b0`

This report describes the current standalone PaymentPlan module checkout. It
does not claim that the host repository has passed its complete regression
suite.

Run the [Payment Plan Release Verification Test Plan](PAYMENT-PLAN-RELEASE-VERIFICATION-TEST-PLAN.md)
to close the remaining release blockers.

## Current Module Verification

| Check | Result | Details |
| --- | --- | --- |
| PaymentPlan test suite | Passed | 126 tests, 594 assertions on the local host and clean upstream `3.x` |
| PHP formatting | Passed | Scoped Pint check of `app/`, the bootstrap, and autoload regression tests |
| PHP syntax | Passed | 95 runtime, migration, factory, and test files |
| Composer metadata and workflow YAML | Passed | Strict Composer validation and YAML parsing |
| PaymentPlan frontend build | Previously passed | October 7, 2026; no frontend changes in the autoload fix |
| Module package boundary | Complete | Module-owned routes, services, migrations, assets, and tests |
| Payment source of truth | Covered | Host invoices, payments, and allocations remain authoritative |
| Penalty lifecycle | Covered | Sent/draft status, release, delivery, idempotency, waiver, and draft-balance rules |

## Host Runtime Autoload Verification — November 1, 2026

The module suite passed on the local host and a clean checkout of upstream
`3.x` at `c8d10f76` with SDK 3.6.0. The clean host's Composer map contains no
PaymentPlan namespaces. The CI command uses the module bootstrap to load
runtime classes and test factories before PHPUnit discovers the suite.
Both Windows and Linux runs passed all 126 tests and 594 assertions.

`PaymentPlanAutoloadTest` also checks contracts in a separate PHP process
without Composer. That test reproduced the missing `SettingsStore` error with
the old `src/` layout and passes with the host-compatible `app/` layout.

The extended Windows host regression run was stopped after reproducing an
unrelated failure in `tests/Feature/Accounts/OAuthKeysTest.php:47`: Windows
reports key permissions as `0666` while the assertion expects Unix mode
`0600`. The unchanged OAuth key suite passes on the clean Linux host (4 tests,
12 assertions). The complete host regression suite remains pending.

## Primary Commands

```bash
php artisan test --compact --bootstrap Modules/PaymentPlan/tests/bootstrap.php Modules/PaymentPlan/tests
php vendor/bin/pint --dirty --format agent
vite build --config Modules/PaymentPlan/vite.config.mjs
```

## Features Covered by the Module Suite

- Outstanding source-invoice balance financing and pre-plan payment
  reconciliation.
- Automatic and manual schedules, including day-based frequency intervals.
- Currency-aware money conversion and exact schedule totals.
- Child and independent installment invoice relationships.
- Idempotent installment invoice generation.
- Host payment allocation as the source of truth for paid and outstanding
  installment balances.
- Direct host payment links and live installment payment history.
- State-based actions, cancellation rules, completion detection, and
  reconciliation review.
- Company-scoped settings, allowed-value normalization, relationship
  guardrails, and tenant isolation.
- Interest and overdue penalty calculation.
- Sent/draft penalty invoice lifecycle, delivery settings, idempotent
  assessment, waiver behavior, and exclusion of pending drafts from balances.
- Customer-portal Payment Plan API visibility controls.
- Global super-admin availability controls and company-level settings lock
  behavior.

## Verification Still Pending

These items are not module implementation failures; they require an initialized
host environment or repository-level configuration:

- Run the complete create, confirm, generate, pay, allocate, and reconcile
  flow against the initialized Docker database.
- Compare current desktop, tablet, and mobile screens with the referenced
  screenshots.
- Run the complete InvoiceShelf host regression suite in an environment with
  enough memory for PDF/Dompdf tests.
- Rehearse GitHub environment approvals, promotion workflows, and branch
  protection.

## Known Deferred Work

- Draft parent invoice Payment Plans.
- Dedicated customer-portal navigation/page injection where the host SDK has no
  portal extension hook.
- PaymentPlan localization and settings information tooltips.
- Replacing compatibility adapters when an official host SDK contract becomes
  available.
- A separate module-owned retry worker for generated-invoice notifications.

## Interpretation

The module-specific result is **126 passed tests and 594 assertions**. A
successful module run does not certify the host application, deployment
workflow, or browser presentation until the pending checks above are rerun.
