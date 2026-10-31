# Payment Plan Pending and Deferred Reference

## Purpose

This is the single index for PaymentPlan work that is not currently marked
complete. It prevents pending verification, deferred product work, and future
proposals from being mixed with implemented behavior.

The detailed requirements remain in the linked documents. Update this index
when an item's status changes; do not duplicate implementation checklists
here.

**Release test plan:** [Payment Plan Release Verification Test Plan](PAYMENT-PLAN-RELEASE-VERIFICATION-TEST-PLAN.md)

## Status Definitions

| Status | Meaning |
| --- | --- |
| `[PENDING VERIFICATION]` | Implemented or configured, but required environment, browser, visual, or regression verification is incomplete. |
| `[PENDING REPOSITORY SETUP]` | The workflow exists, but GitHub environment, permission, or branch-protection configuration is incomplete. |
| `[DEFERRED]` | Deliberately excluded from the current release scope. |
| `[PROPOSED]` | Design idea only; no implementation commitment exists. |

## Importance and Relevance Scale

**Importance** measures the consequence of leaving the item unresolved:

- `Critical`: release safety, accounting correctness, or package operation.
- `High`: required for a reliable release or normal operational workflow.
- `Medium`: useful for completeness, maintainability, or administrator
  experience, but not a release blocker.
- `Low`: optional polish or future expansion.

**Current relevance** measures whether the item affects the current release:

- `Release blocker`: resolve before promoting or releasing the current module.
- `Release readiness`: important before release, but does not change module
  accounting behavior.
- `Post-release`: valid future work, intentionally excluded from this release.
- `Conditional`: only relevant if the host SDK or product requirements change.

## Weighted Summary

| ID | Item | Status | Importance | Current relevance |
| --- | --- | --- | --- | --- |
| 1 | Initialized-host PaymentPlan workflow | `[PENDING VERIFICATION]` | Critical | Release blocker |
| 2 | Browser and responsive visual verification | `[PENDING VERIFICATION]` | High | Release readiness |
| 3 | Full InvoiceShelf host regression | `[PENDING VERIFICATION]` | Critical | Release blocker |
| 4 | Current drop-in package revalidation | `[PENDING VERIFICATION]` | High | Release blocker |
| 5 | GitHub promotion and release configuration | `[PENDING REPOSITORY SETUP]` | High | Release readiness |
| 6 | Draft parent-invoice Payment Plans | `[DEFERRED]` | Critical | Post-release |
| 7 | Dedicated customer-portal navigation and page integration | `[DEFERRED]` | Medium | Conditional |
| 8 | PaymentPlan localization and settings tooltips | `[PROPOSED] / [DEFERRED]` | Medium | Post-release |
| 9 | Official SDK contract replacement | `[DEFERRED]` | Low | Conditional |
| 10 | Dedicated generated-invoice notification retry worker | `[DEFERRED]` | Medium | Post-release |
| 11 | Collections and restructuring workflows | `[DEFERRED]` | Low | Post-release |
| 12 | Edit-page layout preference | `[PROPOSED]` | Low | Post-release |

## Pending Verification

### 1. Initialized-host PaymentPlan workflow

**Status:** `[PENDING VERIFICATION]`  
**Importance:** `Critical`  
**Current relevance:** `Release blocker`  
**Owner document:** [Payment Plan Test Report](PAYMENT-PLAN-TEST-REPORT.md)  
**Related documents:** [Drop-in Migration](DROP-IN-MIGRATION.md), [UI Action
Requirements](<Payment-Plan-UI-ActionListState-BasedActions-Impromementt.md>)

Re-run the current compiled module on an initialized host and verify:

- Payment Plans menu and list page;
- create and edit flows;
- source-invoice selection;
- confirm and generate actions;
- sent, draft, partially paid, and paid installment behavior;
- host payment allocation and live payment history;
- reconciliation review;
- penalty invoice release and delivery behavior.

No module feature is considered host-verified until this flow is rerun against
the current checkout.

### 2. Browser and responsive visual verification

**Status:** `[PENDING VERIFICATION]`  
**Importance:** `High`  
**Current relevance:** `Release readiness`  
**Owner document:** [UI Action Requirements](<Payment-Plan-UI-ActionListState-BasedActions-Impromementt.md>)  
**Related document:** [Integration Review](<Payment-Plan-Integreations-Review and-Report-Fix-Required.md>)

Compare the current UI with the referenced screenshots at desktop, tablet, and
mobile widths. Verify the list, create, edit, detail, invoice integration, and
settings pages.

### 3. Full InvoiceShelf host regression

**Status:** `[PENDING VERIFICATION]`  
**Importance:** `Critical`  
**Current relevance:** `Release blocker`  
**Owner document:** [Payment Plan Test Report](PAYMENT-PLAN-TEST-REPORT.md)  
**Related documents:** [Drop-in Migration](DROP-IN-MIGRATION.md),
[Implementation Tracker](PAYMENT-PLAN-IMPLEMENTATION-TRACKER.md)

Run the complete host test suite in an environment with enough memory for the
PDF/Dompdf tests. The module result is already verified separately at
`124 tests` and `592 assertions`; this item concerns host-wide regression only.

### 4. Current drop-in package revalidation

**Status:** `[PENDING VERIFICATION]`  
**Importance:** `High`  
**Current relevance:** `Release blocker`  
**Owner document:** [Drop-in Migration](DROP-IN-MIGRATION.md)

Reconfirm against the current module checkout:

- module discovery and enablement;
- ability synchronization against an initialized database;
- current compiled asset loading;
- module migrations and uninstall behavior;
- complete database-backed plan/payment flow.

The September 25, 2026 clean-host evidence remains historical until rerun.

## Pending Repository Setup

### 5. GitHub promotion and release configuration

**Status:** `[PENDING REPOSITORY SETUP]`  
**Importance:** `High`  
**Current relevance:** `Release readiness`  
**Owner document:** [CI and Release Flow](CI-RELEASE-FLOW.md)

Verify:

- required reviewers for `staging-promotion` and `production-promotion`;
- permission for `GITHUB_TOKEN` to create pull requests;
- required status-check names;
- branch protection on `dev`, `staging`, and `main`;
- a complete feature-to-`dev`, `dev`-to-`staging`, staging-to-main, and beta
  release rehearsal.

The workflows are manual promotion workflows. This item does not authorize
automatic pushes or merges.

## Deferred Work

### 6. Draft parent-invoice Payment Plans

**Status:** `[DEFERRED]`  
**Importance:** `Critical`  
**Current relevance:** `Post-release`  
**Owner document:** [Draft Parent Invoice Payment Plans](DRAFT-PARENT-INVOICE-PAYMENT-PLANS.md)

Draft source invoices remain ineligible. Future support requires explicit
opt-in eligibility, snapshot synchronization, confirmation guards, generation
guards, changed-total handling, and transition tests. Do not add `DRAFT` to
the allowed parent statuses as a settings-only change.

### 7. Dedicated customer-portal navigation and page integration

**Status:** `[DEFERRED]`  
**Importance:** `Medium`  
**Current relevance:** `Conditional`  
**Owner documents:** [End-User Settings](PAYMENT-PLAN-END-USER-SETTINGS.md),
[Drop-in Migration](DROP-IN-MIGRATION.md), [Master Specification](PAYMENT-PLAN-SPECIFICATION.md)

The module-owned customer-portal API visibility and financial data are
implemented. Dedicated portal navigation/page injection waits for a supported
host SDK extension hook.

### 8. PaymentPlan localization and settings tooltips

**Status:** `[PROPOSED] / [DEFERRED]`  
**Importance:** `Medium`  
**Current relevance:** `Post-release`  
**Owner document:** [Localization and Settings Tooltips](PAYMENT-PLAN-LOCALIZATION-AND-SETTINGS-TOOLTIPS.md)

The module has no `lang` directory or registered translation namespace yet.
Settings labels and help text remain in the current schema/UI wording.

### 9. Official SDK contract replacement

**Status:** `[DEFERRED]`  
**Importance:** `Low`  
**Current relevance:** `Conditional`  
**Owner document:** [Drop-in Migration](DROP-IN-MIGRATION.md)

Replace module-owned compatibility adapters and temporary SDK declarations only
when the official host SDK exposes equivalent stable contracts. This is
optional cleanup, not a current release blocker.

### 10. Dedicated generated-invoice notification retry worker

**Status:** `[DEFERRED]`  
**Importance:** `Medium`  
**Current relevance:** `Post-release`  
**Owner documents:** [End-User Settings](PAYMENT-PLAN-END-USER-SETTINGS.md),
[Payment Plan Test Report](PAYMENT-PLAN-TEST-REPORT.md)

Current notification failures are recorded and can be retried through the
existing host/module event path. A separate module-owned retry scheduler is
out of scope.

### 11. Collections and restructuring workflows

**Status:** `[DEFERRED]`  
**Importance:** `Low`  
**Current relevance:** `Post-release`  
**Owner document:** [Master Specification](PAYMENT-PLAN-SPECIFICATION.md)

Collections management, contract amendments, and advanced restructuring are
not part of the current PaymentPlan release.

## Proposed, Not Scheduled

### 12. Edit-page layout preference

**Status:** `[PROPOSED]`  
**Importance:** `Low`  
**Current relevance:** `Post-release`  
**Owner document:** [End-User Settings](PAYMENT-PLAN-END-USER-SETTINGS.md)

A company or user preference for single-column versus two-column edit layout
has not been approved or implemented. Do not add a setting until there is a
confirmed usability requirement and a host-aligned layout design.

## Current Release Boundary

The following are complete in the module and are not pending feature work:

- outstanding-balance financing and source reconciliation;
- interest and overdue penalty lifecycle;
- automatic, manual, and day-based schedules;
- generated installment invoices and host payment allocations;
- live installment payment history and state-based actions;
- settings guardrails and penalty delivery policy;
- module API, permissions, frontend, migrations, and focused tests.

Current module verification: **124 tests passed, 592 assertions**.
