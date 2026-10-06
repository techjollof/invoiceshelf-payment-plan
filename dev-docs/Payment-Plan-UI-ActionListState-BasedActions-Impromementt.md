# Payment Plan — Comprehensive UI, Workflow, State & Action Requirements

## Current Status

**Implementation:** `[COMPLETE]` for the documented module UI and action rules
**Verification:** `[PENDING VERIFICATION]` for initialized-host browser,
responsive layout, and screenshot comparison
**Last module verification:** October 6, 2026
**Current result:** 121 PaymentPlan tests passed with 573 assertions

This document contains both historical UI requirements and the current
state-driven behavior. A checked implementation item means the module code
supports it; the runtime verification section remains authoritative for work
that still needs a browser or initialized host.

## 1. Purpose

This document defines the required UI/UX, navigation, workflow, naming, state
handling, and action behavior for the **Payment Plan module** in InvoiceShelf.

The objective is to make Payment Plan functionality consistent across:

* Invoice List
* Invoice Details / View Invoice
* New Invoice
* Edit Invoice
* Main → New menu
* Payment Plan List
* Payment Plan Details
* Payment Plan creation workflow
* Payment Plan installment/payment management
* Invoice More Actions

The implementation must follow a **state-driven approach** so that users are only presented with actions that are valid for the current Invoice or Payment Plan state.

## Implementation Status — September 25, 2026

Implemented in the PaymentPlan module and rebuilt into `dist/init.js`:

* State-aware Invoice More Actions integration for Create/View/Edit Payment
  Plan.
* Centralized Payment Plan state/action resolution for draft, active,
  partially paid, completed, cancelled, and expired plans.
* Draft plans expose edit/confirm/cancel; active plans expose only executable
  edit/cancel/generation/payment actions.
* Partially paid plans retain payment actions and can generate only missing
  installment invoices.
* Expired, completed, and cancelled plans expose read-only view/history
  behavior, and expired-state execution is rejected by backend authorization.
* Generate Invoice is hidden after all installment invoices have been created.
* Eligibility validation in both the UI and service/request layers.
* Main → New registration, module page routes, invoice-create contribution,
  invoice-create save hook, and invoice-detail relationship panel.
* Standard InvoiceShelf layout and controls across list, create, edit, and
  detail pages.
* Child and independent generated-invoice modes with explicit relationship
  display and `PP-[Invoice Number]-[Sequence]` references.

Focused validation passes: 121 PaymentPlan tests (573 assertions), formatting,
the module asset build, PHP syntax, and module/package validation.
Browser-level visual verification and the full initialized-database workflow
remain pending.

---

# 2. Payment Plan Naming Convention

The Payment Plan identifier must follow this format:

**`PP-[Invoice Number]-[Sequence]`**

Example:

**`PP-INV-000004-001`**

Where:

* `PP` = Payment Plan prefix
* `INV-000004` = original invoice number
* `001` = Payment Plan sequence for that invoice

### Example

If invoice:

`INV-000004`

has its first Payment Plan:

`PP-INV-000004-001`

If the business rules ever allow another Payment Plan for the same invoice, the sequence would increment:

`PP-INV-000004-002`

However, whether a second Payment Plan is permitted must be controlled by the business/state rules. The UI must not simply allow creation because the sequence number exists.

### Important

`PP-INV-000004-001` is the **Payment Plan naming/identifier convention**.

It is **not** a screenshot naming convention.

Screenshot filenames remain the actual files stored under:

`Modules\PaymentPlan\img`

---

# 3. Visual References

The current visual references are located in:

`Modules\PaymentPlan\img`

The screenshots are implementation references and should be used to correct the corresponding UI areas.

### Screenshot references

* **Invoice Action List — Create Payment Plan**
  `ActionListOnInvoicesIsMissingCreatePaymentPlan.png`

* **New Invoice — Payment Plan Toggle Position**
  `newInvoice1-PymentPlaneToggleInwrongPosstion.png`

* **New Invoice — Generated Payment Plan UI Alignment**
  `newInvoice2-GenerateUIWhenToggleIsEnabledIsNotAligned.png`

* **New Payment Plan — Steps Alignment**
  `NewPaymentPlanStepsUINotAligned.png`

* **Main New Dropdown — Payment Plan Missing**
  `PaymentPlanMissingFromMain-New-Dropdwon.png`

* **Payment Plan — State-Based Actions**
  `PaymentPlansShouldActionsBasedOnCurrentState.png`

* **Payment Plan — Navigation / Structure**
  `PaymentPlanNationStructureNotAlighed.png`

* **View Invoice — Payment Plan Control Position**
  `ViewingInvoiceTogglePossition.png`

---

# 4. Invoice More Actions — Create Payment Plan

## Screenshot

`ActionListOnInvoicesIsMissingCreatePaymentPlan.png`

The Invoice More Actions / Action List must provide:

**Create Payment Plan**

when the invoice is eligible.

Expected navigation:

**Invoice → More Actions → Create Payment Plan**

The action should be treated as a normal invoice operation and should be available from the same action mechanism used by other invoice operations.

### Requirements

* Add **Create Payment Plan** to the Invoice Action List.
* Only display the action when the invoice is eligible.
* Do not display the action for invoices that already have an applicable Payment Plan relationship.
* Do not display the action when the invoice state/business rules prevent creation.
* Do not show an action that will immediately fail because of the current state.
* The same eligibility rules must be used everywhere the Create Payment Plan action is exposed.

---

# 5. Create Payment Plan Eligibility

Create Payment Plan must be controlled by the invoice's current state and Payment Plan relationship.

The UI should answer:

> "Can a Payment Plan legitimately be created for this invoice right now?"

before displaying the action.

### Eligible example

Invoice:

* exists
* is not already associated with a Payment Plan
* is in a state that permits Payment Plan creation

Result:

**Create Payment Plan → Available**

### Ineligible example

Invoice:

* is already generated from a Payment Plan
* is already linked to a Payment Plan
* has an active Payment Plan relationship
* is completed/locked according to business rules
* otherwise cannot legally create another Payment Plan

Result:

**Create Payment Plan → Not displayed**

### Important

Do not rely on simply disabling the button after displaying it.

Where possible:

> **Invalid actions should not be presented to the user.**

---

# 6. Invoice State vs Payment Plan State

Invoice state and Payment Plan state are related but should not be treated as the same state.

The system should maintain a clear relationship between:

**Invoice**

→ Payment Plan relationship

→ Payment Plan

→ Installments / Payment Schedule

→ Payments

→ Current status

This allows the UI to determine which actions are valid.

---

# 7. Payment Plan State-Based Actions

## Screenshot

`PaymentPlansShouldActionsBasedOnCurrentState.png`

Every Payment Plan must display actions according to its current state.

The Payment Plan page must not display the same generic action list for every Payment Plan.

### Example states

Depending on the final business model, Payment Plan states may include:

* Draft
* Pending
* Active
* Partially Paid
* Completed
* Cancelled
* Expired

The exact state names should follow the application's domain model.

### State-driven model

```text
Payment Plan
      ↓
Determine current state
      ↓
Determine allowed operations
      ↓
Display permitted actions
```

### Example

A Payment Plan in **Draft** may allow actions such as:

* Edit
* Continue
* Activate
* Delete/Cancel, depending on business rules

A Payment Plan in **Active** may allow:

* View
* Record/manage payment
* View installments
* Cancel, if permitted
* Other active-plan operations

A **Completed** Payment Plan should not display actions intended only for an active or draft plan.

A **Cancelled** Payment Plan should not display active-plan operations.

An **Expired** Payment Plan should not display actions that imply it is still active.

---

# 8. State-Based Action Rules

The same business state must produce the same action availability regardless of where the user accesses the object.

For example:

If a Payment Plan is Completed, it must not suddenly expose different actions because the user opened it from:

* Payment Plan List
* Payment Plan Details
* Invoice Details
* Customer Details
* another related page

The business rule should be centralized.

### Recommended architecture

```text
Current Object
      ↓
Current State
      ↓
Business Eligibility Rules
      ↓
Allowed Actions
      ↓
UI Action List
```

This avoids duplicating business logic inside individual pages.

---

# 9. New Invoice — Create Payment Plan Toggle

## Screenshot

`newInvoice1-PymentPlaneToggleInwrongPosstion.png`

The Create Payment Plan toggle on the New Invoice page is currently positioned incorrectly.

The control must be moved to the agreed location within the invoice creation UI.

### Requirements

* Place the Payment Plan toggle in a logically related location.
* The control should clearly communicate that enabling it will create/configure a Payment Plan for the invoice.
* It should visually belong to the invoice/payment configuration section.
* Maintain consistent spacing with surrounding controls.
* Maintain consistent label alignment.
* Use the same control style as other InvoiceShelf toggles/options.

The user should not have to search unrelated sections of the form to discover Payment Plan configuration.

---

# 10. New Invoice — Payment Plan Configuration

## Screenshot

`newInvoice2-PymentPlaneGenerateUIWhenToggleIsEnabledIsNotAligned.png`

When the Create Payment Plan toggle is enabled, the Payment Plan configuration UI must appear directly and clearly associated with the toggle.

### Requirements

Fix:

* Horizontal alignment
* Vertical alignment
* Container positioning
* Label alignment
* Input alignment
* Section spacing
* Padding
* Heading positioning
* Relationship between toggle and configuration fields
* Responsive behavior

The generated configuration should visually appear as a child/extension of the Payment Plan option.

It should not look like an unrelated form section that appeared elsewhere on the page.

### Toggle behavior

When disabled:

* Payment Plan configuration should not be unnecessarily visible.

When enabled:

* Payment Plan configuration should appear.
* The fields should be immediately usable.
* The configuration must remain associated with the invoice being created.

---

# 11. New Invoice — Payment Plan Creation Flow

When a user enables Payment Plan creation during invoice creation, the system should maintain a clear relationship:

```text
New Invoice
    ↓
Create Payment Plan = Enabled
    ↓
Payment Plan Configuration
    ↓
Create Invoice + Payment Plan
    ↓
Invoice ↔ Payment Plan relationship
```

The resulting Payment Plan must reference the original invoice.

The Payment Plan identifier should follow:

**`PP-[Invoice Number]-[Sequence]`**

Example:

**`PP-INV-000004-001`**

The system should generate this identifier from the actual created invoice number rather than requiring the user to manually construct it.

---

# 12. Main → New Menu

## Screenshot

`PaymentPlanMissingFromMain-New-Dropdwon.png`

Payment Plan must be available from the application's primary New menu.

Expected navigation:

**Main → New → Payment Plan**

### Requirements

* Add Payment Plan to the Main → New menu.
* Use consistent terminology: **Payment Plan**.
* Use the same menu styling and ordering conventions as other New actions.
* Opening the option should start the Payment Plan creation workflow.
* The workflow must allow the user to select/configure the applicable invoice/customer information according to business rules.

---

# 13. New Payment Plan — Multi-Step Workflow

## Screenshot

`NewPaymentPlanStepsUINotAligned.png`

The New Payment Plan workflow currently has alignment inconsistencies between steps.

All steps must use a consistent layout.

### Requirements

Ensure consistency for:

* Step headings
* Step indicators
* Form width
* Container width
* Left/right margins
* Input alignment
* Label alignment
* Vertical spacing
* Section spacing
* Navigation buttons
* Back/Next/Save actions
* Error messages
* Validation messages

The current implementation presents the supported flow as five user-facing
steps: source invoice, financing, interest, schedule, and review/confirmation.
The older seven-step breakdown in the master specification is conceptual; it
separates invoice relationship and preview for explanation rather than
requiring seven rendered screens.

### Principle

Moving between steps should not cause the form to unexpectedly change width or alignment.

The workflow should feel like one continuous process rather than separate screens designed independently.

---

# 14. Payment Plan Creation Workflow

The workflow should clearly communicate the relationship between the Payment Plan and the original invoice.

Recommended conceptual flow:

```text
Step 1
Select / Confirm Invoice
        ↓
Step 2
Configure Payment Plan
        ↓
Step 3
Configure Installments / Schedule
        ↓
Step 4
Review
        ↓
Create Payment Plan
```

The actual number and names of steps should follow the existing application design.

The important requirement is that the user can understand:

1. Which invoice the Payment Plan belongs to.
2. Which customer is involved.
3. How much is being scheduled.
4. How installments are structured.
5. When payments are expected.
6. What the final Payment Plan will create.
7. What happens when the user confirms creation.

---

# 15. Payment Plan Navigation / Structure

## Screenshot

`PaymentPlanNationStructureNotAlighed.png`

The Payment Plan page structure/navigation must clearly communicate the relationships between the main objects.

At minimum, the UI should make the following relationship understandable:

```text
Customer
   ↓
Original Invoice
   ↓
Payment Plan
   ↓
Payment Schedule / Installments
   ↓
Payments
   ↓
Payment Plan Status
```

### Requirements

The Payment Plan interface should provide clear access to:

* Payment Plan identifier
* Original Invoice
* Customer
* Total amount
* Scheduled amount
* Paid amount
* Remaining amount
* Installments
* Due dates
* Payment status
* Payment Plan status
* Relevant actions

The user should not need to navigate through unrelated pages to understand what the Payment Plan represents.

---

# 16. Payment Plan Identifier Display

The Payment Plan identifier must be visible wherever users need to identify the Payment Plan.

Example:

**PP-INV-000004-001**

Potential locations include:

* Payment Plan List
* Payment Plan Details
* Invoice Details when linked
* Payment Plan-related dialogs
* Confirmation/review screens
* Relevant customer views

The identifier should be treated as the Payment Plan's business reference.

Do not replace the original invoice number with the Payment Plan number.

Both should remain distinguishable:

```text
Invoice:
INV-000004

Payment Plan:
PP-INV-000004-001
```

---

# 17. View Invoice — Payment Plan UI

## Screenshot

`ViewingInvoiceTogglePossition.png`

The Payment Plan control/relationship on View Invoice must be positioned consistently with the New/Edit Invoice experience.

### Requirements

* Use the agreed Payment Plan UI location.
* Keep the visual structure consistent with New Invoice and Edit Invoice.
* If the invoice does not have a Payment Plan and is eligible:

  * Provide Create Payment Plan where appropriate.
* If the invoice already has a Payment Plan:

  * Show the existing relationship.
  * Show the Payment Plan identifier.
  * Provide relevant Payment Plan actions.
* If the invoice is not eligible:

  * Do not present Create Payment Plan.

### Example

```text
Invoice: INV-000004

Payment Plan:
PP-INV-000004-001

Status:
Active
```

The user should immediately understand that the invoice already has a Payment Plan.

---

# 18. New vs Edit vs View Invoice Consistency

Payment Plan behavior must be consistent across:

### New Invoice

User can create a Payment Plan as part of invoice creation when permitted.

### Edit Invoice

User can view/manage the Payment Plan relationship according to business rules.

### View Invoice

User can see the Payment Plan relationship and available actions.

The same underlying eligibility/state rules must be used in all three places.

Do not implement three separate versions of the Payment Plan logic.

---

# 19. Invoice Generated by a Payment Plan

If an invoice is generated by or associated with a Payment Plan, the UI must recognize the relationship.

The invoice should not incorrectly appear as an independent invoice eligible to create another Payment Plan when the business rules prohibit it.

### Expected behavior

```text
Invoice
  ↓
Already associated with Payment Plan
  ↓
Create Payment Plan = Not available
```

Instead, show the existing Payment Plan relationship and relevant actions.

---

# 20. Prevent Duplicate / Invalid Payment Plans

The system must prevent users from creating Payment Plans that are invalid according to the business rules.

This protection must exist at more than the UI level.

### UI layer

Do not show Create Payment Plan when clearly ineligible.

### Business/service layer

Validate eligibility again when the creation request is submitted.

This is important because UI visibility alone is not sufficient protection.

### Example

Even if a user somehow submits a Create Payment Plan request for an invoice that already has an active Payment Plan, the backend/business logic must reject the invalid operation.

---

# 21. Payment Plan Actions Matrix

The final action list should be driven by state.

| Object       | State                             | Create New Payment Plan | Expected Action Category          |
| ------------ | --------------------------------- | ----------------------: | --------------------------------- |
| Invoice      | Eligible / no Payment Plan        |               Available | Create Payment Plan               |
| Invoice      | Already linked to Payment Plan    |           Not available | View/manage existing Payment Plan |
| Invoice      | Payment Plan generated/associated |           Not available | Payment Plan relationship actions |
| Invoice      | Completed/locked where prohibited |           Not available | Permitted invoice actions only    |
| Payment Plan | Draft                             |          Not applicable | Draft/configuration actions       |
| Payment Plan | Pending                           |          Not applicable | Pending-state actions             |
| Payment Plan | Active                            |          Not applicable | Active Payment Plan actions       |
| Payment Plan | Partially Paid                    |          Not applicable | Payment/installment actions       |
| Payment Plan | Completed                         |          Not applicable | Completed-state actions           |
| Payment Plan | Cancelled                         |          Not applicable | Cancelled-state actions           |
| Payment Plan | Expired                           |          Not applicable | Expired-state actions             |

This table describes the UI/state principle. The final permitted actions must follow the application's confirmed business rules.

---

# 22. Payment Plan Action Examples

The exact action names should follow the application's existing terminology, but the behavior should follow the state.

### Draft

Possible actions:

* Edit
* Continue
* Activate
* Delete/Cancel

### Pending

Possible actions:

* View
* Edit, if permitted
* Activate/Confirm, if applicable
* Cancel, if permitted

### Active

Possible actions:

* View
* Manage installments
* Record/manage payment
* Cancel, if permitted

### Partially Paid

Possible actions:

* View
* Manage remaining installments
* Record/manage payment
* View payment history

### Completed

Possible actions:

* View
* View payment history
* View invoice

Do not show actions that imply the Payment Plan can still be activated or configured if it is already completed.

### Cancelled

Possible actions:

* View
* View history
* View original invoice

Do not show normal active-plan operations.

### Expired

Possible actions:

* View
* View history
* View original invoice

Any renewal/recreation action must follow explicit business rules rather than being automatically assumed.

---

# 23. Action Visibility Principle

The primary implementation principle is:

> **Actions should be state-driven, not page-driven.**

The application should not ask:

> "Which page am I on?"

and then decide which actions to show.

It should ask:

> "What object is this, what is its current state, and what operations are permitted?"

Then the UI renders the resulting actions.

### Recommended architecture

```text
Object
  ↓
Object Type
  ↓
Current State
  ↓
Business Rules
  ↓
Allowed Operations
  ↓
UI Action List
```

This should be reused throughout the Payment Plan module.

---

# 24. Consistency Across Entry Points

A Payment Plan can potentially be accessed from multiple locations.

Examples:

* Main → New → Payment Plan
* Invoice → More Actions → Create Payment Plan
* Invoice Details
* Payment Plan List
* Payment Plan Details
* Customer-related views

The user experience should remain consistent regardless of entry point.

### Example

If:

`INV-000004`

already has:

`PP-INV-000004-001`

then the user should not see:

**Create Payment Plan**

from one page while seeing:

**Payment Plan**

from another page.

The underlying state should determine the available actions consistently.

---

# 25. Error and Validation Handling

State validation must occur when the action is executed as well as when the UI is rendered.

For example:

```text
User opens invoice
      ↓
Invoice appears eligible
      ↓
Another process creates Payment Plan
      ↓
User clicks Create Payment Plan
      ↓
System re-checks eligibility
      ↓
Creation allowed OR rejected with clear message
```

This protects against stale UI state and concurrent changes.

If creation is rejected, the message should explain the reason clearly and provide a path to the existing Payment Plan where appropriate.

---

# 26. Payment Plan and Invoice Relationship

The relationship should be explicit.

```text
Customer
   │
   └── Invoice INV-000004
           │
           └── Payment Plan PP-INV-000004-001
                   │
                   ├── Installment 1
                   ├── Installment 2
                   ├── Installment 3
                   └── Payments
```

The original invoice remains the original invoice.

The Payment Plan is a related business object and should have its own identifier.

---

# 27. UI Terminology

Use consistent terminology throughout the module.

Preferred terms:

* **Payment Plan**
* **Create Payment Plan**
* **Payment Plan ID**
* **Original Invoice**
* **Installment**
* **Payment Schedule**
* **Payment Plan Status**

Avoid using different terms for the same concept on different screens.

For example, do not use:

* Payment Schedule in one location
* Payment Plane in another
* Payment Plan Setup elsewhere

unless the terms represent genuinely different objects.

---

# 28. Responsive and Alignment Requirements

All Payment Plan UI must follow the existing InvoiceShelf design system.

Check:

* Desktop
* Smaller desktop/tablet widths
* Form width
* Grid alignment
* Label alignment
* Input alignment
* Button alignment
* Section spacing
* Card/container spacing
* Navigation alignment
* Stepper alignment
* Dropdown alignment

The screenshots identify current visual problems, but implementation should fix the underlying layout rather than applying one-off pixel adjustments.

---

# 29. Accessibility / Usability

Payment Plan controls should follow the same accessibility standards as the rest of InvoiceShelf.

Requirements include:

* Clear labels
* Keyboard accessibility
* Logical tab order
* Visible focus state
* Meaningful button/action names
* State changes communicated clearly
* Validation messages associated with their fields
* Do not rely only on color to communicate Payment Plan state
* Avoid ambiguous icons without accessible labels/tooltips where appropriate

---

# 30. Data and State Integrity

The UI must not become the source of truth for Payment Plan state.

The source of truth should be the Payment Plan/invoice business data.

The UI should derive:

* Status
* Eligibility
* Available actions
* Payment Plan relationship
* Remaining amount
* Completion state

from the underlying data/business rules.

---

# 31. Implementation Requirements Summary

### Invoice

* Add Create Payment Plan to More Actions.
* Determine availability from invoice state and Payment Plan relationship.
* Do not show invalid actions.
* Show existing Payment Plan relationship when applicable.
* Prevent duplicate/invalid creation at the business/service layer.

### New Invoice

* Move Create Payment Plan toggle to the correct location.
* Correct alignment.
* Display Payment Plan configuration when enabled.
* Hide configuration when disabled.
* Maintain clear relationship between Invoice and Payment Plan.

### View/Edit Invoice

* Maintain consistent Payment Plan positioning.
* Show Payment Plan relationship.
* Show Payment Plan ID when applicable.
* Display actions based on current state.

### Main Navigation

* Add Payment Plan to Main → New.

### New Payment Plan

* Correct step alignment.
* Maintain consistent layout between steps.
* Clearly identify original invoice/customer.
* Configure installments/payment schedule.
* Generate Payment Plan identifier using the required naming convention.

### Payment Plan List/Details

* Display Payment Plan ID.
* Display original invoice.
* Display customer.
* Display amounts and payment information.
* Display status.
* Display state-appropriate actions.

### State Management

* Centralize action eligibility.
* Use state-driven action visibility.
* Revalidate state when executing operations.
* Keep behavior consistent across entry points.

---

# 32. Acceptance Criteria

## A. Payment Plan Naming

* [x] Payment Plan identifiers follow:
  **`PP-[Invoice Number]-[Sequence]`**
* [x] Example:
  **`PP-INV-000004-001`**
* [x] Payment Plan naming is not confused with screenshot filenames.
* [x] Original Invoice Number remains separately identifiable.

## B. Invoice Action List

* [x] Create Payment Plan appears in Invoice → More Actions when eligible.
* [x] It does not appear when the invoice is already associated with a Payment Plan where creation is prohibited.
* [x] It does not appear when the invoice state prevents creation.
* [x] The same eligibility rule is used across all entry points.

## C. New Invoice

* [x] Payment Plan toggle is in the agreed invoice-create action location.
* [x] Toggle is aligned with surrounding controls.
* [x] Enabling the toggle displays Payment Plan configuration.
* [x] Generated configuration is rendered after invoice items and uses the shared form layout.
* [x] Disabling the toggle removes/hides unnecessary Payment Plan configuration.
* [x] Invoice and Payment Plan remain clearly related.

## D. Main New Menu

* [x] Main → New contains Payment Plan.
* [x] Selecting Payment Plan starts the correct creation workflow.

## E. New Payment Plan Workflow

* [x] All steps use consistent alignment.
* [x] Step headings and navigation are aligned.
* [x] Form controls maintain consistent width and spacing.
* [x] Back/Next/Save/Create actions are consistent.
* [x] Original Invoice is clearly identified.
* [x] Customer is clearly identified.
* [x] Payment schedule/installments are clearly configured.
* [x] Review/final confirmation is clear.

## F. Payment Plan Actions

* [x] Actions are determined by current Payment Plan state.
* [x] Draft plans show draft-appropriate actions.
* [x] Active plans show active-appropriate actions.
* [x] Partially paid plans show payment-related actions.
* [x] Completed plans do not show active/draft actions.
* [x] Cancelled plans do not show active actions.
* [x] Expired plans do not show active actions.

## G. View Invoice

* [x] Payment Plan UI is registered as a consistent invoice-detail panel.
* [x] Existing Payment Plan relationship is visible.
* [x] Payment Plan ID is visible where applicable.
* [x] Create Payment Plan is not shown when already associated/ineligible.
* [x] Relevant Payment Plan actions are available according to state.

## H. Business Validation

* [x] Backend/service layer validates Payment Plan creation eligibility.
* [x] Invalid duplicate/unsupported Payment Plan creation is rejected.
* [x] UI and backend use consistent business rules.
* [x] State changes are reflected correctly after operations.

## I. Consistency

* [x] The same state produces the same permitted actions regardless of entry point.
* [x] Invoice Details, New/Edit Invoice, Payment Plan List, and Payment Plan Details use the centralized module rules.
* [x] Payment Plan terminology is consistent.
* [x] Layout follows the existing InvoiceShelf design system.

## Runtime Verification Still Open

* [ ] Compare all referenced screenshots against the running browser UI.
* [ ] Verify the complete flow on an initialized host database: create invoice,
  create plan, confirm, generate installment, record payment, and inspect
  relationship links.
* [ ] Verify responsive behavior at desktop, tablet, and mobile widths.

---

# 33. Developer Implementation Principle

The key rule for the entire Payment Plan module is:

> **Determine what the user is allowed to do from the current business state first, then render the UI.**

Do not build independent action logic for each page.

Recommended pattern:

```text
                ┌──────────────────────┐
                │ Invoice / Payment    │
                │ Plan                  │
                └──────────┬───────────┘
                           ↓
                ┌──────────────────────┐
                │ Current State        │
                └──────────┬───────────┘
                           ↓
                ┌──────────────────────┐
                │ Business Eligibility │
                │ / Permissions        │
                └──────────┬───────────┘
                           ↓
                ┌──────────────────────┐
                │ Allowed Actions      │
                └──────────┬───────────┘
                           ↓
                ┌──────────────────────┐
                │ UI Action List       │
                └──────────────────────┘
```

This prevents the same Payment Plan or Invoice from behaving differently depending on where the user opened it.

---

# 34. Final Definition of Done

The Payment Plan feature should be considered complete only when:

1. Payment Plan naming follows `PP-[Invoice Number]-[Sequence]`.
2. Create Payment Plan is available from Invoice More Actions when eligible.
3. Invalid Create Payment Plan actions are not presented.
4. Existing Payment Plan relationships are clearly displayed.
5. New Invoice Payment Plan toggle is correctly positioned.
6. Generated Payment Plan configuration is correctly aligned.
7. Payment Plan is available from Main → New.
8. New Payment Plan steps are consistently aligned.
9. Payment Plan navigation/structure clearly communicates Invoice → Payment Plan → Installments → Payments.
10. Payment Plan IDs are displayed consistently.
11. Payment Plan actions are state-dependent.
12. Completed, cancelled, and expired plans do not expose inappropriate active/draft operations.
13. Invoice and Payment Plan state rules are consistent across all entry points.
14. Business/service-layer validation prevents invalid Payment Plan creation.
15. New/Edit/View Invoice experiences are visually and behaviorally consistent.
16. All identified screenshot issues in `Modules\PaymentPlan\img` have been addressed.
17. No screenshot filename is treated as the Payment Plan naming convention.
18. The implementation follows the InvoiceShelf design system rather than introducing page-specific UI rules.

---

## Visual References

All screenshots referenced by this specification are located in:

`Modules\PaymentPlan\img`

The screenshots are **visual implementation references only**.

The Payment Plan business identifier follows:

**`PP-[Invoice Number]-[Sequence]`**

Example:

**`PP-INV-000004-001`**
