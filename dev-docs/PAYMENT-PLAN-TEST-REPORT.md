# Payment Plan Test Report

## Current Status

**Status:** `[COMPLETE]` module-focused verification
**Pending:** `[PENDING VERIFICATION]` initialized-host browser verification and
full host regression
**Last verified:** October 7, 2026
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
| PaymentPlan test suite | Passed | 124 tests, 592 assertions |
| PHP formatting | Passed | `php vendor/bin/pint --dirty --format agent` |
| PaymentPlan frontend build | Passed | `vite build --config Modules/PaymentPlan/vite.config.mjs` |
| Module package boundary | Complete | Module-owned routes, services, migrations, assets, and tests |
| Payment source of truth | Covered | Host invoices, payments, and allocations remain authoritative |
| Penalty lifecycle | Covered | Sent/draft status, release, delivery, idempotency, waiver, and draft-balance rules |

## Primary Commands

```bash
php artisan test --compact Modules/PaymentPlan/tests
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

The module-specific result is **124 passed tests and 592 assertions**. A
successful module run does not certify the host application, deployment
workflow, or browser presentation until the pending checks above are rerun.
