# Payment Plan Release Verification Test Plan

**Status:** `[PENDING VERIFICATION]`  
**Purpose:** Close the current PaymentPlan release blockers without adding new
feature scope.  
**Related index:** [Pending and Deferred Reference](PAYMENT-PLAN-PENDING-DEFERRED-REFERENCE.md)

## Pass Rule

Do not promote or release the current module until every **required** automated
check passes and every **required** manual scenario is recorded as passed.

The current focused module baseline is **124 tests passed with 592
assertions**. Re-run it before beginning manual verification.

## 1. Required Automated Checks

Run these from the InvoiceShelf repository root.

### 1.1 PaymentPlan module suite

```powershell
php artisan test --compact --bootstrap Modules/PaymentPlan/tests/bootstrap.php Modules/PaymentPlan/tests
```

**Expected:** all PaymentPlan tests pass.

### 1.2 PHP formatting

```powershell
php vendor/bin/pint --dirty --format agent
```

**Expected:** no formatting errors.

### 1.3 PaymentPlan frontend build

```powershell
pnpm exec vite build --config Modules/PaymentPlan/vite.config.mjs
```

On Windows, use the direct executable if `pnpm` cannot resolve it:

```powershell
.\node_modules\.bin\vite.cmd build --config Modules/PaymentPlan/vite.config.mjs
```

**Expected:** build succeeds and updates `Modules/PaymentPlan/dist/init.js`.

### 1.4 Module metadata and syntax

Run these from `Modules/PaymentPlan`.

```powershell
composer validate --no-check-publish --strict
php -r "json_decode(file_get_contents('module.json'), true, 512, JSON_THROW_ON_ERROR);"
php -r "json_decode(file_get_contents('composer.json'), true, 512, JSON_THROW_ON_ERROR);"
Get-ChildItem src,database,tests -Recurse -Filter *.php | ForEach-Object { php -l $_.FullName }
Test-Path dist/init.js
```

**Expected:** Composer and JSON validation pass, every PHP file reports no
syntax error, and `dist/init.js` exists.

### 1.5 Full host regression

Run these from the InvoiceShelf repository root in an environment with enough
memory for PDF/Dompdf tests.

```powershell
php artisan test --parallel --exclude-group=serial-only
php artisan test --group=modules
php artisan test --group=architecture
php artisan test --group=isolated
```

**Expected:** all commands pass. Investigate any failure before release,
including failures outside `Modules/PaymentPlan`, because this verifies the
module-host contract.

## 2. Required Initialized-Host Setup

Use the current Docker installation with real seeded company, customer,
invoice, payment, and user data. Do not reset a database that must be
preserved.

Update only the module and run its migrations, ability sync, build, and module
tests:

```powershell
.\Deplay-Changes-to-Docker.ps1 -ModuleOnly -InstallModule PaymentPlan
```

**Expected:** PaymentPlan installs or updates, pending module migrations apply,
abilities synchronize, the module bundle builds, and module tests pass.

Record:

- test date and commit;
- host URL and browser;
- company and test invoice references;
- commands and final summaries;
- screenshots for any failure.

## 3. Required Manual Workflow Tests

Run each scenario as a user with the appropriate `payment-plan:*` abilities.
Use a separate invoice/plan per scenario when the action creates financial
records.

### 3.1 Access, navigation, and authorization

1. Open `/admin/modules/payment-plan`.
2. Confirm the list loads without an error or a 404.
3. Confirm Main -> New -> Payment Plan opens the create workflow.
4. Confirm an unauthorized user cannot create, edit, cancel, generate, or
   reconcile a plan.
5. Confirm a user in another company cannot view or operate the plan.

**Expected:** routes, menus, company isolation, and ability checks work. No
PaymentPlan action leaks across companies.

### 3.2 Eligible source-invoice selection

1. Open `/admin/modules/payment-plan/create`.
2. Search by invoice number and customer.
3. Select a `SENT`, `VIEWED`, or `PARTIALLY_PAID` invoice with a positive due
   amount.
4. Attempt to select a draft, fully paid, credit-note, generated installment,
   related child invoice, or invoice already used by a plan.
5. Repeat from Invoice -> More Actions -> Create Payment Plan.

**Expected:** eligible invoices are searchable and selectable. Ineligible
invoices are excluded or rejected. The invoice action appears only when the
invoice is eligible.

### 3.3 Outstanding-balance financing

1. Choose a partially paid source invoice.
2. Note source total, already paid amount, and source due amount.
3. Create a draft plan with no extra deposit.
4. Confirm plan principal equals the source due amount, not the source total.
5. Add an extra deposit and confirm it is separate from previously paid source
   amounts.
6. Confirm the financial summary shows original amount, previously paid,
   extra deposit, financed principal, interest, and financed total.

**Expected:** no previously paid source amount is re-scheduled or collected
again.

### 3.4 Automatic, manual, and day-based schedules

1. Create an automatic schedule with monthly frequency.
2. Change installment count, first due date, interest, extra deposit, and
   invoice relationship. Confirm the preview recalculates.
3. Create a manual schedule. Confirm the Next/Save action remains enabled when
   every required value is valid and schedule totals exactly match.
4. Use `days` frequency with a non-default interval, such as every 10 days.
5. Try an invalid day interval, invalid manual total, and amount above the
   available outstanding balance.

**Expected:** valid changes recalculate immediately; invalid values are
blocked with an actionable validation message; schedule totals reconcile
exactly.

### 3.5 Create, edit, confirm, and reconciliation

1. Save a draft plan.
2. Edit allowable draft values and confirm totals, dates, and summaries update.
3. Confirm the plan.
4. Change the source invoice total, customer, currency, or due amount through
   a controlled test case.
5. Reopen the plan and verify reconciliation review appears before another
   installment invoice can be generated.
6. Reconcile only while the plan state allows it.

**Expected:** historical plan terms are protected; source changes are detected;
issued installment invoices are never silently changed or deleted.

### 3.6 Installment invoice generation and relationship modes

1. Confirm a child-relationship plan and generate an installment invoice.
2. Confirm the generated invoice has the normal InvoiceShelf invoice number,
   Payment Plan installment reference, correct customer/currency/amount, and
   parent relationship.
3. Repeat with independent relationship mode.
4. Try generating the same installment twice.
5. Verify a generated installment cannot be selected as a new plan parent.
6. Verify remaining generation actions disappear once every installment exists.

**Expected:** generation is idempotent, uses the host invoice flow, and keeps
relationship modes distinct.

### 3.7 Host payment allocation and payment history

1. Generate a sent installment invoice with an outstanding balance.
2. On the plan detail page, select Make Payment.
3. Confirm it opens `/admin/payments/{installment_invoice_id}/create`.
4. Record a partial host payment allocated to that installment.
5. Return to the plan and confirm paid/outstanding totals and payment history
   update.
6. Record one host payment allocated across more than one installment invoice.
7. Edit, delete, or reallocate a test payment and refresh the plan.
8. Fully pay the final installment.

**Expected:** the module displays only the allocation for each installment,
never creates a second payment record, and reflects host payment changes
without manual synchronization. A fully paid installment shows Paid and View
Invoice instead of Make Payment.

### 3.8 Overdue penalty lifecycle

1. Enable overdue penalties for a test company and configure a grace period,
   type, scope, basis, and per-charge maximum.
2. Create an overdue installment test case.
3. Run:

```powershell
php artisan payment-plan:service
```

4. Run it again without changing data.
5. Confirm only one penalty charge/invoice exists for the applicable
   assessment key.
6. Repeat with penalty invoice status `draft`.
7. Confirm draft penalty invoices are excluded from plan and portal amount due.
8. Release the draft through the host invoice send/status action.
9. Confirm the due date becomes the release date and configured delivery is
   queued once.

**Expected:** penalty assessment is idempotent; host invoice/payment behavior
remains authoritative; no penalty is duplicated or silently added to an
existing installment invoice.

### 3.9 Settings and tenant isolation

1. Open `/admin/settings/payment-plan`.
2. Confirm the page loads promptly and all configured setting groups appear.
3. Change allowed parent statuses, relationship modes, frequencies, interest
   types, manual auto-distribution, penalties, generated invoice behavior,
   notifications, and portal visibility.
4. Verify invalid allowed-value and delivery-recipient combinations are
   rejected.
5. Create a new plan and verify settings apply.
6. Confirm existing plan financial terms are not rewritten.
7. Switch company and confirm the first company's settings do not leak.

**Expected:** settings are company-scoped, enforced by the API/service, and
apply only where their lifecycle permits.

### 3.10 Customer-portal API visibility

1. Log in as an eligible customer.
2. Verify the portal PaymentPlan API returns only that customer's company data.
3. Toggle portal visibility, future installment, download, and financial
   breakdown settings.
4. Confirm response visibility changes without changing invoices, payments, or
   balances.

**Expected:** API visibility is settings-controlled and tenant/customer scoped.
Dedicated portal navigation is not required for this release.

## 4. Required Visual Checks

At desktop, tablet, and mobile widths, inspect:

- `/admin/modules/payment-plan`;
- `/admin/modules/payment-plan/create`;
- `/admin/modules/payment-plan/{id}/edit`;
- `/admin/modules/payment-plan/{id}`;
- `/admin/settings/payment-plan`;
- invoice create and invoice detail integration when the host exposes the
  extension hook.

**Expected:** no horizontal overflow, clipped financial values, duplicate
generated-invoice description text, inconsistent form widths, overlapping
controls, or delayed action/menu loading. Verify money values display the
source currency precision, including decimals where applicable.

## 5. CI and Release Rehearsal

1. Push a test-only branch or use an existing approved branch.
2. Confirm **Validate Payment Plan Module** passes:
   - module metadata and asset validation;
   - official InvoiceShelf `3.x` integration checkout;
   - PaymentPlan Vite build;
   - PaymentPlan suite.
3. Confirm the promotion workflows create pull requests but do not merge:
   - Promote Feature to Dev;
   - Promote Dev to Staging;
   - Promote Staging to Main.
4. Confirm required environments, branch protection, and status checks apply.
5. Confirm beta release workflow behavior only after staging is verified.

**Expected:** CI and promotion use manual review gates. No workflow directly
pushes or merges feature code into `dev`, `staging`, or `main`.

## 6. Evidence and Sign-off

Record the result in this table after testing:

| Area | Result | Evidence |
| --- | --- | --- |
| Module suite, formatting, and build | Pending | Command summaries |
| Module metadata and syntax | Pending | Command summaries |
| Full host regression | Pending | CI or local logs |
| Initialized-host workflow | Pending | Test invoice/plan references and screenshots |
| Responsive and visual verification | Pending | Browser/device screenshots |
| Settings and tenant isolation | Pending | Company references and screenshots |
| Penalty lifecycle | Pending | Charge/invoice references and logs |
| CI/promotion rehearsal | Pending | GitHub Actions run links |

## Out of Scope for This Test Plan

Do not treat these as release-test failures:

- draft parent-invoice Payment Plans;
- dedicated customer-portal navigation/page integration;
- PaymentPlan localization and settings tooltips;
- official SDK adapter replacement;
- collections or restructuring workflows.

They remain tracked in the [Pending and Deferred Reference](PAYMENT-PLAN-PENDING-DEFERRED-REFERENCE.md).

