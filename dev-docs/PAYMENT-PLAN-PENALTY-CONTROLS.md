# Payment plan overdue penalty controls

## Decision

The company setting `enable_overdue_penalties` is the master availability switch. When it is
enabled, every payment plan exposes penalty controls, including plans created before the setting
was enabled. Enabling the company setting does not silently enable charges on every plan.

The plan has the default penalty policy. Each installment can inherit that policy or store an
explicit on/off override. A nullable installment value has three states:

| Installment value | Meaning |
| --- | --- |
| `null` | Inherit the payment plan toggle |
| `true` | Apply penalties to this installment when it is overdue |
| `false` | Exempt this installment from new automatic penalties |

Changing the plan policy affects only installments that still inherit it. Explicit installment
overrides remain unchanged. This lets an operator enable penalties for a plan and exempt one
installment after agreeing to an extension.

## Existing plans and overdue installments

Once the company feature is enabled, an existing plan can be enabled through its penalty controls.
There is no future-only restriction. The next service run may assess any eligible installment,
including one that became overdue before the plan toggle was enabled. Settled or fully paid
installments are always excluded because they have no outstanding balance.

The scheduler remains idempotent. An existing charge's idempotency key prevents a second charge
for the same installment. Turning a toggle off and back on does not duplicate a charge already
assessed. Existing penalty invoices are historical records and are not deleted or recalculated by
changing a toggle.

## Effective rules

An automatic penalty requires all of these conditions:

1. Payment plans and overdue penalties are enabled for the company.
2. The plan is active and its plan penalty toggle is on.
3. The installment's effective toggle is on (its override, or the plan toggle when it inherits).
4. The linked installment invoice is overdue after the plan's saved grace period.
5. The invoice has an outstanding balance.

The penalty basis is calculated from the outstanding amount. A paid installment therefore cannot
receive a new overdue penalty, and a partial payment reduces the amount eligible for a percentage
penalty. Down payments are separate from scheduled installments and are not assessed by this
process.

## API

Update the plan policy with `PUT /api/v1/payment-plans/{paymentPlan}/penalty`:

```json
{
  "enabled": true,
  "type": "percentage",
  "rate": 200,
  "scope": "per_installment",
  "basis": "principal_only",
  "grace_period_days": 7
}
```

The rate is stored in basis points, so `200` means 2%. The other policy fields are optional and
retain the current plan values when omitted.

Update an installment override with
`PUT /api/v1/payment-plans/{paymentPlan}/installments/{installment}/penalty`:

```json
{ "enabled": false, "reason": "Extension granted" }
```

Send `{"enabled": null}` to clear the override and return the installment to plan inheritance.
Both endpoints require the normal payment plan update ability and company scope. They write an
activity record describing the change.

All penalty changes require a reason. The reason is stored in payment plan activity metadata.
Multiple plans can be changed with `PUT /api/v1/payment-plans/penalty/bulk`; the request takes
`payment_plan_ids`, the same policy fields as the plan endpoint, and one reason. Each selected plan
is authorized and receives its own activity record.

An unreleased penalty draft can be waived with
`POST /api/v1/payment-plans/{paymentPlan}/charges/{charge}/waive` and a required reason. Released
penalty invoices remain historical invoices and require the normal invoice correction process.

## UI behavior

The plan detail view should show a plan-level penalty switch and the configured policy whenever
the company feature is enabled. Each installment row should show its effective state and whether
it inherits the plan. An installment override should be edited from that row. The UI should show
the company-level disabled state and prevent saving penalty controls while the master switch is
off.

## Future considerations

Changing the policy changes future automatic assessments, while already assessed charges remain
unchanged. Recurring penalties need a separate product decision and remain outside this change.
