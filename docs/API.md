# Payment Plans API

This document describes the Payment Plans API exposed by the module. All company endpoints use InvoiceShelf API authentication and company context.

## Authentication

Company endpoints require a Sanctum bearer token and the active company header:

```http
Authorization: Bearer <token>
company: <company-id>
Accept: application/json
```

Customer portal endpoints use InvoiceShelf customer authentication and the company route parameter.

## Amounts and percentages

The API uses integer minor currency units for monetary values. For a currency with two decimal places, `500.00` is sent as `50000`.

Percentage interest is represented in basis points:

```text
10% = 1000
25% = 2500
100% = 10000
```

The UI converts these values to normal currency and percentage displays.

## Company endpoints

| Method | Endpoint | Required ability | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/payment-plans` | `payment-plan:view` | List Payment Plans |
| `POST` | `/api/v1/payment-plans` | `payment-plan:create` | Create a draft Payment Plan |
| `GET` | `/api/v1/payment-plans/{paymentPlan}` | `payment-plan:view` | Show a Payment Plan |
| `PUT` or `PATCH` | `/api/v1/payment-plans/{paymentPlan}` | `payment-plan:update` | Update a Payment Plan |
| `DELETE` | `/api/v1/payment-plans/{paymentPlan}` | `payment-plan:delete` | Delete a draft plan with no protected activity |
| `GET` | `/api/v1/payment-plans/by-invoice/{invoiceId}` | `payment-plan:view` | Find plans related to an invoice |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/confirm` | `payment-plan:update` | Confirm a draft |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/cancel` | `payment-plan:cancel` | Cancel a plan |
| `GET` | `/api/v1/payment-plans/{paymentPlan}/progress` | `payment-plan:view` | Read financial and schedule progress |
| `GET` | `/api/v1/payment-plans/{paymentPlan}/installments` | `payment-plan:view` | List installments |
| `DELETE` | `/api/v1/payment-plans/{paymentPlan}/installments/{installment}` | `payment-plan:update` | Delete an ungenerated draft installment and carry its amount forward |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/installments/merge` | `payment-plan:update` | Merge ungenerated draft installments |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/installments/{installment}/split` | `payment-plan:update` | Split an ungenerated draft installment |
| `PUT` | `/api/v1/payment-plans/{paymentPlan}/installments/reschedule` | `payment-plan:update` | Change due dates for ungenerated draft installments |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/installments/recalculate` | `payment-plan:update` | Rebuild an automatic draft schedule |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/installments/{installment}/generate-invoice` | `payment-plan:generate-invoice` | Generate one installment invoice |
| `POST` | `/api/v1/payment-plans/{paymentPlan}/installments/generate-batch` | `payment-plan:generate-invoice` | Generate pending installment invoices |
| `GET` | `/api/v1/payment-plans/settings` | `manage module settings` | Read company settings |
| `PUT` | `/api/v1/payment-plans/settings` | `manage module settings` | Update company settings |

All records are restricted to the active company. Route model binding does not expose another company's Payment Plans or installments.

## Customer portal endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/{company}/customer/payment-plans` | List visible plans for the authenticated customer |
| `GET` | `/api/v1/{company}/customer/payment-plans/{portalPaymentPlan}` | Show one visible plan |

Customer portal responses are restricted to the authenticated customer and respect the company's portal settings. SDK 3.4 provides API access but does not provide a module navigation hook for adding a new customer portal menu item.

## Create a Payment Plan

`POST /api/v1/payment-plans` creates a draft. The source invoice determines the customer, currency, precision, and original total. `original_amount` is accepted for compatibility but the backend validates the source invoice.

Example automatic schedule:

```json
{
  "original_invoice_id": 42,
  "down_payment_amount": 20000,
  "interest_type": "percentage",
  "interest_rate": 1000,
  "schedule_type": "automatic",
  "invoice_generation_mode": "child",
  "installment_count": 4,
  "frequency": "monthly",
  "first_due_date": "2026-10-01"
}
```

Example manual schedule:

```json
{
  "original_invoice_id": 42,
  "down_payment_amount": 0,
  "interest_type": "none",
  "schedule_type": "manual",
  "invoice_generation_mode": "child",
  "installment_count": 2,
  "frequency": "monthly",
  "installments": [
    {
      "due_date": "2026-10-01",
      "amount": 50000
    },
    {
      "due_date": "2026-11-01",
      "amount": 50000
    }
  ]
}
```

Supported values:

```text
interest_type: none, percentage, fixed
schedule_type: automatic, manual
invoice_generation_mode: child, independent
frequency: weekly, biweekly, monthly, quarterly
```

The allowed values, defaults, limits, and required fields are company settings. The backend rejects values disabled by those settings.

## Create validation

The source invoice must:

- Belong to the active company.
- Be a normal invoice.
- Have a positive total and outstanding balance.
- Have an allowed invoice or paid status.
- Not already be used by another Payment Plan.
- Not be a generated installment invoice.
- Not already have a parent invoice relationship.

Down payment validation:

- Must not be negative.
- Must not exceed the source invoice total.
- Must satisfy the company minimum when configured.
- Must be greater than zero when required by company settings.

Schedule validation:

- Installment count must be positive and within the company maximum.
- Frequency must be allowed when there is a financed balance.
- Automatic schedules require a first due date.
- Manual rows must match the installment count.
- Manual dates must be valid.
- Every manual amount must be positive.
- Manual amounts must equal the financed total exactly.

## Update, confirm, delete, and cancel

`PUT` or `PATCH /api/v1/payment-plans/{paymentPlan}` updates a plan when its policy allows editing. Financial terms cannot be changed after generated invoices or payment activity make the change unsafe.

`POST /api/v1/payment-plans/{paymentPlan}/confirm` changes a draft to active.

`DELETE /api/v1/payment-plans/{paymentPlan}` deletes a draft plan only when no installment invoice, installment payment, or source-invoice payment activity exists.

`POST /api/v1/payment-plans/{paymentPlan}/cancel` cancels a plan when it has no protected invoice or payment activity. Cancellation does not delete normal InvoiceShelf invoices.

## Schedule mutations

Deleting, merging, splitting, rescheduling, and recalculating installments are draft-only operations. Every selected installment must belong to the plan and have no generated invoice. The plan total is preserved:

- Deleting an installment carries its amount into the nearest remaining ungenerated installment.
- Merging sums selected installment amounts and uses the supplied due date or the latest selected due date.
- Splitting requires the replacement amounts to equal the original installment amount.
- Rescheduling changes due dates only.
- Recalculation is only available for automatic schedules.

Every schedule mutation writes a Payment Plan activity entry.

## Installment invoice generation

`POST /api/v1/payment-plans/{paymentPlan}/installments/{installment}/generate-invoice` generates one pending installment invoice.

`POST /api/v1/payment-plans/{paymentPlan}/installments/generate-batch` generates all pending installments for the plan.

Only active plans can generate invoices. Repeating a generation request for an installment that already has an invoice returns the existing invoice data and does not create a duplicate.

Generated invoices:

- Use the source invoice currency and exchange rate.
- Calculate base-currency totals through InvoiceShelf's money conversion.
- Use InvoiceShelf's normal invoice-number sequence.
- Store the Payment Plan installment reference separately.
- Link to the source invoice in child mode.
- Have no parent relationship in independent mode.

## Progress response

`GET /api/v1/payment-plans/{paymentPlan}/progress` returns financial progress, installment progress, and installment statuses.

Financial progress includes:

```json
{
  "paid": 0,
  "outstanding": 100000,
  "total": 100000
}
```

Installment progress includes:

```json
{
  "paid": 0,
  "total": 4
}
```

The values are derived from InvoiceShelf generated invoice balances and payment allocations. The module does not maintain a second payment balance.

## List filters

`GET /api/v1/payment-plans` supports these query parameters:

| Parameter | Purpose |
| --- | --- |
| `status` | Filter by draft, active, completed, cancelled, or all |
| `customer_id` | Filter by customer |
| `search` | Search customers in the active company |
| `from_date` | Lower bound for created date filtering |
| `to_date` | Upper bound for created date filtering |
| `orderByField` | `reference`, `status`, `created_at`, or `updated_at` |
| `orderBy` | `asc` or `desc` |
| `limit` | Page size or `all` |

## Settings endpoints

`GET /api/v1/payment-plans/settings` returns the effective settings for the active company, including defaults and normalized allowed-value lists.

`PUT /api/v1/payment-plans/settings` accepts only settings exposed by the module settings request. Settings are company-scoped and affect new plans and future actions; they do not rewrite existing plan terms.

The full setting catalog is documented in [Payment Plans Settings](SETTINGS.md).

## Scheduled generation

The module registers:

```bash
php artisan payment-plan:generate-invoices
```

The command processes active plans, generates installments due today or within the configured lead time, checks completion, and sends configured due-date notifications. The host Laravel scheduler must be running.

## Error handling

Validation failures return the host's normal Laravel validation response. Common validation errors include:

- The selected invoice is not eligible.
- The invoice already has a Payment Plan.
- The down payment exceeds the invoice total.
- The manual schedule total does not equal the financed total.
- The selected value is disabled in company settings.
- The plan is not in a state that permits the requested action.

## Related documentation

- [README](../README.md)
- [Payment Plans User Guide](USER-GUIDE.md)
- [Payment Plans Settings](SETTINGS.md)
