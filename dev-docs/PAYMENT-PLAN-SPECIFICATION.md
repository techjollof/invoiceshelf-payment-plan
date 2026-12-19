# InvoiceShelf 3.x — Payment Plans / Installment Plans

## Unified Architecture, Business Requirements & Implementation Specification

## As-Built Status

This document is the governing architecture and product baseline. It is not a
literal checklist of every current screen or host capability.

**Module implementation:** `[COMPLETE]` for the core PaymentPlan scope and
documented extensions
**Verification:** `[PENDING VERIFICATION]` for initialized-host browser,
responsive screenshot, and full host regression checks
**Last module verification:** October 6, 2026
**Current result:** 124 PaymentPlan tests passed with 592 assertions

Implemented extensions that are described in the detailed documents include:

- outstanding-balance financing and source reconciliation;
- day-based schedule frequency with an interval;
- live host payment allocations and payment history;
- generated installment invoice actions and state-based UI;
- interest and overdue penalty invoices;
- sent/draft penalty lifecycle and delivery controls;
- customer-portal PaymentPlan API visibility.

Draft parent invoices, PaymentPlan localization/tooltips, and dedicated
customer-portal navigation remain deferred. See
`PAYMENT-PLAN-OUTSTANDING-BALANCE-RECONCILIATION.md`,
`PAYMENT-PLAN-SETTINGS-AUDIT-AND-HARDENING.md`, and
`PAYMENT-PLAN-LOCALIZATION-AND-SETTINGS-TOOLTIPS.md` for the current
implementation boundaries.

### Status Matrix

| Area | Status |
| --- | --- |
| Core plan, schedule, invoice, payment, API, permission, and UI behavior | `[COMPLETE]` |
| Outstanding-balance reconciliation and financial snapshots | `[COMPLETE]` |
| Interest and overdue penalty lifecycle | `[COMPLETE]` |
| Day-based frequency and currency precision behavior | `[COMPLETE]` |
| Initialized-host browser and responsive verification | `[PENDING VERIFICATION]` |
| Full host regression and promotion/release rehearsal | `[PENDING VERIFICATION]` |
| Draft parent invoice support | `[DEFERRED]` |
| Localization and settings tooltips | `[PROPOSED]` |
| Dedicated customer-portal navigation/page integration | `[DEFERRED]` |
| Collections and restructuring workflows | `[DEFERRED]` |

---

# 1. Purpose

Implement a native **Payment Plan / Installment Plan** feature for InvoiceShelf 3.x.

The feature allows an existing commercial obligation to be converted into a structured repayment arrangement.

Example:

```text
Original Invoice                  $5,000
Initial / Down Payment            $2,000
Financed Balance                  $3,000
Term                              30 months
Frequency                         Monthly
Installment Amount                $100
```

The Payment Plan manages:

* financing arrangement
* schedule
* installment dates
* installment amounts
* interest
* invoice-generation rules
* relationship between the original invoice and installment invoices
* plan progress
* lifecycle
* locking
* cancellation

InvoiceShelf continues to manage:

* actual invoices
* receivables
* payments
* payment allocations
* invoice balances
* invoice status
* customer credit
* PDF/invoice history
* customer portal functionality

## Fundamental architectural principle

> **Payment Plan manages the commercial financing arrangement and schedule. InvoiceShelf's existing Invoice, Payment, PaymentAllocation, and balance systems remain the financial source of truth.**

---

# 2. Final Conceptual Architecture

```text
                         CUSTOMER
                            │
                            ▼
                    ORIGINAL INVOICE
                         $5,000
                            │
                            ▼
                    PAYMENT PLAN
                 ┌───────────────────┐
                 │ Total:     $5,000 │
                 │ Down:      $2,000 │
                 │ Finance:   $3,000 │
                 │ Interest:      $0 │
                 │ Term:     30 mo.  │
                 └─────────┬─────────┘
                           │
             ┌─────────────┼─────────────┐
             ▼             ▼             ▼
       Schedule #1   Schedule #2   Schedule #3
             │             │             │
             ▼             ▼             ▼
        REAL INVOICE   REAL INVOICE   REAL INVOICE
             │             │             │
             ▼             ▼             ▼
          PAYMENT       PAYMENT       PAYMENT
             │             │             │
             └─────────────┼─────────────┘
                           │
                           ▼
                    PLAN PROGRESS
                           │
                           ▼
                       COMPLETED
```

The schedule records are not a second receivables system.

---

# 3. What Is a Payment Plan?

A Payment Plan is a new business/domain object.

It represents a customer's agreement to settle a financial obligation according to a defined schedule.

It is **not**:

* an invoice
* a payment
* a payment allocation
* a duplicate accounting ledger
* a recurring invoice
* a clone of the original invoice

The core relationship is:

```text
Customer
    │
    └── PaymentPlan
            │
            └── PaymentPlanInstallment
                    │
                    └── Invoice
```

---

# 4. Origin of the Payment Plan

V1 is based on an **existing InvoiceShelf invoice**.

Therefore:

```text
Original Invoice
       │
       ▼
Payment Plan
```

The plan stores:

```text
original_invoice_id
```

This provides the relationship:

```text
Original Invoice
       │
       ▼
Payment Plan
       │
       ├── Installment #1 → Invoice
       ├── Installment #2 → Invoice
       └── Installment #30 → Invoice
```

A future version could support plans not originating from an existing invoice, but that is outside the initial scope.

---

# 5. The $5,000 Problem

The original invoice must not create an additional $5,000 receivable while installment invoices create another $3,000 receivable.

Incorrect:

```text
Original Invoice       $5,000
Installment Invoices   $3,000
------------------------------
Total receivables      $8,000
```

That would be financially incorrect.

The commercial structure is:

```text
Commercial obligation       $5,000
Initial payment             $2,000
Remaining obligation        $3,000
```

The Payment Plan therefore represents the financing arrangement around the original commercial obligation.

The exact host-side treatment of the original invoice balance must be implemented consistently with InvoiceShelf's existing receivable/payment behavior. We must not simply leave a fully outstanding $5,000 invoice while simultaneously creating $3,000 of installment receivables.

---

# 6. Original Invoice vs Installment Invoice

The original invoice represents the original commercial transaction.

The installment invoices represent scheduled collection obligations.

They are therefore **not clones** of the original invoice.

Incorrect:

```text
Original Invoice
Laptop               $5,000

Installment #1
Laptop                 $100

Installment #2
Laptop                 $100
```

This could duplicate:

* product quantities
* inventory
* revenue semantics
* taxes
* sales reporting

Instead:

```text
Installment Invoice #1

Payment Plan Installment #1
Amount: $100
```

The installment invoice is a normal InvoiceShelf invoice containing a dedicated installment receivable line rather than copied original sales lines.

---

# 7. Installment = Real InvoiceShelf Invoice

This is a hard architectural requirement.

> **Every generated installment must become a normal InvoiceShelf invoice.**

Therefore the installment invoice gets:

* normal invoice ID
* normal invoice number
* normal customer
* normal due date
* normal total
* normal invoice status
* normal paid status
* normal payment allocations
* normal PDF
* normal customer invoice history
* normal customer portal behavior

The Payment Plan must not recreate any of those mechanisms.

---

# 8. Payment System

Do **not** create:

```text
PaymentPlanPayment
InstallmentPayment
PaymentPlanTransaction
```

InvoiceShelf's existing payment architecture remains authoritative.

```text
Payment
   │
   ▼
PaymentAllocation
   │
   ▼
Installment Invoice
```

One payment can therefore be allocated across multiple installment invoices.

Example:

```text
Payment                  $300
    │
    ├── Invoice #1       $100
    ├── Invoice #2       $100
    └── Invoice #3       $100
```

The Payment Plan simply reads the resulting invoice states.

---

# 9. Partial Payments

Example:

```text
Installment Invoice     $100
Payment                   $60
```

InvoiceShelf determines:

```text
Paid                    $60
Outstanding              $40
Status             Partially Paid
```

The Payment Plan displays the same information.

Second payment:

```text
$40
```

results in:

```text
Paid                   $100
Outstanding              $0
Status                  Paid
```

The Payment Plan does not maintain a duplicate payment amount.

---

# 10. Early Payments

A customer may pay several installments at once.

Example:

```text
Installment #5      $100
Installment #6      $100
Installment #7      $100

Customer payment    $300
```

InvoiceShelf's existing payment allocation mechanism determines the allocation.

The Payment Plan reflects the result.

It does not create a separate allocation engine.

---

# 11. Overpayments and Customer Credit

InvoiceShelf 3.x supports overpayments/customer credit.

Therefore if:

```text
Outstanding invoices     $300
Customer pays            $500
```

the additional:

```text
$200
```

must follow InvoiceShelf's existing customer-credit behavior.

The Payment Plan must not maintain:

```text
payment_plan_credit
```

or another parallel credit ledger.

---

# 12. Down Payment

The down payment is separate from the installment schedule and reduces the
source invoice balance used to calculate the financed principal.

Example:

```text
Original Invoice       $5,000
Down Payment           $2,000
Financed Balance       $3,000
```

The Payment Plan stores the down-payment amount as part of the agreement. It is
not an installment and must never be inserted as the first schedule row.

The actual down-payment collection must use InvoiceShelf's existing payment
mechanism. The module must not create a second payment ledger.

Do not create:

```text
Fake Down Payment Invoice
```

unless InvoiceShelf's existing accounting workflow specifically requires such a document.

The down payment must not create an artificial second receivable.

---

# 13. Interest

V1 supports:

```text
None
Percentage
Fixed Amount
```

Interest applies only to the outstanding balance after subtracting the down
payment. Installment schedules reconcile to that financed balance plus
interest.

Example:

```text
Original Amount        $5,000
Down Payment           $2,000
------------------------------
Financed Balance       $3,000

Interest               10%
Interest Amount          $300
------------------------------
Financed Total         $3,300
```

Then:

```text
30 installments
$3,300 / 30
= $110
```

Interest must be captured/snapshotted when the plan is confirmed.

Changing future configuration must not silently alter a confirmed plan.

---

# 14. Payment Plan Data Model

## `payment_plans`

Proposed final structure:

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

### Status

V1:

```text
draft
active
completed
cancelled
```

Do not add `suspended` until there is an actual business requirement.

---

# 15. Payment Plan Installments

## `payment_plan_installments`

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

This table is fundamentally a:

> **schedule + relationship record**

rather than a financial ledger.

---

# 16. Fields We Must NOT Store as Authoritative Values

Do not add:

```text
paid_amount
outstanding_amount
payment_status
```

as authoritative installment fields.

Those are derived from:

```text
Invoice
   │
   ▼
PaymentAllocation
   │
   ▼
Invoice balance/status
```

This prevents inconsistencies such as:

```text
Invoice Outstanding = $100
Installment Outstanding = $80
```

---

# 17. Company Scoping

Both tables must contain:

```text
company_id
```

All queries must be company scoped.

Company A must never access Company B's plan.

The implementation must follow InvoiceShelf's existing 3.x company architecture and authorization conventions.

---

# 18. Database Migration Rules

Follow InvoiceShelf 3.x migration conventions.

Use:

```php
$table->unsignedInteger('company_id');
```

where appropriate.

Do not introduce incompatible BIGINT foreign-key assumptions.

Follow the repository's existing approach regarding database-level foreign keys and application-level relationship management.

Migrations must remain compatible with:

* MySQL
* MariaDB
* PostgreSQL
* SQLite

SQLite is particularly important because it is used in the test environment.

Avoid vendor-specific SQL.

---

# 19. Invoice Relationship

The schedule record contains:

```text
invoice_id
```

Initially:

```text
Installment #1
invoice_id = NULL
```

After invoice generation:

```text
Installment #1
invoice_id = 145
```

The relationship is:

```text
PaymentPlan
      │
      ▼
PaymentPlanInstallment
      │
      ▼
Invoice
```

---

# 20. Invoice Relationship Field

The Payment Plan tables remain the authoritative relationship:

```text
payment_plan.original_invoice_id
```

and:

```text
payment_plan_installments.invoice_id
```

instead.

---

# 21. Two-Way Navigation

The architecture should allow:

```text
Original Invoice
      │
      ▼
Payment Plan
      │
      ▼
Installment Invoices
```

and:

```text
Installment Invoice
      │
      ▼
Payment Plan
      │
      ▼
Original Invoice
```

This should be implemented through the module/host boundary without changing the meaning of existing invoice relationships.

---

# 22. Schedule Types

V1 supports:

```text
Automatic
Manual
```

### Automatic

The system calculates:

* installment count
* due dates
* installment amounts
* rounding

### Manual

The user specifies:

* due date
* amount

The system validates the total.

---

# 23. Automatic Schedule

Example:

```text
Financed Total:     $3,000
Installments:       30
Frequency:          Monthly
```

Calculation:

```text
$3,000 / 30 = $100
```

Schedule:

```text
#1     $100
#2     $100
#3     $100
...
#30    $100
```

---

# 24. Rounding

All monetary calculations should use InvoiceShelf's integer minor-unit conventions.

Example:

```text
$1,000 / 3
```

produces:

```text
$333.33
$333.33
$333.34
```

The final installment absorbs the rounding difference.

The resulting sum must equal the financed total exactly.

---

# 25. Manual Schedule

Example:

```text
#1   2026-10-01   $500
#2   2026-11-15   $250
#3   2026-12-20   $750
#4   2027-01-20   $1,500
```

Required:

```text
Financed Total:       $3,000
Schedule Total:       $3,000
Difference:              $0
```

Only then can the schedule be confirmed.

If:

```text
Schedule Total = $2,950
```

confirmation is rejected.

If:

```text
Schedule Total = $3,050
```

confirmation is rejected.

Manual schedules must never be silently adjusted.

---

# 26. Schedule and Invoice Generation Are Separate

A Payment Plan may contain:

```text
30 scheduled installments
```

while only:

```text
3 invoices
```

have been generated.

Example:

```text
Installment #1 → INV-0002
Installment #2 → INV-0003
Installment #3 → INV-0004

#4–#30 → Scheduled
```

This allows future support for:

* manual generation
* automatic generation
* generating all invoices
* generating selected invoices

without changing the data model.

---

# 27. Invoice Generation

Invoice generation must use the host application's existing invoice creation service.

Conceptually:

```text
PaymentPlanInstallment
          │
          ▼
Host Invoice Creator
          │
          ▼
InvoiceService
          │
          ▼
Normal InvoiceShelf Invoice
          │
          ▼
invoice_id
```

The module must not directly manipulate internal InvoiceShelf Eloquent models.

### Invoice generation mode

The user may choose how generated installment invoices relate to the selected
original invoice:

```text
Child invoice of parent  (default)
Independent invoice
```

The child mode uses the Payment Plan relationship:

```text
payment_plans.original_invoice_id
payment_plan_installments.invoice_id
```

For generated installments, the selected invoice-generation mode controls the
host invoice relationship:

* `child` (default): set `invoices.related_invoice_id` to the original
  invoice ID.
* `independent`: leave `invoices.related_invoice_id` null.

This field is not used to identify the Payment Plan itself. The Payment Plan
reference and installment reference remain the module's business identifiers.
Existing credit-note behavior remains protected by InvoiceShelf's document
type rules.

Independent mode creates the same normal InvoiceShelf invoice and installment
link without treating the original invoice as a parent.

---

# 28. Installment Invoice Content

The installment invoice should contain a dedicated installment line.

Example:

```text
Payment Plan Installment #1
Payment Plan: PP-00001
Parent Invoice: INV-0001

Amount: $110
```

Do not copy the original invoice's product/service lines.

Do not recreate the original inventory transaction.

Do not duplicate original sales quantities.

Tax treatment must be explicitly defined so the original transaction is not accidentally taxed twice.

The generated InvoiceShelf invoice keeps its normal invoice number. The
Payment Plan relationship is displayed separately through the Payment Plan
reference and installment reference:

```text
Invoice number:       INV-0002
Payment Plan:         PP-INV-0001-001
Installment reference: PP-INV-0001-001-I01
Relationship:         Child invoice of parent
```

Independent mode uses the same normal invoice-number sequence and the same
Payment Plan/installment links, but is displayed as `Independent invoice` and
does not present the source invoice as its parent.

---

# 29. Invoice Generation Idempotency

This is mandatory.

If:

```text
Installment #5
invoice_id = 125
```

then:

```text
Generate Invoice
```

must return the existing invoice.

It must not create:

```text
Invoice #126
```

for the same installment.

Therefore:

```text
One installment
       ↓
Maximum one generated invoice
```

---

# 30. Invoice Generation Modes

The architecture should support:

### Manual

User explicitly generates an installment invoice.

### Automatic

A scheduler generates eligible invoices.

The exact automatic timing remains configurable by the finalized business rules.

For example:

```text
Due date:      October 1
Generate:      September 24
```

or:

```text
Due date:      October 1
Generate:      October 1
```

The generation policy should not be hardcoded into the database until the final business decision is made.

---

# 31. Recurring Invoices

InvoiceShelf's existing recurring invoice functionality should be studied and reused where appropriate.

However:

> **Payment Plan is not a disguised recurring invoice.**

Recurring invoice:

```text
Create an invoice repeatedly according to a recurring rule.
```

Payment Plan:

```text
Finite financial obligation
        ↓
Known financed amount
        ↓
Known number of installments
        ↓
Known schedule
        ↓
Completion
```

We may reuse:

* scheduler infrastructure
* date calculation patterns
* queue patterns
* invoice-generation patterns

But the Payment Plan domain logic remains separate.

---

# 32. Scheduler

If automatic generation is enabled:

```text
Laravel Scheduler
       │
       ▼
Payment Plan Invoice Generator
       │
       ▼
Eligible Installments
       │
       ▼
Check invoice_id
       │
       ├── Exists → Skip
       │
       └── NULL → Generate Invoice
```

The scheduler must be idempotent.

Running it twice must not create duplicate invoices.

The existing recurring-invoice scheduler should be inspected before implementation rather than copied blindly.

---

# 33. Payment Plan Lifecycle

```text
Draft
  │
  ▼
Active
  │
  ├───────────────┐
  ▼               ▼
Completed       Cancelled
```

### Draft

Fully editable.

### Active

Financial schedule is operational.

### Completed

All financial obligations are settled.

### Cancelled

The plan has been terminated without deleting financial history.

---

# 34. Installment State

Do not create a large independent installment status machine.

Conceptually:

```text
Scheduled
    │
    ▼
Invoice Generated
    │
    ├── Unpaid
    ├── Partially Paid
    ├── Paid
    └── Overdue
```

The actual financial state is derived from the linked invoice.

The schedule record only needs enough information to determine whether an invoice exists.

---

# 35. Plan Progress

The UI should distinguish:

### Financial progress

Example:

```text
Financed Total:   $3,300
Paid:             $1,100
Outstanding:      $2,200
```

### Schedule progress

Example:

```text
10 / 30 installments paid
```

These are not necessarily equivalent because partial payments are possible.

---

# 36. Completion

A Payment Plan becomes completed when its actual linked financial obligations are settled.

Conceptually:

```text
Installment #1 → Paid
Installment #2 → Paid
...
Installment #30 → Paid
```

Then:

```text
Payment Plan → Completed
```

Completion should be derived from actual invoice state rather than maintained through a manually updated counter.

---

# 37. Locking

### Draft

Editable:

* customer
* down payment
* interest
* schedule
* installment count
* frequency
* dates

### Confirmed, no payments

Limited structural editing may be possible depending on invoice-generation state.

### Any installment payment exists

The financial structure becomes locked.

Do not silently modify:

* down payment
* interest
* financed total
* installment amount
* installment dates
* historical installment count
* generated invoice relationships

Historical invoices and payments must never be rewritten to make a new plan fit.

---

# 38. Cancellation

Cancellation is allowed only when the plan has no recorded installment payment.

Before cancellation, the implementation must also verify the relevant original/down-payment payment state.

If there are no payments:

```text
Active
  ↓
Cancelled
```

If an installment has been paid:

```text
Active
  ↓
Financially locked
```

Existing invoices and payments must never be silently deleted.

---

# 39. Generated but Unpaid Invoices

If a plan is cancelled and some installment invoices already exist but remain unpaid, the system must use explicit invoice cancellation/void handling appropriate to InvoiceShelf.

Do not simply delete them.

Historical financial documents must remain traceable.

---

# 40. Backward Compatibility

This is a hard requirement.

A normal invoice with no Payment Plan relationship must continue working exactly as before.

Conceptually:

```text
Normal Invoice
      │
      └── payment_plan = NULL
```

No changes to:

* normal invoice creation
* normal payments
* normal payment allocations
* recurring invoices
* customer portal
* PDFs
* existing APIs
* existing reports

unless the new functionality explicitly extends them.

---

# 41. Original Invoice Roll-Up

The original invoice should expose a Payment Plan summary.

Example:

```text
PAYMENT PLAN

Reference: PP-00001

Original Amount       $5,000
Down Payment          $2,000
Financed Balance      $3,000
Interest                $300
Financed Total        $3,300

Paid to Date          $1,100
Outstanding            $2,200

Progress:
10 / 30 installments
```

Then:

```text
INSTALLMENTS

#    Invoice       Due Date       Amount       Status

1    INV-0002      Oct 01         $110         Paid
2    INV-0003      Nov 01         $110         Paid
3    INV-0004      Dec 01         $110         Partial
4    INV-0005      Jan 01         $110         Unpaid
...
```

Invoice numbers link to the normal InvoiceShelf invoice pages.

---

# 42. Payment Plan UI

V1 should provide:

```text
Payment Plans
    │
    ├── List
    ├── Create
    └── Detail
```

Potential editing UI can be added according to the locking rules.

---

# 43. Payment Plan List

Example:

```text
Payment Plans

Reference     Customer     Total     Outstanding     Progress    Status

PP-0001       ABC Ltd      $5,000    $2,300          10/30       Active
PP-0002       XYZ Ltd      $2,400      $800           16/24       Active
```

Filters:

* customer
* status
* overdue
* due date
* currency
* created date

---

# 44. Create Payment Plan Workflow

The workflow begins from an existing invoice.

The current UI renders five user-facing steps: source invoice, financing,
interest, schedule, and review/confirmation. The relationship choice is part
of the schedule/review flow. The seven-step sequence below remains the
conceptual domain breakdown and should not be read as a requirement for seven
separate screens.

### Step 1 — Original Invoice

User selects:

```text
Create Payment Plan
```

### Step 2 — Financing

```text
Original Invoice       $5,000
Down Payment           $2,000
Financed Balance       $3,000
```

### Step 3 — Interest

```text
Interest:

○ None
○ Percentage
○ Fixed Amount
```

### Step 4 — Schedule

```text
Schedule Type:

○ Automatic
○ Manual
```

Automatic:

```text
Installments: 30
Frequency: Monthly
First Due Date: 01/10/2026
```

Manual:

```text
#    Due Date        Amount
1    01/10/2026      $110
2    01/11/2026      $110
3    01/12/2026      $110
...
```

The manual schedule also requires a selectable frequency. Each due date is
populated from the selected first due date by default and remains editable.
Manual amounts are entered in major currency units in the UI and must reconcile
exactly to the financed total; a schedule that exceeds the financed total is
invalid.

### Step 5 — Invoice relationship

```text
○ Child invoice of parent
○ Independent invoice
```

Child invoice mode is selected by default.

### Step 6 — Preview

Display:

```text
Financed Total       $3,300
Schedule Total       $3,300
Difference               $0
```

### Step 7 — Confirm

User explicitly confirms:

```text
Create / Confirm Payment Plan
```

---

# 45. Payment Plan Detail Page

The detail page should display:

```text
Payment Plan
PP-00001

Customer: ABC Ltd

Original Invoice: INV-0001

Original Amount:       $5,000
Down Payment:          $2,000
Financed Amount:       $3,000
Interest:                $300
Financed Total:        $3,300

Paid:                  $1,100
Outstanding:           $2,200

Status: Active

Progress
██████████░░░░░░░░
```

Then the installment schedule.

---

# 46. Frontend Architecture

Use InvoiceShelf's existing:

* Vue 3
* TypeScript
* Pinia
* Vue Router
* Tailwind v4
* semantic design tokens

Do not introduce a separate frontend architecture.

The exact directory structure should follow the nearest existing InvoiceShelf 3.x feature rather than being invented in advance.

---

# 47. API

Follow the existing `/api/v1/` architecture.

Likely endpoints:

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

Exact controllers, routes, middleware, resources, and naming must follow the repository's current conventions.

---

# 48. Permissions

Use Payment Plan-specific permissions.

Proposed abilities:

```text
payment-plan:view
payment-plan:create
payment-plan:update
payment-plan:cancel
payment-plan:generate-invoice
```

The final names should follow the actual module/authorization conventions.

Invoice permissions should not automatically be assumed to grant Payment Plan management rights.

---

# 49. Multi-Company Authorization

Every operation must validate:

```text
Authenticated User
       │
       ▼
Active Company
       │
       ▼
Payment Plan.company_id
```

A user must never be able to:

* view another company's plan
* generate another company's invoice
* attach another company's invoice
* attach another company's customer

---

# 50. Module Boundary

The Payment Plan feature is intended as an InvoiceShelf module.

The module must not directly depend on InvoiceShelf internal Eloquent models.

Architecture:

```text
Payment Plan Module
        │
        ▼
Host Contract
        │
        ▼
Host Infrastructure
        │
        ▼
InvoiceShelf Domain
```

The host bridge may internally use:

```text
Invoice
InvoiceService
DocumentItemService
PaymentAllocation
```

The module itself should not.

---

# 51. Host Contract

A generic host invoice-creation contract is required for creating an
installment invoice. Because SDK 3.4 does not provide customer, invoice, and
invoice-creation contracts, PaymentPlan temporarily owns generic fallback
interfaces for those capabilities.

Conceptually:

```php
interface InvoiceCreator
{
    public function create(array $data): array;
}
```

The module passes only the information required to create the installment invoice.

Customer and invoice reads use the corresponding generic host contracts:

```text
Modules\PaymentPlan\Contracts\Host\CustomerReader
Modules\PaymentPlan\Contracts\Host\InvoiceReader
Modules\PaymentPlan\Contracts\Host\InvoiceCreator
```

The host implementation handles the InvoiceShelf-specific details.

---

# 52. Host Invoice Creation

The host implementation must use InvoiceShelf's existing invoice creation pipeline.

It must not:

* directly clone an invoice
* manually bypass `InvoiceService`
* directly manipulate invoice balances
* create fake payments
* create fake allocations
* duplicate accounting logic

The exact payload must follow the actual InvoiceService and Invoice model conventions.

---

# 53. Service Architecture

Business logic belongs in Services.

Proposed structure:

```text
PaymentPlanService
PaymentPlanScheduleService
PaymentPlanInterestService
PaymentPlanInvoiceService
PaymentPlanBalanceService
```

### PaymentPlanService

Responsible for:

```text
create
update
confirm
cancel
```

### PaymentPlanScheduleService

Responsible for:

```text
automatic schedule
manual schedule
date calculation
rounding
reconciliation
```

### PaymentPlanInterestService

Responsible for:

```text
percentage interest
fixed interest
```

### PaymentPlanInvoiceService

Responsible for:

```text
invoice generation
idempotency
invoice linking
```

### PaymentPlanBalanceService

Responsible for:

```text
reading invoice balances
calculating paid amount
calculating outstanding amount
calculating progress
determining completion
```

---

# 54. Controllers

Controllers must remain thin.

Conceptually:

```text
HTTP Request
     │
     ▼
Request Validation
     │
     ▼
PaymentPlanService
     │
     ▼
Resource
     │
     ▼
JSON Response
```

No large financial calculations should live inside controllers.

---

# 55. Models

The models should primarily contain:

* relationships
* scopes
* casts
* accessors/mutators where necessary
* constants

Business workflows belong in services/actions.

---

# 56. Repository Conventions

The implementation must follow the actual InvoiceShelf 3.x repository conventions for:

* namespaces
* service placement
* request validation
* API resources
* routes
* migrations
* model naming
* tests
* frontend organization
* permissions
* modules
* company scoping

Do not invent a parallel architecture merely because it is convenient.

---

# 57. Tests

Testing is part of the implementation, not a final cleanup step.

## Unit Tests

Test:

```text
Interest calculation
Schedule calculation
Rounding
Manual schedule reconciliation
Date generation
```

Example:

```text
$5,000
- $2,000
= $3,000
```

Then:

```text
$3,000 × 10%
= $300
```

Then:

```text
$3,300 / 30
= $110
```

---

# 58. Invoice Generation Tests

Verify:

```text
One installment
        ↓
One invoice
```

and:

```text
Generate
Generate again
        ↓
Still one invoice
```

Also verify:

* correct customer
* correct company
* correct currency
* correct amount
* correct due date
* correct invoice number
* correct relationship

---

# 59. Payment Tests

Test:

```text
Full payment
Partial payment
Multiple payments
Payment allocation across invoices
Overpayment
Customer credit
```

The Payment Plan must reflect InvoiceShelf's existing results.

---

# 60. Locking Tests

Verify:

```text
Draft
   ↓
Editable
```

and:

```text
Payment recorded
   ↓
Financial configuration locked
```

Historical invoices and payments must remain unchanged.

---

# 61. Cancellation Tests

Verify:

```text
No payments
    ↓
Cancellation allowed
```

and:

```text
Payment exists
    ↓
Cancellation blocked
```

Do not delete historical invoices/payments.

---

# 62. Multi-Company Tests

Create:

```text
Company A
    Payment Plan A

Company B
    Payment Plan B
```

Verify Company A cannot:

```text
GET Plan B
UPDATE Plan B
GENERATE Invoice for Plan B
```

---

# 63. Backward Compatibility Tests

Create a normal InvoiceShelf invoice without a Payment Plan.

Verify:

```text
payment_plan = null
```

and existing:

* invoice creation
* payment
* allocation
* PDF
* customer behavior

continue working.

---

# 64. Database Compatibility

Migrations and queries must remain compatible with:

```text
MySQL
MariaDB
PostgreSQL
SQLite
```

Avoid:

* vendor-specific SQL
* unsupported SQLite features
* assumptions about BIGINT IDs
* database-level behavior inconsistent with InvoiceShelf conventions

---

# 65. Audit / History

Before creating a new audit system, inspect InvoiceShelf's existing event/activity mechanisms.

Relevant events include:

```text
Payment Plan Created
Payment Plan Confirmed
Installment Created
Installment Invoice Generated
Payment Received
Payment Plan Cancelled
Payment Plan Completed
```

Reuse existing infrastructure where possible.

---

# 66. Notifications

Notification delivery is implemented as company-scoped module policy for
upcoming installments and generated installment invoices. Delivery uses the
host notification/mail infrastructure and records module delivery state to
prevent duplicates.

Current supported events:

```text
Upcoming installment
Invoice generated
```

Penalty invoice delivery is controlled separately by the live penalty delivery
settings. A dedicated module-owned retry worker remains deferred.

---

# 67. Customer Portal

PaymentPlan customer-portal API visibility is implemented. It can expose plan
balances, installments, generated invoice metadata, payment state, and
financial breakdowns according to company settings.

Because installment invoices are real InvoiceShelf invoices, existing customer
portal invoice functionality can be reused.

A dedicated Payment Plan portal navigation/page contribution is deferred until
the host SDK exposes the required customer-portal extension hook.

---

# 68. Late Fees

Overdue penalties are implemented as separate linked InvoiceShelf invoices.
Penalty terms are snapshotted on the plan, assessment is idempotent, and
penalty invoice status may be `sent` or `draft` according to live company
policy.

Supported penalty controls:

```text
Percentage or fixed amount
Per-installment or remaining-balance scope
Principal-only or outstanding-total basis
Grace period
Per-charge maximum
```

Pending draft penalty invoices are excluded from plan and portal amount due
until released by the host.

---

# 69. Collections

Excluded from V1.

The Payment Plan should not become a collections-management system.

---

# 70. Contract Amendments / Restructuring

Excluded from V1.

Once financial activity exists, the plan is locked.

Future restructuring can be introduced as a separate controlled workflow.

---

# 71. V1 Scope

## Included

```text
✓ PaymentPlan
✓ PaymentPlanInstallment schedule records
✓ Existing Invoice relationship
✓ Customer relationship
✓ Company scoping
✓ Down payment
✓ Percentage interest
✓ Fixed interest
✓ Automatic schedule
✓ Manual schedule
✓ Weekly, biweekly, monthly, quarterly, and day-based frequency
✓ Rounding
✓ Exact reconciliation
✓ Real InvoiceShelf installment invoices
✓ Invoice relationship
✓ Existing payment system
✓ Existing payment allocation
✓ Partial payments
✓ Overpayments/customer credit
✓ Plan roll-up
✓ Plan progress
✓ Locking
✓ Cancellation
✓ Completion
✓ Interest and overdue penalty invoices
✓ Sent/draft penalty lifecycle and delivery controls
✓ Customer-portal PaymentPlan API visibility
✓ API
✓ Permissions
✓ Frontend
✓ Automated tests
```

---

# 72. V1 Exclusions

```text
✗ Collections
✗ Legal contracts
✗ SMS
✗ Dedicated customer portal navigation/page integration
✗ PaymentPlan localization and settings tooltips
✗ Draft parent invoice Payment Plans
✗ Complex restructuring
✗ Contract amendments
✗ Multiple currencies inside one plan
✗ Multiple plans merged together
✗ Advanced collection workflows
```

---

# 73. Implementation Phases

## Phase 1 — Repository Architecture Confirmation

Inspect the exact current checkout for:

```text
Invoice
Invoice migration
Payment
PaymentAllocation
InvoiceService
RecurringInvoice
Customer
Permissions
Scheduler
API
Frontend
Tests
Module architecture
```

Deliverable:

> Exact repository-specific implementation map.

---

## Phase 2 — Final Domain Design

Finalize:

```text
PaymentPlan
PaymentPlanInstallment
Original Invoice relationship
Invoice generation rules
Down payment treatment
Interest rules
Schedule rules
Locking rules
Cancellation rules
```

Deliverable:

> Locked technical design.

---

## Phase 3 — Tests

Write initial tests for:

```text
Schedule
Interest
Rounding
Reconciliation
Lifecycle
```

---

## Phase 4 — Database

Create:

```text
payment_plans
payment_plan_installments
```

---

## Phase 5 — Models

Implement:

```text
PaymentPlan
PaymentPlanInstallment
```

with proper relationships and company scoping.

---

## Phase 6 — Schedule Engine

Implement:

```text
Automatic schedules
Manual schedules
Rounding
Date calculation
Validation
Interest
```

---

## Phase 7 — Plan Lifecycle

Implement:

```text
Create
Confirm
Cancel
Complete
Lock
```

---

## Phase 8 — Host Invoice Bridge

Implement:

```text
Modules\PaymentPlan\Contracts\Host\InvoiceCreator
```

and the generic host infrastructure implementation.

---

## Phase 9 — Real Invoice Generation

Implement:

```text
Installment
    ↓
Host Contract
    ↓
InvoiceService
    ↓
Normal Invoice
    ↓
invoice_id
```

with duplicate protection.

---

## Phase 10 — Payment Integration

Read existing:

```text
Invoice
PaymentAllocation
```

and derive:

```text
Paid
Outstanding
Status
Progress
Completion
```

---

## Phase 11 — API

Implement repository-consistent:

```text
List
Create
Show
Update
Confirm
Cancel
Installments
Generate Invoice
```

---

## Phase 12 — Permissions

Register and enforce Payment Plan abilities.

---

## Phase 13 — Frontend

Implement:

```text
Payment Plan List
Create Payment Plan
Schedule Preview
Payment Plan Detail
Installment Schedule
Invoice Links
```

---

## Phase 14 — Automatic Generation

Only after the manual generation workflow is stable.

Implement scheduler integration with idempotent invoice generation.

---

## Phase 15 — Full Testing

Run:

```text
PHP tests
Feature tests
Unit tests
Frontend build
Pint
```

and verify database compatibility.

---

## Phase 16 — UAT

Test the real scenario:

```text
Original Invoice     $5,000
Down Payment         $2,000
Financed Balance     $3,000
Interest                $0
Installments              30
Monthly Amount          $100
```

Then test:

```text
Partial payment
Full payment
Early payment
Multiple invoice allocation
Overpayment
Cancellation
Completion
```

---

# 74. Final Repository Structure

Runtime PHP classes must live in `app/`, matching the host's
`ModuleRuntimeAutoloader`. InvoiceShelf no longer merges module Composer files
into its autoloader. Module tests use `tests/bootstrap.php` to register the
runtime loader before discovery and add test/factory namespace mappings.

The module conceptually becomes:

```text
PaymentPlan/
│
├── module.json
├── composer.json
├── README.md
│
├── config/
│   └── payment-plan.php
│
├── database/
│   └── migrations/
│       ├── xxxx_create_payment_plans_table.php
│       └── xxxx_create_payment_plan_installments_table.php
│
├── app/
│   ├── PaymentPlanServiceProvider.php
│   │
│   ├── Contracts/
│   │   └── PaymentPlanRepository.php
│   │
│   ├── Models/
│   │   ├── PaymentPlan.php
│   │   └── PaymentPlanInstallment.php
│   │
│   ├── Services/
│   │   ├── PaymentPlanService.php
│   │   ├── PaymentPlanScheduleService.php
│   │   ├── PaymentPlanInterestService.php
│   │   ├── PaymentPlanInvoiceService.php
│   │   └── PaymentPlanBalanceService.php
│   │
│   ├── Actions/
│   │   ├── CreatePaymentPlan.php
│   │   ├── ConfirmPaymentPlan.php
│   │   ├── CancelPaymentPlan.php
│   │   ├── GenerateInstallmentInvoice.php
│   │   └── GenerateInstallmentInvoices.php
│   │
│   ├── DTOs/
│   │   ├── PaymentPlanData.php
│   │   ├── InstallmentData.php
│   │   └── PaymentPlanSummary.php
│   │
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── PaymentPlanController.php
│   │   │   └── PaymentPlanInstallmentController.php
│   │   │
│   │   ├── Requests/
│   │   │   ├── StorePaymentPlanRequest.php
│   │   │   ├── UpdatePaymentPlanRequest.php
│   │   │   └── GenerateInstallmentInvoiceRequest.php
│   │   │
│   │   └── Resources/
│   │       ├── PaymentPlanResource.php
│   │       └── PaymentPlanInstallmentResource.php
│   │
│   ├── Policies/
│   │   └── PaymentPlanPolicy.php
│   │
│   └── routes/
│       └── api.php
│
├── resources/
│   └── scripts/
│       ├── pages/
│       │   └── PaymentPlans.vue
│       │
│       ├── components/
│       │   ├── PaymentPlanForm.vue
│       │   ├── PaymentPlanSummary.vue
│       │   ├── PaymentPlanSchedule.vue
│       │   ├── InstallmentRow.vue
│       │   └── InterestCalculator.vue
│       │
│       ├── types/
│       │   └── payment-plan.ts
│       │
│       └── services/
│           └── payment-plan-service.ts
│
└── tests/
    ├── Feature/
    │   ├── CreatePaymentPlanTest.php
    │   ├── ConfirmPaymentPlanTest.php
    │   ├── GenerateInstallmentInvoiceTest.php
    │   ├── PaymentPlanPaymentTest.php
    │   └── PaymentPlanCancellationTest.php
    │
    └── Unit/
        ├── PaymentPlanInterestTest.php
        └── PaymentPlanScheduleTest.php
```

The exact frontend/module locations may be adjusted after comparing with the nearest existing 3.x feature.

---

# 75. Host Application Structure

```text
app/
└── Platform/
    └── Modules/
        ├── Contracts/
        │   └── Host/
│       ├── CustomerReader.php
│       ├── InvoiceReader.php
│       └── InvoiceCreator.php
        │
        ├── Infrastructure/
│   ├── EloquentCustomerReader.php
│   ├── EloquentInvoiceReader.php
│   └── EloquentInvoiceCreator.php
        │
        └── ModuleServiceProvider.php
```

The second contract should only be added if the module actually needs a host-side reader that cannot be fulfilled through the existing SDK contracts.

---

# 76. Important Existing InvoiceShelf Finding

InvoiceShelf's existing Invoice model already provides the financial relationships required for this design.

The important chain is:

```text
Payment
   │
   ▼
PaymentAllocation
   │
   ▼
Invoice
```

Therefore Payment Plan does not need to reproduce that architecture.

The existing Invoice model also distinguishes:

```text
Invoice Status
```

from:

```text
Paid Status
```

The Payment Plan should preserve that distinction rather than creating a third independent status system.

---

# 77. Important Existing InvoiceService Finding

The existing InvoiceService already provides normal invoice creation.

Therefore we should not create an alternative invoice-creation engine inside the module.

The host bridge should call the existing service.

The implementation must construct a valid installment invoice using InvoiceShelf's actual invoice creation pipeline.

The exact payload should be finalized against the current local checkout before the host implementation is written.

---

# 78. Important Existing Module Architecture Finding

The official module SDK intentionally prevents modules from directly depending on InvoiceShelf's internal Eloquent models.

Therefore:

```text
Module
  ✗ Invoice::query()
  ✗ Payment::query()
  ✗ Customer::query()

Module
  ✓ Host Contract
       ↓
    Host Infrastructure
       ↓
    InvoiceShelf Domain
```

This keeps the module compatible with the intended InvoiceShelf 3.x extension architecture.

---

# 79. Important Existing Payment Architecture Finding

InvoiceShelf 3.x already supports:

```text
One payment
      ↓
Multiple invoice allocations
```

and:

```text
Overpayment
      ↓
Customer credit
```

This is precisely why the Payment Plan must remain a scheduling/relationship layer.

There should be **one payment system**, not:

```text
InvoiceShelf Payments
+
Payment Plan Payments
```

---

# 80. Final Business Example

Consider:

```text
Original Invoice:       INV-0001
Original Amount:        $5,000

Down Payment:            $2,000

Financed Balance:        $3,000

Interest:                     0%

Installments:                  30
Frequency:                Monthly
```

Schedule:

```text
#1    $100
#2    $100
#3    $100
...
#30   $100
```

Generated invoices:

```text
#1 → INV-0002 → $100
#2 → INV-0003 → $100
#3 → INV-0004 → $100
...
#30 → INV-0031 → $100
```

Payment:

```text
$300
```

could be allocated:

```text
INV-0002 → $100
INV-0003 → $100
INV-0004 → $100
```

Payment Plan displays:

```text
Original Amount       $5,000
Down Payment          $2,000
Financed Total        $3,000

Paid                  $300
Outstanding           $2,700

Installments Paid       3/30
```

The Payment Plan itself has created **no separate payment transaction**.

---

# 81. Final Architecture

The final model is:

```text
                    CUSTOMER
                       │
                       ▼
                ORIGINAL INVOICE
                       │
                       │
                       ▼
                 PAYMENT PLAN
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
     SCHEDULE #1  SCHEDULE #2  SCHEDULE #3
          │            │            │
          ▼            ▼            ▼
       INVOICE       INVOICE       INVOICE
          │            │            │
          ▼            ▼            ▼
       PAYMENT       PAYMENT       PAYMENT
          │            │            │
          └────────────┼────────────┘
                       │
                       ▼
                PAYMENT PLAN
                   ROLL-UP
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
         Outstanding          Progress
             │                   │
             └─────────┬─────────┘
                       ▼
                   COMPLETED
```

### The three layers are deliberately separated

```text
PAYMENT PLAN
────────────────────────
Agreement
Schedule
Interest
Financing
Lifecycle
Relationships
Roll-up
```

```text
INVOICE
────────────────────────
Receivable
Due amount
Invoice status
Paid status
PDF
Customer invoice
```

```text
PAYMENT
────────────────────────
Payment
Allocation
Customer credit
Actual settlement
```

That separation is the central architectural rule for the entire feature.

---

# 82. Implementation Rule

We should **not start coding migrations, Vue pages, or invoice-generation code until the repository-specific implementation points are confirmed**.

The next implementation activity is therefore:

```text
Repository
    │
    ├── Invoice model
    ├── Invoice migration
    ├── Payment model
    ├── PaymentAllocation
    ├── InvoiceService
    ├── Recurring Invoice
    ├── Scheduler
    ├── API conventions
    ├── Permission conventions
    ├── Frontend conventions
    └── Tests
             │
             ▼
      Exact File-by-File Plan
             │
             ▼
       Tests + Schema
             │
             ▼
        Domain Services
             │
             ▼
       Real Invoice Creation
             │
             ▼
             API
             │
             ▼
          Frontend
             │
             ▼
          Scheduler
             │
             ▼
          Full UAT
```

---

# 83. Governing Rule

> **A Payment Plan is not another accounting system.**
>
> **A Payment Plan is the financing/scheduling layer that connects an original commercial obligation to a finite series of real InvoiceShelf invoices.**
>
> **Each installment invoice is a normal InvoiceShelf invoice.**
>
> **Each payment remains a normal InvoiceShelf payment.**
>
> **Each allocation remains a normal InvoiceShelf PaymentAllocation.**
>
> **The Payment Plan only owns the relationship, schedule, financing rules, lifecycle, and roll-up.**

This is the architecture that should govern the implementation from database design through API, frontend, invoice generation, payment handling, and testing.
