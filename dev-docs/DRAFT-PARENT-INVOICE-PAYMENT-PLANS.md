# Draft Parent Invoice Payment Plans

**Status: [PROPOSED] / [DEFERRED]**
**Date:** October 2, 2026
**Scope:** Allow a Payment Plan draft to be prepared from a draft InvoiceShelf
invoice without allowing financial records to diverge.

## Current Implementation Status

Draft parent invoice support is **not implemented**. The current module
intentionally supports only `SENT`, `VIEWED`, and `PARTIALLY_PAID` parent
invoice statuses. `DRAFT` is absent from the supported status catalogue, and
the current tests verify that an unpaid draft invoice cannot be used as a
Payment Plan parent.

This document is retained as the approved design proposal for a future
feature. None of the implementation order or acceptance criteria below should
be read as completed work.

### Completed prerequisites

- [x] Outstanding-balance financing and source-invoice snapshots exist.
- [x] Reconciliation review exists for source changes.
- [x] Generated installment invoices remain protected from unsafe rewriting.
- [x] Draft penalty-invoice lifecycle is implemented independently.

### Pending implementation

- [ ] Add opt-in `DRAFT` parent status support.
- [ ] Add draft-parent snapshot synchronization and explicit recalculation.
- [ ] Add confirmation and generation guards for draft parents.
- [ ] Add create, edit, detail, and invoice-action UI states.
- [ ] Add the required feature, authorization, tenancy, and migration tests.
- [ ] Perform initialized-host browser verification.

## Decision

A draft invoice may be used to create and edit a draft Payment Plan only when
the company explicitly enables `DRAFT` as an allowed parent invoice status.

The parent invoice remains the source of truth until the plan is confirmed.
The plan must never confirm or generate an installment invoice while its parent
is still a draft invoice. A changed parent invoice must never silently change a
plan's financing or manual schedule.

The existing default remains unchanged:

```text
Allowed parent statuses: SENT, VIEWED, PARTIALLY_PAID
```

`DRAFT` is opt-in per company.

## Accounting Invariants

These rules are mandatory for every API path, scheduled command, and UI action.

1. A Payment Plan is not a second ledger. InvoiceShelf invoices and payments
   remain the financial record.
2. A plan's `original_amount`, financed total, and installments are a
   deliberately stored snapshot, never a live calculation from the parent.
3. A parent invoice may change only while its plan is a Payment Plan draft and
   no installment invoice has been generated.
4. Parent changes never rewrite plan data automatically.
5. Confirmation requires the parent to still be eligible under the normal
   non-draft statuses and to exactly match the plan snapshot.
6. Installment invoice generation repeats the confirmation guard. It does not
   rely on a prior confirmation alone.
7. Once a plan is active, or an installment invoice exists, a mismatch blocks
   financial actions and requires an explicit corrective workflow. It must not
   create replacement invoices or adjust recorded amounts automatically.

## Lifecycle

| Parent invoice | Payment Plan | Allowed actions |
| --- | --- | --- |
| `DRAFT` | Draft, in sync | Edit plan, recalculate automatic schedule, manually reconcile manual schedule |
| `DRAFT` | Draft, out of sync | Edit plan, explicitly synchronize/recalculate; no confirmation or invoice generation |
| `SENT`, `VIEWED`, or `PARTIALLY_PAID` | Draft, in sync | Edit and confirm |
| `SENT`, `VIEWED`, or `PARTIALLY_PAID` | Draft, out of sync | Explicitly synchronize/recalculate first; no confirmation |
| Any status | Active | Existing active-plan rules apply; parent financial mismatch blocks generation |
| Any status | Completed or cancelled | No draft-parent synchronization action |

`PAID`, zero-balance, credit-note, linked, cross-company, and already-used
invoices remain ineligible in every state.

## Parent Snapshot Comparison

The module should introduce one shared service method that reads the parent
through `InvoiceReader` and returns either a matching snapshot or a structured
mismatch.

The minimum comparison set is:

```text
company_id
customer_id
currency_id
total
type
related_invoice_id
paid_status
status
```

Why each field matters:

- `company_id` and `customer_id` prevent cross-company or customer reassignment.
- `currency_id` prevents installment invoices being issued in a different
  currency from the plan.
- `total` is the commercial amount from which the plan was calculated.
- `type`, `related_invoice_id`, `paid_status`, and `status` preserve the
  existing eligibility guarantees.

The first delivery should persist only the values the plan already owns plus
`currency_id` on the Payment Plan record. A schema migration is required
because currency is not currently stored on `payment_plans`.

Do not persist a generic serialized parent snapshot. It makes comparison and
future schema changes less explicit without adding protection.

## Explicit Synchronization

### Automatic schedules

When the plan is still draft and the parent total changes:

1. Show that the plan is out of sync and display the old and current parent
   totals.
2. Require the user to select **Recalculate from parent invoice**.
3. Re-read the parent invoice inside a database transaction.
4. Recalculate original amount, financed amount, interest, installment count,
   dates, and automatic installments using the existing schedule services.
5. Replace only ungenerated draft installments.
6. Record a `parent_invoice_synchronized` Payment Plan activity with old and
   new values.

The confirmation endpoint performs the same snapshot check after the UI action.
The UI is guidance; the server is authoritative.

### Manual schedules

When the parent changes:

1. Mark the draft plan out of sync.
2. Do not alter any manual installment amount or due date.
3. The user edits the plan and must submit a manual schedule whose total
   exactly equals the recalculated financed total.
4. Updating the draft plan writes the new parent snapshot only after all
   validation succeeds.
5. Record `parent_invoice_synchronized` only when the revised plan is saved.

There is intentionally no one-click overwrite for manual schedules.

## Confirmation and Generation Guards

### Confirmation

`PaymentPlanService::confirm()` must:

1. Lock/re-read the Payment Plan and parent invoice inside its transaction.
2. Require a parent status in `SENT`, `VIEWED`, or `PARTIALLY_PAID`.
   `DRAFT` is never sufficient for confirmation.
3. Re-run the normal eligibility rules.
4. Require parent snapshot equality.
5. Revalidate the plan schedule against its stored financed total.
6. Set the plan active only after every condition succeeds.

Failure returns a clear validation error. It must leave the plan draft and
leave every schedule row unchanged.

### Manual generation and scheduler generation

`PaymentPlanInvoiceService` and the automatic generation command must call the
same parent-readiness guard before generating an installment invoice:

```text
active plan
parent is still sent/viewed/partially paid
parent snapshot matches
installment is ungenerated
```

This protects active plans if a host-side invoice edit occurs outside the
Payment Plan UI after confirmation.

## Host Invoice Edits

The first implementation does not add a Payment Plan hook to every host invoice
update route. That would create a broad host coupling change.

Instead, the module guards every accounting transition it owns:

```text
create draft
update draft
confirm
generate one installment
generate installment batch
scheduled generation
```

This prevents the module from confirming or generating against a changed
parent. A future host-level integration may proactively block edits to an
active parent invoice, but it is not required to keep the Payment Plan ledger
consistent.

## API and UI Changes

### Settings

Extend `allowed_parent_invoice_statuses` with `DRAFT` as a selectable value.

- Default excludes `DRAFT`.
- The label must explain that draft parents can only produce draft plans.
- Removing `DRAFT` does not alter existing plans; it only blocks new draft
  parent selection and draft-plan synchronization until the parent is sent.

### Create page and invoice actions

- Eligible-invoice search includes drafts only when `DRAFT` is enabled.
- Draft invoice options have a visible `Draft` status marker.
- The create flow states that the plan cannot be confirmed or generate
  installments until the parent is sent.
- An invoice-detail action may create a plan from a draft only under the
  setting, but must not imply that it is ready for collection.

### Plan detail and edit pages

- Fetch and display parent synchronization state.
- For an out-of-sync automatic plan, show old/current values and one
  **Recalculate from parent invoice** command.
- For an out-of-sync manual plan, show old/current values and require a normal
  edit/save cycle.
- Hide or disable confirmation and generation actions while the server reports
  a mismatch. Server enforcement remains mandatory.

## Data Model

Add the smallest explicit fields needed for safe comparison:

```text
payment_plans.original_currency_id unsignedInteger nullable, indexed
payment_plans.parent_invoice_total integer nullable
payment_plans.parent_invoice_customer_id unsignedInteger nullable, indexed
```

New plans populate all three fields. Existing plans backfill them from the
parent invoice through a one-time migration/command. If the original invoice
is missing, existing behavior remains blocked by the normal invoice reader
checks.

`parent_invoice_total` duplicates `original_amount` only to make the parent
snapshot meaning explicit. If review concludes the two are always identical,
reuse `original_amount` and omit this column. Do not store redundant data
without that explicit decision.

## Implementation Order

1. Add `DRAFT` to the allowed-status catalogue, preserving the current default.
2. Extend the invoice reader data contract with parent currency and customer
   fields already needed for comparison.
3. Add the shared parent-readiness/snapshot check in
   `PaymentPlanEligibilityService`; it must be used by create, update,
   confirmation, generation, batch generation, and scheduler generation.
4. Add only the required snapshot persistence migration after deciding whether
   `original_amount` is sufficient for the total comparison.
5. Add explicit automatic recalculation and manual reconciliation behavior for
   draft plans.
6. Return synchronization state in `PaymentPlanResource`.
7. Add the settings and plan UI controls.
8. Add feature and unit tests before browser verification.

## Required Tests

### Eligibility

- A draft invoice is unavailable by default.
- Enabling `DRAFT` makes an otherwise eligible draft invoice selectable.
- A draft credit note, paid draft, linked draft, generated installment invoice,
  cross-company invoice, or invoice already used by a plan remains unavailable.

### Draft synchronization

- An unchanged draft parent can create and update a plan.
- A changed parent total blocks confirmation.
- Automatic recalculate creates an exact new schedule and records activity.
- Manual schedules remain untouched after a parent change and require an exact
  user reconciliation.
- Changing customer or currency blocks synchronization and confirmation.

### Accounting guards

- A plan with a draft parent cannot confirm.
- A plan with a draft parent cannot generate manually, in batch, or through
  the scheduler.
- A sent parent with a mismatching snapshot cannot confirm or generate.
- A matching sent parent can confirm and generate exactly one invoice per
  installment.
- Failed checks do not alter plan totals, installments, generated invoices, or
  activities except a deliberate audit record where applicable.

### Regression

- Existing `SENT`, `VIEWED`, and `PARTIALLY_PAID` flows remain unchanged.
- Existing active, completed, cancelled, and payment-locked plans preserve
  their current behavior.
- SQLite, MySQL, and PostgreSQL migration compatibility is preserved.

## Non-Goals

This work does not:

- create installment invoices while the parent is draft;
- silently rewrite a manual schedule;
- retroactively alter generated invoices, payments, or allocations;
- introduce contract amendments, replacement-plan automation, or a second
  payment ledger;
- automatically block every host-side edit to an active parent invoice.

Those workflows need separate accounting and audit requirements.

## Acceptance Criteria

The feature is complete only when:

1. `DRAFT` is opt-in and the default behavior has not changed.
2. A draft-parent plan cannot become active or generate an installment invoice.
3. Every plan confirmation and invoice generation rechecks parent readiness
   and snapshot equality on the server.
4. Parent changes require an explicit action and never silently alter an
   agreement.
5. No failed operation creates, updates, or deletes a financial invoice.
6. Tests cover every blocked and permitted transition above.
