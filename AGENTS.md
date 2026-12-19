# AGENTS.md

# InvoiceShelf 3.x — Payment Plan Development Instructions

## 1. Purpose

This repository contains the InvoiceShelf 3.x Payment Plan / Installment Plan feature.

The feature adds a **Payment Plan scheduling and financing layer** while preserving InvoiceShelf's existing:

* Invoice system
* Payment system
* Payment Allocation system
* Invoice balance system
* Customer credit system
* Invoice status system
* PDF/document system
* Multi-company architecture
* Authorization architecture

The implementation must not create a second financial ledger.

---

# 2. Authoritative Development Documents

Two documents control development:

### 1. Payment Plan Development Specification

```text
PAYMENT-PLAN-SPECIFICATION.md
```

This defines:

* architecture
* business rules
* database design
* financing
* interest
* schedules
* invoice generation
* payment behavior
* lifecycle
* API
* permissions
* frontend
* scheduler
* testing requirements

### 2. Payment Plan Implementation Tracker

```text
PAYMENT-PLAN-IMPLEMENTATION-TRACKER.md
```

This defines:

* implementation features
* work items
* status
* dependencies
* tests
* blockers
* completion state

### Rule

**The specification defines what the system must do.**

**The tracker defines what has been done.**

Do not replace either document with assumptions in code.

---

# 3. Git Rules

## Branch

All Payment Plan work must be performed on:

```text
feature/installment-payment-plan
```

Base:

```text
3.x
```

Never work directly on:

```text
3.x
```

Never modify or rewrite the existing PR branch:

```text
fix/custom-fields-transaction-forms
```

### Before changing code

Always verify:

```powershell
git branch --show-current
git status --short
```

### Required branch

```text
feature/installment-payment-plan
```

If the branch is incorrect, stop before modifying files.

---

# 4. Preserve Existing Work

Do not delete, reset, overwrite, or revert existing user changes unless explicitly instructed.

Pay particular attention to:

```text
docker/development/docker-compose.mysql.gotenberg.yml
paymentplan/
setup-invoiceshelf-dev.ps1
```

Existing unrelated work must remain intact.

Do not use destructive commands such as:

```text
git reset --hard
git clean -fd
git checkout .
```

unless explicitly authorized.

---

# 5. Core Architecture Rule

The Payment Plan is a **scheduling/business/financing layer**.

InvoiceShelf's existing Invoice and Payment systems remain the financial system of record.

Architecture:

```text
Original Invoice
      │
      ├── Down Payment
      │      └── Existing InvoiceShelf Payment System
      │
      └── Financed Balance + Interest
              │
              ├── Installment Invoice #1
              ├── Installment Invoice #2
              ├── Installment Invoice #3
              └── ...
```

---

# 6. Critical Financial Rule

## Every installment is a real InvoiceShelf invoice.

Do not create:

```text
PaymentPlanPayment
InstallmentPayment
PaymentPlanLedger
InstallmentPaymentLedger
```

Do not duplicate InvoiceShelf's payment system.

Existing InvoiceShelf components remain authoritative:

```text
Payment
   ↓
PaymentAllocation
   ↓
Invoice
   ↓
Invoice Balance
```

The Payment Plan reads and summarizes this information.

---

# 7. Do Not Clone the Original Invoice

Never use the normal invoice clone functionality to create installment invoices.

Do not:

```text
InvoiceService::clone()
```

for Payment Plan installments.

The original invoice's product/service lines represent the underlying sale.

Installment invoices represent collection obligations.

Copying original lines could duplicate:

* sales
* inventory
* services
* tax semantics
* accounting meaning

---

# 8. Installment Invoice Structure

An installment invoice should contain a dedicated installment line.

Example:

```text
Payment Plan Installment 1 of 6
Original Invoice: INV-00025
Payment Plan: PP-INV-00025-001
```

Conceptually:

```text
Quantity = 1
Price = installment amount
Discount = 0
Tax = 0
```

Tax behavior must be validated against the existing InvoiceShelf implementation before coding.

Never invent invoice payload fields.

---

# 9. Original Invoice Relationship

Payment Plans begin from an existing InvoiceShelf invoice.

Relationship:

```text
Original Invoice
      ↓
Payment Plan
      ↓
Payment Plan Installment
      ↓
Installment Invoice
```

Use:

```text
payment_plans.original_invoice_id
```

and:

```text
payment_plan_installments.invoice_id
```

These module tables remain the authoritative Payment Plan relationship.

Generated installment invoices support two relationship modes:

```text
child        -> invoices.related_invoice_id = original invoice ID
independent  -> invoices.related_invoice_id = null
```

The host `related_invoice_id` field is supplementary and must never replace
`payment_plans.original_invoice_id` or
`payment_plan_installments.invoice_id`. Use it only for the explicit child
invoice mode. Preserve InvoiceShelf credit-note behavior by keeping generated
installments as normal `INVOICE` documents and never interpreting a credit
note relationship as a Payment Plan link.

---

# 10. Payment Plan Installment Record

`PaymentPlanInstallment` is a scheduling/link record.

It is **not a financial ledger**.

It may contain:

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

Do not add authoritative:

```text
paid_amount
outstanding_amount
payment_status
```

Those values must come from the linked InvoiceShelf invoice/payment system.

---

# 11. Financial Source of Truth

Use existing InvoiceShelf financial data.

```text
Payment
   ↓
PaymentAllocation
   ↓
Installment Invoice
   ↓
Invoice Balance
```

The Payment Plan may calculate:

```text
Paid
Remaining
Progress
Overdue
Installments Paid
```

but these are derived values.

Never create a competing payment ledger.

---

# 12. Partial Payments

Partial payments must use InvoiceShelf's existing payment allocation system.

Example:

```text
Installment Invoice = $100
Payment = $60

Invoice balance = $40
Invoice paid status = PARTIALLY_PAID
```

The Payment Plan should reflect that state.

Do not create a separate installment payment record.

---

# 13. Overpayments

Use existing InvoiceShelf customer-credit behavior.

Example:

```text
Invoice outstanding = $300
Payment = $500
```

The additional:

```text
$200
```

must follow InvoiceShelf's existing overpayment/customer-credit implementation.

Do not implement a second credit mechanism inside the module.

---

# 14. Payment Allocation

InvoiceShelf 3.x supports payment allocation across multiple invoices.

Example:

```text
INV-001   $100
INV-002   $100
INV-003   $100

Payment  $300
```

The Payment Plan must reflect the resulting invoice balances.

Do not override the existing allocation mechanism.

---

# 15. Down Payment

The down payment is not a fake installment.

Example:

```text
Original Invoice = $5,000
Down Payment     = $2,000
Financed Amount  = $3,000
```

The actual payment must use InvoiceShelf's existing payment/allocation workflow.

The Payment Plan stores the commercial arrangement.

---

# 16. Interest

V1 supports:

```text
None
Percentage
Fixed
```

Interest applies to the post-down-payment financed balance.

Example:

```text
Original Invoice = $5,000
Down Payment     = $2,000
Financed         = $3,000
Interest         = 10%

Interest         = $300
Financed Total   = $3,300
```

Once the plan is confirmed, the financial snapshot must not silently change because the original invoice changes.

---

# 17. Schedule Generation

Two modes are supported:

```text
Automatic
Manual
```

## Automatic

Inputs:

```text
Installment count
Frequency
First due date
Financed total
```

The schedule must reconcile exactly.

Example:

```text
$1,000 / 3

$333.33
$333.33
$333.34
```

The final installment absorbs rounding differences.

## Manual

The user enters:

```text
Due Date
Amount
```

The total must exactly reconcile with the financed total within the defined currency precision.

Never silently modify a manually entered schedule.

---

# 18. Schedule and Invoice Generation Are Separate

Creating a schedule does not necessarily create invoices immediately.

Each installment may have:

```text
invoice_id = null
```

until an invoice is generated.

Invoice generation may occur:

* individually
* for selected installments
* for all eligible installments
* automatically through the scheduler

Do not combine schedule creation and invoice generation unless the specification explicitly requires it.

---

# 19. Invoice Generation Idempotency

This is mandatory.

Before creating an installment invoice:

```text
Check invoice_id
```

If it already exists:

```text
Return existing invoice
```

Do not create another invoice.

Required behavior:

```text
Generate installment
      ↓
INV-0006

Generate same installment again
      ↓
INV-0006
```

Never:

```text
INV-0006
INV-0007
```

for the same installment.

Protect against concurrent generation where practical.

---

# 20. Invoice Creation Must Use Host Contracts

The module must not directly depend on InvoiceShelf's internal Eloquent models.

Use a host contract such as:

```text
Modules\PaymentPlan\Contracts\Host\InvoiceCreator
```

Architecture:

```text
Payment Plan Module
        ↓
Host Contract
        ↓
Platform Infrastructure Adapter
        ↓
InvoiceShelf InvoiceService
        ↓
Invoice
```

The exact InvoiceService payload must be inspected and validated before implementing the adapter.

Never invent the payload.

---

# 21. Module Boundaries

The Payment Plan module must not directly import host domain Eloquent models where the module architecture prohibits this.

Avoid direct dependencies such as:

```php
Invoice::query()
Payment::query()
Customer::query()
```

inside module domain code.

Use host contracts.

Host infrastructure may internally use InvoiceShelf Eloquent models.

The SDK CompanyDataReader provides company-scoped customer reads and searches,
and invoice lookup by invoice number. Use it where its data shape and query
semantics fit. It does not provide invoice lookup by id with row locking, invoice
creation, invoice delivery, or bulk company settings reads. PaymentPlan uses the
official SDK `SettingsStore` for global and individual company reads/writes and
keeps only the module-owned `BulkSettingsReader` extension for the one-query
settings hydration path. Host infrastructure adapts that extension to the host
settings model; the host must not bind or import PaymentPlan interfaces.

---

# 22. Host Contract Rule

Host contracts belong under:

```text
app/Platform/Modules/Contracts/Host
```

Infrastructure implementations belong under:

```text
app/Platform/Modules/Infrastructure
```

Pattern:

```text
Module
  ↓
Contract
  ↓
Host Infrastructure
  ↓
InvoiceShelf Internal Domain
```

Do not expose Eloquent models through the module SDK contract.

Prefer:

```text
arrays
DTOs
scalar values
```

---

# 23. Multi-Company Architecture

Every Payment Plan must be company scoped.

Required:

```text
company_id
```

on:

```text
payment_plans
payment_plan_installments
```

All queries must respect the active company.

Never allow:

```text
Company A
   ↓
Company B Payment Plan
```

Tests must explicitly verify cross-company isolation.

---

# 24. Authorization

Use InvoiceShelf's existing module authorization architecture.

Suggested abilities:

```text
payment-plan:view
payment-plan:create
payment-plan:update
payment-plan:cancel
payment-plan:generate-invoice
```

Exact naming must follow existing repository conventions.

Never bypass authorization simply because a user can access the API.

Authorization must exist at:

* API
* service/action boundaries where appropriate
* UI actions

---

# 25. Lifecycle

Supported statuses:

```text
draft
active
completed
cancelled
```

Lifecycle:

```text
Draft
  ↓
Active
  ├── Completed
  └── Cancelled
```

Do not add additional lifecycle states unless the specification is explicitly updated.

---

# 26. Draft Rules

Draft plans may be edited.

Potentially editable:

```text
Customer
Down Payment
Interest
Installment Count
Frequency
Dates
Schedule
```

Before confirmation, validate the entire plan.

---

# 27. Active Rules

Once confirmed:

```text
active
```

The financial structure becomes increasingly restricted.

If payments have been recorded, do not allow changes to:

```text
Down Payment
Interest
Financed Total
Installment Amounts
Installment Dates
Installment Count
```

Historical invoices and payments must never be silently rewritten.

---

# 28. Cancellation

A plan cannot be cancelled when financial history makes cancellation unsafe.

Before cancellation:

* check installment payments
* check relevant down-payment/payment state
* check generated invoices
* validate plan status

Never delete historical payments.

Never silently delete financial records.

Generated unpaid invoices require explicit handling according to the specification.

---

# 29. Completion

Completion must be derived from actual linked invoices.

Conceptually:

```text
All installment invoices settled
        ↓
Outstanding balance = 0
        ↓
Payment Plan = completed
```

Do not maintain a manually editable completion flag that can become stale.

---

# 30. Financial Progress vs Installment Progress

Keep these separate.

### Financial progress

```text
$1,100 / $3,300 paid
```

### Installment progress

```text
10 / 30 installments settled
```

Partial payments mean these values may not correspond.

---

# 31. API

Use the existing InvoiceShelf API architecture:

```text
/api/v1/
```

Use:

```text
Sanctum
Company middleware
Bouncer/module authorization
```

Potential endpoints:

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

Exact routes must follow actual InvoiceShelf conventions.

Do not maintain a second manually maintained API definition when the repository's existing API/OpenAPI generation provides the source.

---

# 32. Frontend

Use:

```text
Vue 3
TypeScript
Pinia
Tailwind CSS v4
```

Follow existing InvoiceShelf frontend conventions.

Do not introduce a separate frontend framework.

Avoid:

* hard-coded colors
* custom unrelated design systems
* unnecessary global styles
* dark-mode variants where repository conventions prohibit them

Use existing semantic design tokens and components.

---

# 33. Original Invoice UI

The original invoice should provide an action:

```text
Create Payment Plan
```

The workflow should automatically know which invoice is being financed.

The UI should show an existing Payment Plan relationship where applicable.

---

# 34. Payment Plan UI

Minimum V1 pages/components:

```text
Payment Plans
Payment Plan Form
Payment Plan Summary
Payment Plan Schedule
Payment Plan Detail
Installment Row
Interest Calculator
```

Exact directories must follow the repository's existing frontend structure.

---

# 35. Scheduler

Before implementing automatic invoice generation:

**Inspect InvoiceShelf's existing scheduler and recurring invoice implementation.**

Reuse scheduler infrastructure where appropriate.

Do not blindly copy recurring invoice logic.

Architecture:

```text
Scheduler
    ↓
Active Payment Plans
    ↓
Eligible Installments
    ↓
invoice_id exists?
    ├── Yes → Skip
    └── No  → Generate
```

Automatic generation must be idempotent.

---

# 36. Database Rules

Follow InvoiceShelf database conventions.

Use:

```php
unsignedInteger()
```

for references to existing integer IDs where required by the project.

Do not automatically use:

```php
foreignId()
```

when it conflicts with repository conventions.

Do not introduce unnecessary database-level foreign-key constraints.

Prefer application-level relationship handling consistent with InvoiceShelf.

Migrations must work with supported databases.

Avoid vendor-specific SQL.

---

# 37. Models

Models should primarily contain:

* relationships
* scopes
* casts
* accessors
* mutators
* constants

Do not place large business workflows inside models.

Business logic belongs in services/actions.

---

# 38. Services

Use services for business logic.

Expected service areas include:

```text
PaymentPlanService
PaymentPlanScheduleService
PaymentPlanInterestService
PaymentPlanInvoiceService
PaymentPlanBalanceService
```

Keep controllers thin.

Use dependency injection.

---

# 39. Actions

Actions may handle major business operations such as:

```text
CreatePaymentPlan
ConfirmPaymentPlan
CancelPaymentPlan
GenerateInstallmentInvoice
GenerateInstallmentInvoices
```

Do not duplicate business rules between controllers and services.

---

# 40. Testing Requirements

Tests must cover:

### Financing

* zero down payment
* partial down payment
* full down payment
* invalid down payment

### Interest

* no interest
* percentage
* fixed
* rounding
* invalid values

### Schedule

* automatic
* manual
* rounding
* date generation
* reconciliation

### Invoice

* real invoice generation
* correct amount
* correct customer
* correct currency
* correct due date
* correct link

### Idempotency

Mandatory:

```text
Generate
Generate again
=
One invoice
```

### Payments

* full payment
* partial payment
* multiple invoice allocation
* overpayment
* customer credit
* early payment

### Security

* company isolation
* authorization
* invalid invoice access

### Lifecycle

* draft
* active
* completed
* cancelled
* locking
* cancellation restrictions

---

# 41. Test-Driven Development

Follow repository guidance:

```text
tests/Feature
tests/Unit
```

Create tests before or alongside implementation where practical.

Do not consider a feature complete merely because the UI works manually.

---

# 42. Code Quality

After PHP changes:

```powershell
vendor/bin/pint --dirty --format agent
```

After frontend/resource changes:

```powershell
pnpm build
```

Run appropriate tests before marking tracker items complete.

Do not mark:

```text
🟢 Complete
```

until the implementation and relevant tests have passed.

---

# 43. Do Not Modify Vendor

Never modify:

```text
vendor/
```

The module SDK is provided through Composer.

Current SDK:

```text
invoiceshelf/modules 3.7.0
```

Vendor code must be treated as read-only.

---

# 44. Existing Development Environment

Known development environment:

```text
Node       v24.12.0
Corepack   0.34.5
pnpm       11.6.0
Docker     29.7.2
Compose    v5.5.0
```

Development URL:

```text
http://localhost:8088
```

Do not revert the development port to `80` without explicit instruction.

---

# 45. File Organization

Target module:

```text
PaymentPlan/
├── module.json
├── composer.json
├── README.md
├── config/
├── database/
├── app/
├── resources/
└── tests/
```

Do not introduce unrelated files into the module.

Follow the Module SDK structure.

---

# 46. Implementation Tracking Rules

After completing a feature:

1. Update `PAYMENT-PLAN-IMPLEMENTATION-TRACKER.md`.
2. Change status.
3. Record important files changed.
4. Record tests completed.
5. Record blockers if any.
6. Do not mark complete based only on code existence.

Example:

```text
PP-010 — Real Installment Invoice Generation

Status: 🟢 Complete

Files:
- ...
- ...

Tests:
- GenerateInstallmentInvoiceTest
- ...

Notes:
- Uses the module-owned generic InvoiceCreator fallback contract
- Creates normal InvoiceShelf invoice
- Does not clone original lines
```

---

# 47. Specification Change Control

If implementation reveals that the specification is technically incorrect:

Do not silently change the architecture.

Instead:

1. Identify the conflict.
2. Explain the technical reason.
3. Update the specification deliberately.
4. Update the implementation tracker.
5. Then continue implementation.

The specification and tracker must remain synchronized.

---

# 48. No Invented InvoiceShelf APIs

Before using an InvoiceShelf class, method, relationship, request field, route, event, or scheduler mechanism:

**Inspect the actual repository.**

Never assume an API exists because it is common in Laravel.

Especially verify:

```text
InvoiceService
DocumentItemService
PaymentAllocationService
InvoiceBalanceUpdater
InvoiceResource
InvoicesRequest
Scheduler
Recurring Invoice implementation
```

---

# 49. No Duplicate Financial Logic

Before implementing functionality related to:

* payment
* allocation
* invoice balance
* customer credit
* invoice status

inspect the existing InvoiceShelf implementation first.

If InvoiceShelf already provides the behavior:

**reuse it.**

Do not reimplement it inside Payment Plan.

---

# 50. Backward Compatibility

A normal InvoiceShelf invoice must continue to work exactly as before.

Payment Plan functionality must be additive.

Existing invoices without Payment Plans must remain unaffected.

Existing:

* invoices
* payments
* allocations
* credit notes
* recurring invoices
* customers
* modules

must continue working.

---

# 51. Definition of Done

The feature is complete only when:

```text
Architecture validated
Database implemented
Models implemented
Financing implemented
Interest implemented
Schedule implemented
Plan creation implemented
Plan confirmation implemented
Real invoice generation implemented
Idempotency implemented
Payment integration validated
Balance rollup implemented
Lifecycle implemented
Locking implemented
Cancellation implemented
Completion implemented
API implemented
Permissions implemented
Frontend implemented
Original invoice integration implemented
Scheduler implemented where required
Unit tests pass
Feature tests pass
Regression tests pass
Pint passes
Frontend build passes
Documentation updated
Tracker updated
Git reviewed
Feature branch pushed
```

---

# 52. Final Development Principle

The most important rule for this feature is:

> **Payment Plans organize and schedule financial obligations; InvoiceShelf remains responsible for the actual financial transactions.**

Therefore:

```text
Payment Plan
     =
Schedule + Financing Rules + Relationships + Rollups

InvoiceShelf Invoice
     =
Actual Receivable

InvoiceShelf Payment
     =
Actual Payment

Payment Allocation
     =
Actual Allocation

Invoice Balance
     =
Actual Financial State
```

Never reverse these responsibilities.
