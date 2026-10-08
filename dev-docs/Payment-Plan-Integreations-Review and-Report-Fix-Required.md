# Payment Plan — Product & Development Review

## Current Status

**Implementation:** `[COMPLETE]` for the review scope
**Verification:** `[PENDING VERIFICATION]` for initialized-host browser,
responsive screenshot, and full host regression checks
**Last module verification:** October 6, 2026
**Current result:** 124 PaymentPlan tests passed with 592 assertions

This document records the review requirements and their implementation status.
The requirements below were implemented in the standalone module. Earlier
screenshots and wording describe the problems at the time of review; they are
not evidence that the current UI still has those defects.

## 1. Purpose

The Payment Plan functionality is already under development. This document is a **product and UI/UX review of the current implementation**.

The purpose of this review is to identify the remaining issues that should be
corrected before release.

This is **not a request to redesign the Payment Plan module or rebuild functionality that is already implemented**.

The focus for  is:

* Fix identified UI/UX issues.
* Correct missing or incorrect actions.
* Make actions reflect the current state.
* Correct positioning and alignment.
* Ensure the Invoice ↔ Payment Plan relationship is clear.
* Keep the existing workflow and architecture unless a change is required to fix one of the identified issues.

## Implementation Status — October 6, 2026

The implementation for this review scope is complete in the module source and
compiled module asset:

* Invoice More Actions exposes **Create Payment Plan** only for eligible
  invoices and shows the linked plan when one exists.
* Payment Plan actions are derived from the plan state and permissions.
* Draft plans expose edit/confirm/cancel actions; active plans expose only
  currently executable edit/cancel/generation/payment actions.
* Partially paid plans can record payments and generate only still-missing
  installment invoices.
* Expired, completed, and cancelled plans are read-only apart from view/history
  navigation. Direct API execution is protected by the same expired-state
  restrictions.
* Invoice generation actions are hidden when every installment invoice already
  exists.
* New Invoice Payment Plan controls use the host extension slots; the
  configuration section renders after invoice items.
* Main → New registers **Payment Plan**.
* View Invoice displays the invoice-to-plan relationship, plan reference,
  relationship mode, installment reference, and state-aware links.
* Automatic and manual schedule controls use standard InvoiceShelf controls,
  and manual totals must exactly reconcile with the financed total.
* `dist/init.js` was rebuilt after the source changes.

Focused validation passes: 124 PaymentPlan tests (592 assertions), formatting,
the module asset build, and the module/package boundary checks.
Browser screenshot comparison and a complete initialized-database flow remain
pending and are intentionally not marked complete below.

---

# 2.  Review Items

## 2.1 Invoice More Actions — Create Payment Plan

**Screenshot:**
`Modules\PaymentPlan\img\ActionListOnInvoicesIsMissingCreatePaymentPlan.png`

At the time of this review, the Invoice Action List was missing the **Create
Payment Plan** action where it should be available. The current implementation
now supplies this action through the module integration when the invoice is
eligible.

### Required

Add:

**Create Payment Plan**

to the Invoice → More Actions list when the invoice is eligible.

Expected:

```text
Invoice
  → More Actions
      → Create Payment Plan
```

### State consideration

The action should not be shown when:

* The invoice is already associated with a Payment Plan.
* The invoice is generated/linked through an existing Payment Plan where another plan is not permitted.
* The current invoice state does not allow Payment Plan creation.

The existing Invoice action pattern should be reused. No new action framework is required.

---

# 2.2 Create Payment Plan — State-Based Availability

The availability of **Create Payment Plan** should be determined by the current invoice state and existing Payment Plan relationship.

The basic rule is:

```text
Eligible invoice
      ↓
Show Create Payment Plan
```

```text
Already associated / not eligible
      ↓
Do not show Create Payment Plan
```

For an invoice that already has a Payment Plan, the UI should show the existing relationship instead of continuing to offer another Create Payment Plan action.

The purpose is to prevent users from being presented with an action that is not valid for the current situation.

---

# 2.3 Payment Plan Actions Based on Current State

**Screenshot:**
`Modules\PaymentPlan\img\PaymentPlansShouldActionsBasedOnCurrentState.png`

The Payment Plan action list must reflect the current Payment Plan state. This
requirement is implemented through the module's centralized action resolver.

The same generic actions should not be displayed for every Payment Plan.

For example:

* Draft → draft-related actions
* Active → active-related actions
* Partially Paid → payment-related actions
* Completed → completed/view-related actions
* Cancelled → cancelled/view-related actions
* Expired → expired/view-related actions

### Required

Review the existing actions and remove actions that are clearly not applicable to the current state.

For example, a Completed Payment Plan should not continue to display actions intended to modify or activate an active/draft Payment Plan.

###  approach

Keep this simple.

There is no need to introduce a complex state-management framework for this change.

The requirement is simply:

> **Show actions that make sense for the current state and hide actions that are no longer applicable.**

---

# 2.4 New Invoice — Payment Plan Toggle Position

**Screenshot:**
`Modules\PaymentPlan\img\newInvoice1-PymentPlaneToggleInwrongPosstion.png`

The Payment Plan toggle/option on New Invoice is currently positioned incorrectly.

### Required

Move the existing Payment Plan option to the correct agreed location.

The control should:

* Be logically associated with the invoice/payment options.
* Align with surrounding controls.
* Follow the existing InvoiceShelf UI pattern.
* Clearly communicate that enabling it creates/configures a Payment Plan.

This is a **UI positioning correction**, not a request to change the existing Payment Plan functionality.

---

# 2.5 New Invoice — Payment Plan Configuration Alignment

**Screenshot:**
`Modules\PaymentPlan\img\newInvoice2-GenerateUIWhenToggleIsEnabledIsNotAligned.png`

When the Payment Plan option is enabled, the generated Payment Plan configuration UI is not correctly aligned.

### Required

Correct:

* Position
* Alignment
* Spacing
* Labels
* Input controls
* Container placement
* Relationship between the toggle and the generated configuration

The configuration should visually appear as part of the Payment Plan option.

### Important

Do not redesign the existing Payment Plan configuration.

The requirement is to make the current implementation visually consistent and usable.

---

# 2.6 New Payment Plan — Step Alignment

**Screenshot:**
`Modules\PaymentPlan\img\NewPaymentPlanStepsUINotAligned.png`

The existing New Payment Plan steps have alignment inconsistencies.

### Required

Correct the layout across the existing steps, including:

* Step headings
* Form width
* Field alignment
* Margins
* Spacing
* Buttons
* Navigation
* Content containers

Moving from one step to another should feel like the same workflow rather than separate layouts.

###  scope

Keep the existing workflow.

This review does not require adding or removing steps unless an existing step is clearly broken.

---

# 2.7 Payment Plan in Main → New

**Screenshot:**
`Modules\PaymentPlan\img\PaymentPlanMissingFromMain-New-Dropdwon.png`

Payment Plan should be available from the main **New** menu.

Expected:

```text
Main
  → New
      → Payment Plan
```

### Required

Verify that:

* Payment Plan is present.
* The existing Payment Plan creation workflow opens correctly.
* The menu uses the same styling and terminology as the other New options.

If this is already implemented, no additional development is required beyond verification.

---

# 2.8 View Invoice — Payment Plan Position

**Screenshot:**
`Modules\PaymentPlan\img\ViewingInvoiceTogglePossition.png`

The Payment Plan control/section on View Invoice needs to be positioned consistently with the rest of the Invoice UI.

### Required

* Correct the position of the Payment Plan control.
* Keep it consistent with New/Edit Invoice.
* Maintain the existing functionality.

If the invoice already has a Payment Plan, the View Invoice screen should communicate that relationship rather than presenting the user with a generic Create Payment Plan action.

---

# 2.9 Invoice ↔ Payment Plan Relationship

The existing UI should make the relationship between an Invoice and its Payment Plan clear.

Example:

```text
Invoice
INV-000004

Payment Plan
PP-INV-000004-001
```

The user should be able to understand immediately:

* Which invoice the Payment Plan belongs to.
* Which Payment Plan belongs to the invoice.
* The current Payment Plan status.

This should use the existing UI patterns rather than introducing a new relationship-management interface.

---

# 2.10 Payment Plan Naming

The Payment Plan naming convention is:

**`PP-[Invoice Number]-[Sequence]`**

Example:

**`PP-INV-000004-001`**

Where:

* `PP` = Payment Plan
* `INV-000004` = Original Invoice
* `001` = Payment Plan sequence

### Important

This is the **Payment Plan naming convention**.

It is **not a screenshot naming convention**.

The original Invoice Number and Payment Plan identifier should remain separately identifiable.

---

# 2.11 Payment Plan Navigation / Structure

**Screenshot:**
`Modules\PaymentPlan\img\PaymentPlanNationStructureNotAlighed.png`

The existing Payment Plan page/navigation structure needs UI alignment and clarity improvements.

The user should be able to understand the basic relationship:

```text
Customer
   ↓
Original Invoice
   ↓
Payment Plan
   ↓
Installments / Schedule
   ↓
Payments
```

### Required

* Correct the identified alignment issues.
* Make the Invoice and Payment Plan relationship clear.
* Keep the existing navigation structure.
* Avoid adding additional navigation layers unless necessary.

This is primarily a **UI/UX correction**.

---

# 3.  Consistency Requirement

The same basic Payment Plan rules should apply wherever the user accesses the functionality.

Relevant existing entry points include:

* Invoice List
* Invoice More Actions
* View Invoice
* Edit Invoice
* New Invoice
* Payment Plan List
* Payment Plan Details

For example:

If:

**INV-000004**

already has:

**PP-INV-000004-001**

the user should not see **Create Payment Plan** on one screen while another screen correctly shows the existing Payment Plan.

The UI should remain consistent with the current state.

---

# 4.  State-Based Action Principle

The implementation does not need to become over-engineered.

The principle is simply:

```text
Current state
     ↓
Determine applicable actions
     ↓
Display those actions
```

The user should not be offered actions that clearly cannot be performed in the current state.

This applies to both:

* Invoice → Create Payment Plan
* Payment Plan → available actions

---

# 5.  Acceptance Checklist

### Invoice Actions

* [x] Create Payment Plan is available from Invoice → More Actions where applicable.
* [x] Create Payment Plan is not shown when the invoice already has a Payment Plan where another is not permitted.
* [x] Invoice state is considered before showing the action.

### Payment Plan Actions

* [x] Payment Plan actions reflect the current state.
* [x] Completed plans do not show inappropriate active/draft actions.
* [x] Cancelled/expired plans do not show inappropriate active actions.
* [x] Existing workflow and functionality remain intact.

### New Invoice

* [x] Payment Plan toggle is positioned correctly in the invoice-create action slot.
* [x] Toggle aligns with surrounding UI through shared InvoiceShelf controls.
* [x] Generated Payment Plan configuration is rendered after invoice items and uses the shared form layout.
* [x] Existing functionality continues to work in focused module/API and frontend checks.

### New Payment Plan

* [x] Existing steps use one consistent page/card/container layout.
* [x] Form fields, headings, navigation and buttons use shared InvoiceShelf controls.
* [x] Existing workflow is preserved.

### Navigation

* [x] Payment Plan is registered from Main → New.
* [x] Existing navigation remains consistent in module route registration.

### View Invoice

* [x] Payment Plan control is registered as an invoice-detail panel.
* [x] Existing Payment Plan relationship is clearly shown with reference and status.
* [x] Create Payment Plan is not incorrectly shown when a Payment Plan already exists.

### Naming

* [x] Payment Plan uses `PP-[Invoice Number]-[Sequence]`.
* [x] Example: `PP-INV-000004-001`.
* [x] Payment Plan naming is not confused with screenshot naming.

### Overall

* [ ] All identified screenshot issues have been visually rechecked in a browser.
* [x] Existing functionality is not unnecessarily redesigned.
* [x] The review remains focused on fixing and completing the current implementation.
* [x] No unnecessary new architecture or feature scope is introduced.

---

# 6.  Product Direction

The goal of this review is straightforward:

> **Complete and polish the existing Payment Plan implementation rather than expanding the scope.**

The development team should focus on the issues identified in this review, verify what is already working, and correct only what is missing, inconsistent, or not behaving correctly.

**Payment Plan** should be simple, consistent, and reliable.

New capabilities that are not required to resolve the current issues should be
considered separately rather than added to this review scope.
