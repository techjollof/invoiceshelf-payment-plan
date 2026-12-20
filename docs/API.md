# Payment Plan API

All staff endpoints use the `/api/v1` prefix and require Sanctum
authentication, the active `company` request header, and the matching
Payment Plan ability. Amounts are integer minor units using the source invoice
currency precision: JPY `26` represents 26 JPY, USD `2555` represents $25.55,
and KWD `25555` represents 25.555 KWD. Percentage interest and percentage
overdue penalties use basis points: `1000` means `10%`.
Paths in the staff endpoint lists below omit the `/api/v1` prefix.

## Staff endpoints

```text
GET    /payment-plans
POST   /payment-plans
GET    /payment-plans/{paymentPlan}
PUT    /payment-plans/{paymentPlan}
DELETE /payment-plans/{paymentPlan}

POST   /payment-plans/{paymentPlan}/confirm
POST   /payment-plans/{paymentPlan}/cancel
GET    /payment-plans/{paymentPlan}/progress
POST   /payment-plans/{paymentPlan}/reconcile

GET    /payment-plans/by-invoice/{invoiceId}
GET    /payment-plans/eligible-invoices?search=&limit=
GET    /payment-plans/eligible-invoices/{invoiceId}
GET    /payment-plans/reconciliation-report

GET    /payment-plans/settings
PUT    /payment-plans/settings
```

The settings update endpoint requires the existing **manage module settings**
permission.

### Schedule and invoice endpoints

```text
GET    /payment-plans/{paymentPlan}/installments
POST   /payment-plans/{paymentPlan}/installments/merge
PUT    /payment-plans/{paymentPlan}/installments/reschedule
POST   /payment-plans/{paymentPlan}/installments/recalculate
DELETE /payment-plans/{paymentPlan}/installments/{installment}
POST   /payment-plans/{paymentPlan}/installments/{installment}/split
POST   /payment-plans/{paymentPlan}/installments/{installment}/generate-invoice
POST   /payment-plans/{paymentPlan}/installments/generate-batch
```

## Create a plan

The server locks the source invoice and calculates the plan principal from its
current `due_amount`. `original_amount` and `financed_amount` are response
fields, not required create fields.

```json
{
  "original_invoice_id": 42,
  "reference": "PP-INV-000042-001",
  "down_payment_amount": 10000,
  "interest_type": "percentage",
  "interest_rate": 1000,
  "interest_amount": 0,
  "schedule_type": "automatic",
  "invoice_generation_mode": "child",
  "installment_count": 3,
  "frequency": "monthly",
  "first_due_date": "2026-11-01"
}
```

For a manual schedule, include `installments` and ensure the row count matches
`installment_count` and the amount total equals principal plus interest:

```json
{
  "schedule_type": "manual",
  "installment_count": 2,
  "installments": [
    { "due_date": "2026-11-01", "amount": 25000 },
    { "due_date": "2026-12-01", "amount": 25000 }
  ]
}
```

`down_payment_amount` is a separate amount and never appears as a schedule
row. The financed principal is the source invoice outstanding balance minus
the down payment; percentage interest is calculated on that principal. Record
the actual down-payment collection through InvoiceShelf's normal payment flow.
Payments already applied to the source invoice are captured separately and
are not counted again as the plan down payment.

## Plan and installment responses

The plan response includes:

```text
original_amount
already_paid_amount
outstanding_amount
plan_principal_amount
down_payment_amount
interest_type
interest_rate
interest_amount
financed_total
invoice_generation_mode
reconciliation
overdue_penalty
financial_progress
installment_progress
installments[]
charges[]
pending_penalty_drafts
actions
activities[]
```

Each installment exposes its generated invoice metadata and current host
payment state:

```text
amount
principal_amount
interest_amount
invoice_id
invoice_number
invoice_reference
paid_amount
outstanding_amount
financial_status
invoice_status
payments[]
invoice_url
payment_url
actions.view_invoice
actions.make_payment
is_overdue
is_generated
```

For a generated installment, `invoice_url` points to the normal InvoiceShelf
invoice page. `payment_url` is returned only when the active user can create
payments and the invoice is not a draft or fully paid; it points to
`/admin/payments/{invoice_id}/create`. Draft invoices remain in the host
invoice workflow and must be released there before payment can be recorded.

Each `payments[]` row is a live host payment allocation, not a module-owned
payment record:

```text
allocation_id
invoice_id
payment_id
payment_number
amount
payment_date
recorded_at
creator_id
creator_name
```

## Settlement mirroring

When the original invoice reaches `paid_status: PAID`, generated installment
invoices are marked paid and the plan becomes `completed`. When every generated
installment invoice is paid with a zero `outstanding_amount`, the original
invoice is marked paid and the plan becomes `completed`.

This synchronization changes invoice status and balances only. It does not
create a second payment or allocation. The host payment endpoints reject a new
allocation against an invoice already closed by this synchronization, so the
same customer payment cannot be collected twice.

For an installation upgraded after invoices were already settled, run
`php artisan payment-plan:service` once to backfill the status mirror.

`amount` is the amount allocated to that installment invoice. It is not the
total amount of the payment, because one InvoiceShelf payment can be allocated
across several invoices. The top-level `payment_history[]` collection on the
detail response flattens these rows and adds `installment_id` and
`installment_number`. It is read live from InvoiceShelf payment allocations, so
payment edits, deletion, reallocation, and partial payments are reflected
without a Payment Plan ledger.

`actions` reflects the active user's authorization and the plan state. A plan
requiring reconciliation blocks invoice generation until it is resolved.
The plan-level `actions.make_payment` indicates that the user has the host
payment-create capability; each installment's `actions.make_payment` is the
authoritative row-level eligibility result.

## Generated invoices and payment

Use the generate endpoints to create normal InvoiceShelf installment invoices.
The response returns the generated invoice identifier, number, reference, total,
and amount due.

Record settlement through InvoiceShelf's normal invoice payment endpoints and
screens against the generated installment invoice. Payment Plans reads that
invoice's payment state; it does not provide a payment-recording endpoint or a
parallel ledger.

Overdue penalties appear in `charges[]` as separate linked normal InvoiceShelf
invoices and are settled through the same host payment flow. Each charge
includes `invoice_status`, `released_at`, `waived_at`, `is_pending_draft`, and
an optional `delivery_failure_message`. `pending_penalty_drafts` provides the
count and amount of draft penalty invoices excluded from payable plan balances.

Penalty invoice status and delivery controls are settings fields:

```text
penalty_invoice_status: sent | draft
penalty_invoice_auto_email: boolean
penalty_invoice_notify_customer: boolean
penalty_invoice_notify_company_users: boolean
penalty_invoice_attach_pdf: boolean
```

`penalty_invoice_status` defaults to `sent`. A draft penalty is released by
InvoiceShelf's normal send/status action; its due date becomes the release
date. Releasing an unpaid draft penalty reopens a completed plan.

## Schedule requests

Merge selected draft installments:

```json
{
  "installment_ids": [11, 12],
  "due_date": "2026-12-01"
}
```

Split one draft installment:

```json
{
  "installments": [
    { "due_date": "2026-12-01", "amount": 12500 },
    { "due_date": "2027-01-01", "amount": 12500 }
  ]
}
```

Reschedule draft installments:

```json
{
  "installments": [
    { "id": 11, "due_date": "2026-12-15" }
  ]
}
```

Schedule mutation is blocked after a generated installment invoice or payment
activity exists.

## Reconciliation

`GET /payment-plans/reconciliation-report` returns active and draft plans whose
source invoice no longer matches their snapshot.

Use `POST /payment-plans/{paymentPlan}/reconcile` after a lower source balance
is verified:

```json
{
  "installments": [
    { "id": 11, "amount": 10000 },
    { "id": 12, "amount": 10000 }
  ]
}
```

For an automatic schedule without generated installment invoices, omit
`installments` and the module reduces the future schedule. Manual schedules
require every current schedule row and amounts that equal the revised total.
Plans with generated installment invoices, source identity changes, and source
balance increases require manual administrative review; the API does not
rewrite issued invoices.

## Customer portal endpoints

Customer portal routes require the `customer` guard and a company slug:

```text
GET /api/v1/{company}/customer/payment-plans
GET /api/v1/{company}/customer/payment-plans/{portalPaymentPlan}
```

They return only the authenticated customer's plans. Portal visibility,
future-installment visibility, financial breakdowns, and generated invoice
download URLs are controlled by Payment Plan company settings.
