# Payment Plan Outstanding Balance, Interest, and Penalty Reconciliation

**Status:** Implemented  
**Date:** October 3, 2026  
**Scope:** Payment Plan financial model

## Invariants

1. Generated installment invoices remain the payment-collection mechanism.
2. Plan principal equals the source invoice `due_amount` at plan creation.
3. Pre-plan source payments are immutable history and never become a new plan
   down payment.
4. Interest is included in generated installment invoice totals; overdue
   penalties are separate linked InvoiceShelf charge invoices.
5. Installment and penalty invoices are settled through normal InvoiceShelf
   payments.
6. Reconciliation never rewrites or deletes a generated installment invoice.
7. A plan can complete only when its generated installment invoices and every
   linked charge invoice are settled.
8. Source-invoice changes are detected for finance alignment and require review
   before new installment invoices are generated.

## Amount model

```text
original_amount       = source invoice total
already_paid_amount   = source invoice total - source invoice due amount
plan_principal_amount = source invoice due amount
interest_amount       = agreed interest on plan principal
financed_total        = plan principal + interest
```

Each installment persists an explicit principal and interest component. Normal
InvoiceShelf payment allocations remain the payment audit trail.

## Interest

Interest is included in the generated installment totals. The stored component
amounts explain each installment's principal and interest split without
creating a separate interest invoice.

## Overdue penalties

Penalty configuration is captured on the plan:

- enabled flag;
- percentage or fixed amount;
- percentage rate or fixed minor-unit amount;
- per-installment or remaining-balance scope;
- grace period.

`payment-plan:service` assesses a penalty only after an overdue condition. A
unique plan/idempotency key prevents repeated assessment and compounding:

```text
overdue:installment:{installmentId}
overdue:remaining-balance
```

Per-installment penalties use that installment's unpaid scheduled amount.
Remaining-balance penalties use the unpaid principal and agreed interest.

## Reconciliation

The expected source due amount is the persisted `outstanding_amount` captured
when the plan was created or last reconciled. Interest and penalties never
change the source sale receivable.

When an external payment reduces source due:

- draft plans can rebuild automatic schedules or accept an explicit revised
  manual schedule;
- active plans can adjust only before any installment invoice is generated;
- any plan with generated installment invoices is review-only and its issued
  invoices remain unchanged.

For a stale draft, percentage interest is recalculated against the revised
principal. Fixed interest remains the entered fixed amount.

## Migration notes

The module is unreleased. Migration `2026_10_02_000006` adds source balance
snapshots and reconciliation review fields. Migration `2026_10_03_000008`
adds installment component amounts and linked overdue-penalty charges.

No migration resets InvoiceShelf data or deletes normal invoices, payments,
allocations, customers, or companies.
