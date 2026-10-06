# Payment Plan Settings Audit and Hardening

## Current Status

**Implementation:** `[COMPLETE]` settings parity and hardening behavior
**Verification:** `[PENDING VERIFICATION]` initialized-host browser and full
host regression checks
**Last module verification:** October 6, 2026
**Current module result:** 121 tests passed with 573 assertions

The settings implementation is complete in the standalone PaymentPlan module.
The status of each setting is classified by lifecycle below. Remaining
verification is environmental; no host application changes are required for
this audit.

## Purpose

This document records the systematic audit of Payment Plan company settings
before adding more configuration options.

The objective is to ensure that:

- every existing setting is represented consistently in the schema, API,
  settings page, validation, and runtime behavior;
- accounting behavior remains controlled by InvoiceShelf's existing invoice and
  payment systems;
- settings do not create conflicting sources of truth;
- new settings are added only when they solve a defined operational problem.

No new setting should be added until the gaps and inconsistencies identified
here are resolved or explicitly accepted.

## Implementation Status

### Completed on this branch

- Added the existing allowed source-invoice status control to the custom
  settings page.
- Normalized stored allowed source-invoice status lists in the settings
  service.
- Enforced allowed invoice relationship modes during create and update request
  validation.
- Added the same invoice relationship guardrail to both Payment Plan service
  creation and update paths.
- Added allowed invoice relationship controls to plan creation and editing,
  while retaining a historical plan's mode if later company settings disable
  it.
- Corrected Payment Plan monetary conversion, display, and input increments
  for zero-, two-, and three-decimal source invoice currencies.
- Added regression coverage for fixed minimum-payment, penalty, and penalty-cap
  conversion using zero- and three-decimal precision.
- Added focused settings, request validation, and direct service regression
  tests.
- Approved and implemented the D1-D9 penalty invoice design:
  configurable sent or draft penalty invoices, release-date due dates,
  untaxed penalty invoices, live delivery policy, duplicate delivery
  suppression, failed-delivery tracking, idempotent assessment, draft waiver
  records, and pending-draft balance exclusion.
- Added `payment_plan_penalty_deliveries` and penalty charge lifecycle fields
  for release, waiver, and delivery audit state.
- Registered a host invoice observer so draft penalty invoices are released
  only through InvoiceShelf's existing send or status action.
- Excluded draft penalty invoices from plan and customer-portal amount due
  while showing pending-release counts and amounts.
- Reopened a completed plan when a previously pending draft penalty invoice is
  released, so issued host invoices remain visible until settled.
- Updated the custom settings page, module settings schema, API resources,
  customer portal response, and public module docs for the implemented penalty
  invoice behavior.
- Verified the full module suite after implementation:
  `php artisan test --compact Modules/PaymentPlan/tests`
  passed with the current module suite result of 121 tests and 573 assertions.
- Verified the focused settings and accounting regression suite:
  `php artisan test --compact Modules/PaymentPlan/tests/Unit/PaymentPlanSettingsServiceTest.php Modules/PaymentPlan/tests/Feature/PaymentPlanAccountingTest.php Modules/PaymentPlan/tests/Feature/PaymentPlanApiTest.php`
  passed with 77 tests and 441 assertions.
- Verified formatting and bundle generation with
  `php vendor/laravel/pint/builds/pint --dirty --format agent` and
  `vite build --config Modules/PaymentPlan/vite.config.mjs`.

### Remaining verification

- `[PENDING VERIFICATION]` Re-run the settings page on an initialized host and
  compare browser behavior with the custom settings page.
- `[PENDING VERIFICATION]` Re-run the full host regression suite with enough
  memory for PDF/Dompdf tests.
- `[DEFERRED]` Draft parent invoice support remains outside this audit.

## Current Coverage

Payment Plan already provides settings for:

- enabling Payment Plans and showing invoice integrations;
- default invoice relationship and schedule mode;
- manual installment auto-distribution;
- frequency, installment count, and first due-date rules;
- allowed schedule modes, invoice relationships, frequencies, and interest
  types;
- interest limits and minimum or required additional down payments;
- maximum installment count;
- allowed source-invoice statuses;
- generated invoice status, relationship, references, templates, notes, and
  lead time;
- automatic installment invoice generation;
- generated invoice email and attachment behavior;
- due-date and generated-invoice notifications;
- active-plan editing and cancellation;
- customer portal visibility, future installments, downloads, and financial
  breakdowns;
- overdue grace periods, penalty type, amount, percentage, cap, scope, and
  calculation basis.

The custom settings page now includes the source-invoice status control that
was missing from the initial audit.

## Settings Lifecycle Reference

| Setting group | Lifecycle | Effect on existing plans |
| --- | --- | --- |
| Source status, relationship, schedule, interest, down payment, frequency, and penalty terms | Snapshot at plan creation | Does not rewrite saved plan terms |
| Enablement and penalty enablement | Snapshot at plan creation | Use the documented per-plan review/waiver path |
| Penalty invoice status | Live when a new charge is assessed | Does not change existing penalty invoices |
| Penalty delivery and recipient settings | Live at delivery time | Can skip a pending delivery; does not alter financial terms |
| Generated-invoice and due-date notification policy | Live operational policy | Does not alter invoices or plan amounts |
| Customer-portal visibility | Live response policy | Does not alter accounting records |

Eligibility is a creation-time gate. Removing a source status from the
allowed list does not rewrite existing plans, but later actions still enforce
their own invoice and authorization rules.

## Critical Findings

### 1. Allowed source-invoice statuses were missing from the custom settings page (Resolved)

The setting `allowed_parent_invoice_statuses` exists in:

- `PaymentPlanSettingsService`;
- `PaymentPlanSettingsSchema`;
- `UpdatePaymentPlanSettingsRequest`;
- `PaymentPlanEligibilityService`.

`PaymentPlanSettings.vue` now renders this control. Administrators can
configure the existing backend feature from the custom Payment Plan settings
page.

Required control values:

- Sent;
- Viewed;
- Partially paid.

Draft must not be added as a selectable status through a settings-only change.
Draft source invoices require the controlled workflow described in
`DRAFT-PARENT-INVOICE-PAYMENT-PLANS.md`.

### 2. Invoice relationship restrictions could be bypassed through the API (Resolved)

The company can configure `allowed_invoice_relationship_modes`, but the create
and update request rules previously validated the relationship against the
complete hard-coded set of `child` and `independent` values.

This allowed an administrator to disable one relationship in settings while a
direct API caller could still submit it.

The configured allowed relationship list is enforced consistently in:

- create request validation;
- update request validation;
- service-level guardrails;
- create and edit UI options.

The service must remain the final protection because API validation alone does
not protect internal callers.

### 3. Allowed source-invoice statuses were not normalized consistently (Resolved)

Other allowed-value lists are filtered against their supported constants when
settings are read. `allowed_parent_invoice_statuses` previously did not use the
same path.

The settings service now:

- remove unsupported values;
- restore the complete supported list when the stored list is empty or
  invalid;
- preserve at least one usable status;
- return values in the canonical order.

This prevents invalid stored settings from making every source invoice
ineligible or producing inconsistent search and eligibility behavior.

#### Normalization rule

Allowed-value settings are normalized when read:

1. filter the stored list to supported values;
2. restore the full default list when no supported values remain;
3. return the resulting values in their canonical constant order.

The settings API validates writes before storage. Direct service callers must
continue to receive the normalized values through `all()`; no migration is
needed because this module has not been released.

### 4. Source-invoice eligibility is a creation-time gate

The allowed source-invoice statuses are checked when invoices are searched,
selected, and a plan is created. Removing a status later does not cancel,
rewrite, or otherwise alter an existing plan. Editing, invoice generation, and
collections rely on the plan's financial snapshot and reconciliation rules,
not a live re-evaluation of the source-invoice eligibility policy.

Draft source invoices remain out of scope. The rule is defined once in
[DRAFT-PARENT-INVOICE-PAYMENT-PLANS.md](DRAFT-PARENT-INVOICE-PAYMENT-PLANS.md).

### 5. Penalty cap semantics must be explicit

`overdue_penalty_max_amount` currently caps each generated penalty charge. It
does not cap the total penalties assessed during the lifetime of a plan.

The current behavior is acceptable only if it is explicitly documented as:

> Maximum amount per penalty charge.

It must not be described as a lifetime plan cap or a cap for all overdue
penalties unless the implementation changes accordingly.

The settings label and schema now use "Maximum penalty amount per charge"
so the meaning is clear before a value is saved.

Do not add a second lifetime-cap setting until the accounting rule is decided,
implemented, and covered by tests. A lifetime cap would require clear behavior
for:

- multiple overdue installments;
- remaining-balance penalty scope;
- partial payments;
- retries after failed invoice creation;
- existing charges after settings change.

### 6. Penalty invoice behavior is partly hard-coded

Penalty invoices are currently created as separate normal InvoiceShelf
invoices. Their current behavior includes:

- sent status;
- same-day invoice and due dates;
- no tax;
- a direct relationship to the source invoice;
- normal InvoiceShelf payment and balance handling.

Penalty assessment is idempotent per plan and scope. Each charge has a stable
idempotency key, and the database enforces a unique `(payment_plan_id,
idempotency_key)` pair. Repeated scheduler runs must not create another charge
or penalty invoice for the same installment or remaining-balance scope.

This is safe only while those rules remain deliberate and compatible with
InvoiceShelf accounting. Payment Plan must not introduce a separate tax,
payment, or balance system.

The approved designs in **Open Decisions** define the penalty invoice status,
delivery, tax, due-date, waiver, and draft-balance behavior implemented by
this branch.

### 7. Currency precision is a consistency issue, not a new setting

InvoiceShelf already owns currency precision. Payment Plan receives currency
metadata from the host, but parts of the frontend still assume two decimal
places when converting between major and minor units.

This must be corrected by using the selected currency precision consistently.
Do not add a Payment Plan currency or precision setting. A module-specific
precision setting would conflict with the source invoice and could produce
incorrect balances.

The implementation must cover zero-decimal currencies such as JPY and
three-decimal currencies such as KWD or BHD. Interest, fixed amounts, penalty
amounts, and schedule distribution must use the host currency's minor-unit
scale and one documented half-up rounding rule. Automatic schedules allocate
the rounding remainder to the final installment so the installment total
always equals the plan total.

### 8. Settings have different lifecycles

Every setting must be classified before it is added or changed.

#### Snapshotted when a plan is created

These values become part of the plan's financial agreement:

- financed principal;
- interest type, rate, and amount;
- additional down payment;
- invoice relationship;
- overdue penalty enablement and terms;
- grace period;
- penalty scope and basis;
- schedule terms.

Changing company settings must not silently rewrite these values on existing
plans.

#### Read live as company policy

These values can govern future operations without changing the historical plan
agreement:

- permission to edit or cancel active plans;
- automatic invoice generation;
- invoice generation lead time;
- generated invoice delivery behavior;
- notification preferences;
- customer portal visibility;
- download visibility.

New settings must declare which lifecycle category they belong to. Do not add a
generic "apply to existing plans" switch because it could rewrite issued
financial obligations.

#### Settings lifecycle reference

| Setting group | Lifecycle | Runtime owner | Required proof |
| --- | --- | --- | --- |
| Relationship, schedule, interest, additional down payment | Snapshot | `PaymentPlanService` | Editing a plan does not read a new company default |
| Penalty enablement, type, amount, cap, scope, basis, grace period | Snapshot | `PaymentPlanService` and `PaymentPlanChargeService` | Existing plan retains its assessed terms after settings change |
| Allowed statuses, modes, frequencies, counts, and interest limits | Creation and edit policy | Requests and `PaymentPlanService` | Disallowed values fail by API and direct service call |
| Active-plan editing and cancellation | Live policy | `PaymentPlanService` | A settings change affects the next action only |
| Invoice generation, notifications, portal visibility, downloads | Live policy | Scheduler, notification, and portal services | Company A settings do not affect Company B |
| Penalty invoice status and delivery | Live policy | Charge, lifecycle, and delivery services | Existing plan terms and issued penalty invoices are unchanged |

Penalty enablement is deliberately snapshotted. Turning off the company
setting stops the feature for newly created plans only; it does not silently
waive charges for existing agreements. A future per-plan waiver must be an
explicit, audited action rather than a global settings side effect.

#### Settings parity reference

| Surface | Required coverage |
| --- | --- |
| Defaults and settings service | Every declared key, type, normalization rule, and fallback |
| Module settings schema | Every administrator-facing key and valid option |
| Custom settings page | Every schema field, grouped by the same five sections |
| Settings request | Authorization, field validation, and dependent defaults |
| Runtime | The owning service reads the setting at the lifecycle declared above |
| Tests | Defaults, invalid values, tenant isolation, authorization, and effect on behavior |

## Recommended Additional Settings

Only one additional settings group is recommended after the critical findings
are resolved.


## Open Decisions

The D1-D9 behaviors described below are implemented and covered by module
tests. The table remains `[PENDING PRODUCT APPROVAL]` where the owner, date,
or wording has not been formally recorded. This documentation state must not
be confused with missing code.

These are product decisions, not implementation tasks. Until a decision is
recorded here, the current behavior is retained and no related setting is added.

| Decision | Current behavior | Question to resolve | Recommended default | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| Penalty invoice status | Created as sent | Can a penalty invoice be created as draft before delivery? | Configurable: `sent` (default) or `draft`. Draft is released through the host's existing send action. | Product | Approved 2026-10-04 |
| Penalty due date | Same day as creation | Is a configurable due-date rule required? | No setting. Due on the date the invoice becomes sent, which equals creation date in `sent` mode. | Product | Approved 2026-10-04 |
| Penalty tax | No tax | Should host InvoiceShelf tax rules apply? | Keep untaxed. If taxation is needed, reuse host tax rules and add no module setting. | Product | Approved 2026-10-04 |
| Penalty delivery timing | No automatic email | Deliver when the penalty is assessed or when the invoice is created? | Deliver once, when the penalty invoice first reaches `sent`. | Product | Approved 2026-10-04 |
| Penalty delivery recipients | None | Are customer and company-user notifications independent? | Independent toggles, with duplicate suppression against generated-invoice notifications. | Product | Approved 2026-10-04 |
| Failed delivery | Falls back to host mail behavior, not tracked by the module | Is retry tracking needed in the module? | Record the attempt and outcome. Retry only through the host queue. | Product | Approved 2026-10-04 |
| Delivery setting lifecycle | Not applicable | Are delivery settings read live or copied to the plan? | Read live, since delivery is operational policy and not part of the financial agreement. | Product | Approved 2026-10-04 |

## Open Decisions: Proposed Designs

Status of every row below: **Approved on 2026-10-04**.

### D1. Penalty invoice status (configurable)

**Setting:** `penalty_invoice_status`

| Property | Value |
| --- | --- |
| Type | enum: `sent`, `draft` |
| Default | `sent` (preserves current behavior) |
| Lifecycle | **Live** at charge creation. The effective status is recorded on the penalty charge. |
| Normalization | A missing or unsupported value falls back to `sent` on read and write. |
| Validation | The same allowed set in the update request and the settings service. |
| UI | Radio group: "Send immediately" / "Create as draft for review". Helper text: drafts are not billed until released. |

**Why live:** The status describes how a penalty is issued, not the financial
terms. Terms (amount, basis, scope, grace period) stay snapshotted. The charge
row records the status used, so audits do not depend on the current setting.

**Release workflow:** The module owns no status machine. A draft penalty is
released with the host's existing "send" or "mark as sent" action. The module
reacts when the host invoice reaches `sent` and never changes the invoice
status itself after creation.

**Rule:** The service creates the penalty invoice through the host invoice API
and accepts only `sent` or `draft`.

### D2. Penalty due date
**Design:** Due on the date the invoice **becomes sent**. No setting.
**Why:** The grace period already exists as `overdue_grace_period`. A second
due-date rule would create two competing grace mechanisms. In `draft` mode the
due date is reset at release, otherwise a penalty drafted Monday and released
Friday would be overdue the moment the customer receives it.
**Dependency:** The host must expose an event or listener for the draft-to-sent
transition. If it does not, fall back to creation-date due dates and document
the limitation. Do not add polling.
**Revisit when:** A customer-facing requirement for payment terms on penalties
appears.

### D3. Penalty tax
**Design:** No tax. No Payment Plan tax setting, ever.
**If taxation becomes required:** Pass the host's tax configuration through
the standard invoice creation path. The module adds no tax logic.

### D4. Penalty delivery
**Design:** One setting group, all read live (operational policy, not part of
the financial agreement).

| Setting | Type | Default | Notes |
| --- | --- | --- | --- |
| `penalty_invoice_auto_email` | bool | false | Master switch. Off keeps current behavior. |
| `penalty_invoice_notify_customer` | bool | true | Only applies when master is on. |
| `penalty_invoice_notify_company_users` | bool | false | Independent of customer toggle. |
| `penalty_invoice_attach_pdf` | bool | true | Uses the host PDF generator. |

**Channels:** Reuse the channel options already offered for generated-invoice
notifications. Do not add a new channel system.
**Timing:** Delivery is queued once, when the penalty invoice **first reaches
`sent`**. In `sent` mode this is creation. In `draft` mode nothing is
delivered until a person releases the draft.
**Settings page note:** If the master switch is on and status is `draft`, show
"Delivery starts when the draft is released."
**Validation:** If the master switch is on, at least one recipient toggle must
be on. Enforced in the request and in the settings service.

### D5. Duplicate suppression
**Design:** A delivery record per penalty invoice, recipient type, and channel.

| Field | Purpose |
| --- | --- |
| `payment_plan_charge_id` | Links to the assessed penalty |
| `recipient_type` | customer or company_user |
| `channel` | mail, etc. |
| `status` | pending, sent, failed, skipped |
| `attempt_count` | Retry counter |
| `failure_message` | Truncated failure reason |
| `delivered_at` | Timestamp |

A unique index on (`payment_plan_charge_id`, `recipient_type`, `channel`)
makes delivery idempotent. Penalty invoices use this separate delivery path,
so they do not enter installment-generated notification handling.

**Added for draft mode:** A `released_at` column on the penalty charge lets the
delivery job tell "created" from "released". A draft released twice (sent,
reverted, sent again) never triggers a second delivery.

### D6. Failed delivery
**Design:** Queue job using the host queue's retry and backoff (3 attempts).
Each attempt updates the delivery record. After the final failure the status
stays `failed`, and the plan page shows a warning with the last error.
**Out of scope:** A module-owned retry scheduler. Manual resend goes through
the host's existing invoice send action.

### D7. Idempotent penalty assessment
**Design:** The existing unique (`payment_plan_id`, `idempotency_key`) key
keeps assessment idempotent for the supported once-per-scope penalty rule. The
scheduler can run twice and the second attempt returns the original charge and
invoice instead of creating another sent invoice or draft.

### D8. Settings lifecycle and waiver
**Design:**
- Penalty terms, scope, basis, and grace period: **snapshotted** at plan creation.
- Penalty enablement: **snapshotted**. The escape hatch is a documented
  **per-plan penalty waiver** (who, when, reason), not a global setting.
- `penalty_invoice_status` and the delivery group (D4): **live**.
- If delivery is disabled after a charge is created but before the job runs,
  the job rechecks the setting at send time and skips with status `skipped`.
- A **draft** penalty is waived by deleting the draft through the host. The
  waiver record stores the acting user, timestamp, and fixed host-deletion
  reason.
- A **sent** penalty cannot be waived by the module. Reversal goes through host
  credit or cancellation behavior.

### D9. Plan balances and pending drafts (new)
**Design:** Draft penalty invoices are **excluded** from the plan's amount due
and from customer-portal balances. The plan page shows "N penalties pending
release". A completed plan is reopened if one of its draft penalties is later
sent, ensuring the issued host invoice remains visible until settled.
**Stale drafts:** No automatic release and no expiry setting. The pending
indicator is the only mechanism. Handle stale drafts as a separate decision if
they become a real problem.

### Completed D1-D9 regression tests
- Defaults: new company has `penalty_invoice_status` = `sent`, master delivery
  switch off, and creates no deliveries.
- Status setting: `draft` creates a draft penalty invoice and queues no delivery.
- Invalid status: API and service reject it; a bad stored value reads as `sent`.
- Release: draft to sent sets the due date to the release date and queues
  delivery exactly once.
- Re-release: a later sent transition does not duplicate delivery.
- Balances: draft penalties are excluded from plan amount due and portal totals.
- Validation: master on with both recipients off is rejected by API and service.
- Idempotency: running assessment twice yields one charge and one invoice, in
  both `sent` and `draft` modes.
- Delivery: one record per recipient and channel, no duplicate with
  generated-invoice notifications.
- Failure: three failed attempts leave status `failed` and `failure_message` set.
- Waiver: a draft is deleted with a waiver record; a sent penalty cannot be waived.
- Lifecycle: changing status or delivery settings never alters existing plan
  terms or the status of existing penalties.
- Tenancy: company A's settings never affect company B.
- Defaults assertion: penalty invoices are `sent` by default, due on the date
  they become sent, and untaxed.

The complete Payment Plan module test suite passed after these tests were
added.

### Resolution rule

A decision is resolved when its Status is changed to Approved, with the chosen
behavior and date recorded. Penalty-delivery settings (implementation step 8)
may be started only when every row is Approved or explicitly deferred.

## Settings That Must Not Be Added

Payment Plan must continue using InvoiceShelf as the source of truth. Do not
add duplicate settings for:

- currency;
- currency precision;
- company timezone;
- mail transport;
- PDF generation;
- invoice numbering;
- tax catalogue;
- customer authentication;
- payment recording;
- payment allocation;
- customer credit;
- scheduler frequency.

The host scheduler controls command cadence. Payment Plan may control whether
its scheduled work is enabled and how it behaves, but it must not pretend to
control the deployment scheduler frequency.

Draft source-invoice support is also deferred. It is a separate accounting
feature, not a settings-only option. It requires:

- draft invoice selection;
- explicit confirmation guards;
- source snapshot reconciliation;
- changed-total handling;
- customer and currency validation;
- prevention of installment generation while the source remains draft;
- tests for all transitions.

## Implementation Order Resolution

The original implementation order is complete for the current module scope:

1. `[COMPLETE]` Relationship restrictions and service guardrails.
2. `[COMPLETE]` Allowed parent-status normalization and settings UI.
3. `[COMPLETE]` Lifecycle classification and existing-plan protection.
4. `[COMPLETE]` Currency precision and zero-/three-decimal coverage.
5. `[COMPLETE]` Penalty cap semantics and idempotent assessment.
6. `[COMPLETE]` Settings parity, authorization, and tenant isolation coverage.
7. `[COMPLETE]` Approved D1-D9 penalty status, delivery, waiver, and
   pending-draft behavior.
8. `[PENDING VERIFICATION]` Initialized-host browser and full host regression
   revalidation.
9. `[DEFERRED]` Draft parent invoice support.

## Acceptance Criteria

The settings work is complete only when:

- every backend setting intended for administrators is visible in the
  appropriate settings UI;
- every UI restriction is enforced by API validation and service guardrails;
- invalid stored allowed-value lists are normalized safely;
- source-invoice eligibility uses the same status rules for search, selection,
  and final creation;
- penalty caps have one documented accounting meaning;
- repeated penalty assessment is idempotent at the database boundary;
- penalty invoices use existing InvoiceShelf invoice and payment behavior;
- currency calculations respect the source invoice currency precision;
- changing company settings does not rewrite existing plan financial terms;
- tests cover defaults, invalid values, API enforcement, runtime enforcement,
  existing-plan behavior, tenant isolation, and settings authorization;
- documentation matches the actual implementation.

## Explicit Non-Goals

This audit does not authorize:

- draft parent invoice support;
- a second payment or accounting ledger;
- lifetime penalty caps;
- configurable scheduler cadence;
- duplicate host-level settings;
- unrelated role, permissions, or customer portal redesign.
