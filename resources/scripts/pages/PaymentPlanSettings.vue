<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { paymentPlanApi } from '../services/api'
import {
  loadPaymentPlanCurrency,
  paymentPlanCurrency,
  setPaymentPlanSettings,
} from '../runtime'
import type { PaymentPlanFrequency, PaymentPlanSettings } from '../types'
import { paymentPlanAmountStep } from '../utils/money'

type ParentInvoiceStatus = PaymentPlanSettings['allowed_parent_invoice_statuses'][number]

const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const saved = ref(false)

const form = reactive<PaymentPlanSettings>({
  global_enabled: true,
  enable_payment_plans: true,
  default_invoice_relationship: 'child',
  allowed_interest_types: ['none', 'percentage', 'fixed'],
  default_interest_type: 'none',
  maximum_interest_percentage: 100,
  default_schedule_mode: 'automatic',
  auto_distribute_manual_installments: true,
  allowed_schedule_modes: ['automatic', 'manual'],
  allowed_invoice_relationship_modes: ['child', 'independent'],
  allowed_frequencies: ['weekly', 'biweekly', 'monthly', 'quarterly', 'days'],
  default_frequency: 'monthly',
  default_frequency_interval_days: 30,
  default_installment_count: 12,
  default_first_due_date_rule: 'invoice_due_date',
  default_first_due_date_days: 0,
  require_down_payment: false,
  minimum_down_payment_type: 'amount',
  minimum_down_payment_value: 0,
  maximum_installment_count: 36,
  payment_plan_reference_format: 'PP-{INVOICE_NUMBER}-{SEQ}',
  installment_invoice_reference_format: '{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}',
  automatically_generate_due_invoices: true,
  generate_invoices_before_due_days: 0,
  default_generated_invoice_status: 'sent',
  generated_invoice_item_name_template: 'Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}',
  allow_editing_active_plans: true,
  allow_cancelling_active_plans: true,
  allowed_parent_invoice_statuses: ['SENT', 'VIEWED', 'PARTIALLY_PAID'],
  show_payment_plan_panel_on_invoice_detail: true,
  show_create_payment_plan_on_invoice_create: true,
  overdue_grace_period_days: 0,
  enable_overdue_penalties: false,
  overdue_penalty_type: 'percentage',
  overdue_penalty_percentage: 0,
  overdue_penalty_amount: 0,
  overdue_penalty_max_amount: 0,
  overdue_penalty_scope: 'per_installment',
  overdue_penalty_basis: 'installment_total',
  penalty_invoice_status: 'sent',
  penalty_invoice_auto_email: false,
  penalty_invoice_notify_customer: true,
  penalty_invoice_notify_company_users: false,
  penalty_invoice_attach_pdf: true,
  notify_before_installment_due: false,
  notify_before_installment_due_days: 3,
  notify_before_installment_due_recipients: ['customer'],
  notify_before_installment_due_channels: ['email'],
  notify_when_installment_invoice_generated: false,
  notify_when_installment_invoice_generated_recipients: ['customer'],
  notify_when_installment_invoice_generated_channels: ['email'],
  generated_invoice_template_source: 'parent',
  automatically_email_generated_invoices: false,
  generated_invoice_attachment: 'none',
  generated_invoice_notes_template: '',
  show_payment_plans_in_customer_portal: false,
  show_future_installments_in_customer_portal: true,
  allow_customer_download_generated_invoices: true,
  show_interest_down_payment_breakdown: true,
})

const frequencyOptions: Array<{ id: PaymentPlanFrequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'days', label: 'Every N days' },
]

const parentInvoiceStatusOptions: Array<{ id: ParentInvoiceStatus; label: string }> = [
  { id: 'SENT', label: 'Sent' },
  { id: 'VIEWED', label: 'Viewed' },
  { id: 'PARTIALLY_PAID', label: 'Partially paid' },
]

const defaultFrequencyOptions = computed(() =>
  frequencyOptions.filter((option) => form.allowed_frequencies.includes(option.id)),
)
const settingsLocked = computed(() => !form.global_enabled || !form.enable_payment_plans)

function toggleValue<T>(values: T[], value: T): void {
  const index = values.indexOf(value)
  if (index >= 0) {
    if (values.length > 1) values.splice(index, 1)
    return
  }

  values.push(value)
}

function toggleFrequency(frequency: PaymentPlanFrequency): void {
  toggleValue(form.allowed_frequencies, frequency)
  if (!form.allowed_frequencies.includes(form.default_frequency)) {
    form.default_frequency = form.allowed_frequencies[0]
  }
}

function toggleScheduleMode(mode: 'automatic' | 'manual'): void {
  toggleValue(form.allowed_schedule_modes, mode)
  if (!form.allowed_schedule_modes.includes(form.default_schedule_mode)) {
    form.default_schedule_mode = form.allowed_schedule_modes[0]
  }
}

function toggleParentInvoiceStatus(status: ParentInvoiceStatus): void {
  toggleValue(form.allowed_parent_invoice_statuses, status)
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null

  try {
    const settings = await paymentPlanApi.getSettings()
    Object.assign(form, settings)
    setPaymentPlanSettings(settings)
    void loadPaymentPlanCurrency().catch(() => undefined)
  } catch {
    error.value = 'Unable to load Payment Plan settings.'
  } finally {
    loading.value = false
  }
}

async function save(): Promise<void> {
  saving.value = true
  saved.value = false
  error.value = null

  try {
    const settings = await paymentPlanApi.updateSettings({ ...form })
    Object.assign(form, settings)
    setPaymentPlanSettings(settings)
    saved.value = true
  } catch (saveError: unknown) {
    error.value = (saveError as { response?: { data?: { message?: string } } })
      .response?.data?.message ?? 'Unable to save Payment Plan settings.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold text-heading">Payment Plans</h2>
      <p class="mt-1 text-sm text-muted">
        Configure schedules, collection safeguards, notifications, and portal visibility.
      </p>
    </div>

    <BaseErrorAlert v-if="error" :errors="[error]" />
    <div v-if="saved" class="rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text">
      Payment Plan settings were updated.
    </div>
    <div v-if="loading" class="rounded-lg bg-surface-secondary p-5 text-sm text-muted">
      Loading settings...
    </div>

    <form v-else class="space-y-6" @submit.prevent="save">
      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Feature availability</h3></template>
        <div class="space-y-4">
          <div
            v-if="!form.global_enabled"
            class="rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
          >
            Payment Plans are disabled globally by a super administrator. Company settings cannot be changed until global access is restored.
          </div>
          <div
            v-else-if="!form.enable_payment_plans"
            class="rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
          >
            Payment Plans are disabled for this company. Enable them to edit configuration and use module actions.
          </div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
            <div>
              <div class="font-medium text-heading">Enable Payment Plans for this company</div>
              <div class="text-sm text-muted">Controls whether this company can use Payment Plan actions and edit Payment Plan configuration.</div>
            </div>
            <BaseSwitch v-model="form.enable_payment_plans" :disabled="!form.global_enabled" />
          </div>
        </div>
      </BaseCard>

      <fieldset :disabled="settingsLocked" class="space-y-6 disabled:opacity-60">
        <BaseCard>
          <template #header><h3 class="font-semibold text-heading">Feature display</h3></template>
          <div class="grid gap-4 md:grid-cols-2">
              <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
                <div class="font-medium text-heading">Invoice detail panel</div>
                <BaseSwitch v-model="form.show_payment_plan_panel_on_invoice_detail" />
              </div>
              <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
                <div class="font-medium text-heading">Invoice-create option</div>
                <BaseSwitch v-model="form.show_create_payment_plan_on_invoice_create" />
              </div>
          </div>
        </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Schedule defaults</h3></template>
        <BaseInputGrid>
          <BaseInputGroup label="Invoice relationship">
            <BaseSelectInput v-model="form.default_invoice_relationship" :options="form.allowed_invoice_relationship_modes.map((id) => ({ id, label: id === 'child' ? 'Child invoice of parent' : 'Independent invoice' }))" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Schedule mode">
            <BaseSelectInput v-model="form.default_schedule_mode" :options="form.allowed_schedule_modes.map((id) => ({ id, label: id === 'automatic' ? 'Automatic' : 'Manual' }))" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Default frequency">
            <BaseSelectInput v-model="form.default_frequency" :options="defaultFrequencyOptions" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup v-if="form.default_frequency === 'days'" label="Days between installments">
            <BaseInput v-model="form.default_frequency_interval_days" type="number" min="1" max="3650" step="1" />
          </BaseInputGroup>
          <BaseInputGroup label="Default installment count">
            <BaseInput v-model="form.default_installment_count" type="number" min="1" :max="form.maximum_installment_count" />
          </BaseInputGroup>
          <BaseInputGroup label="First due date">
            <BaseSelectInput v-model="form.default_first_due_date_rule" :options="[{ id: 'today', label: 'Today' }, { id: 'invoice_due_date', label: 'Original invoice due date' }, { id: 'days_after_confirmation', label: 'Days after confirmation' }, { id: 'days_after_invoice_date', label: 'Days after invoice date' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup v-if="form.default_first_due_date_rule.includes('days_after')" label="Number of days">
            <BaseInput v-model="form.default_first_due_date_days" type="number" min="0" />
          </BaseInputGroup>
          <BaseInputGroup label="Generated invoice status">
            <BaseSelectInput v-model="form.default_generated_invoice_status" :options="[{ id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
        </BaseInputGrid>
        <div class="mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
          <div>
            <div class="font-medium text-heading">Auto-distribute manual installments</div>
            <div class="text-sm text-muted">Prefill manual schedules with equal amounts. Amounts remain editable.</div>
          </div>
          <BaseSwitch v-model="form.auto_distribute_manual_installments" />
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Limits and validation</h3></template>
        <div class="space-y-5">
          <BaseInputGroup label="Allowed schedule modes">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox :model-value="form.allowed_schedule_modes.includes('automatic')" label="Automatic" @update:model-value="toggleScheduleMode('automatic')" />
              <BaseCheckbox :model-value="form.allowed_schedule_modes.includes('manual')" label="Manual" @update:model-value="toggleScheduleMode('manual')" />
            </div>
          </BaseInputGroup>
          <BaseInputGroup label="Allowed invoice relationships">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox :model-value="form.allowed_invoice_relationship_modes.includes('child')" label="Child invoice of parent" @update:model-value="toggleValue(form.allowed_invoice_relationship_modes, 'child')" />
              <BaseCheckbox :model-value="form.allowed_invoice_relationship_modes.includes('independent')" label="Independent invoice" @update:model-value="toggleValue(form.allowed_invoice_relationship_modes, 'independent')" />
            </div>
          </BaseInputGroup>
          <BaseInputGroup label="Allowed parent invoice statuses">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox
                v-for="option in parentInvoiceStatusOptions"
                :key="option.id"
                :model-value="form.allowed_parent_invoice_statuses.includes(option.id)"
                :label="option.label"
                @update:model-value="toggleParentInvoiceStatus(option.id)"
              />
            </div>
          </BaseInputGroup>
          <BaseInputGroup label="Allowed frequencies">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox v-for="option in frequencyOptions" :key="option.id" :model-value="form.allowed_frequencies.includes(option.id)" :label="option.label" @update:model-value="toggleFrequency(option.id)" />
            </div>
          </BaseInputGroup>
          <BaseInputGrid>
            <BaseInputGroup label="Maximum installments"><BaseInput v-model="form.maximum_installment_count" type="number" min="1" /></BaseInputGroup>
            <BaseInputGroup label="Overdue grace period (days)"><BaseInput v-model="form.overdue_grace_period_days" type="number" min="0" /></BaseInputGroup>
            <BaseInputGroup label="Minimum initial payment type"><BaseSelectInput v-model="form.minimum_down_payment_type" :options="[{ id: 'amount', label: 'Amount' }, { id: 'percentage', label: 'Percentage' }]" value-prop="id" label-key="label" /></BaseInputGroup>
            <BaseInputGroup label="Minimum initial payment"><BaseInput v-model="form.minimum_down_payment_value" type="number" min="0" :max="form.minimum_down_payment_type === 'percentage' ? 100 : undefined" :step="form.minimum_down_payment_type === 'percentage' ? '0.01' : paymentPlanAmountStep(paymentPlanCurrency())" /></BaseInputGroup>
          </BaseInputGrid>
          <BaseInputGroup label="Allowed interest types">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('none')" label="None" @update:model-value="toggleValue(form.allowed_interest_types, 'none')" />
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('percentage')" label="Percentage" @update:model-value="toggleValue(form.allowed_interest_types, 'percentage')" />
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('fixed')" label="Fixed amount" @update:model-value="toggleValue(form.allowed_interest_types, 'fixed')" />
            </div>
          </BaseInputGroup>
          <BaseInputGrid>
            <BaseInputGroup label="Default interest type"><BaseSelectInput v-model="form.default_interest_type" :options="form.allowed_interest_types.map((id) => ({ id, label: id === 'fixed' ? 'Fixed amount' : id.charAt(0).toUpperCase() + id.slice(1) }))" value-prop="id" label-key="label" /></BaseInputGroup>
            <BaseInputGroup label="Maximum interest percentage"><BaseInput v-model="form.maximum_interest_percentage" type="number" min="0" max="100" step="0.01" /></BaseInputGroup>
          </BaseInputGrid>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
            <div><div class="font-medium text-heading">Require initial payment</div><div class="text-sm text-muted">New plans must meet the configured minimum.</div></div>
            <BaseSwitch v-model="form.require_down_payment" />
          </div>
          <div class="rounded-lg border border-line-light p-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <div class="font-medium text-heading">Enable overdue penalties</div>
                <div class="text-sm text-muted">Create one linked charge after an installment passes its grace period.</div>
              </div>
              <BaseSwitch v-model="form.enable_overdue_penalties" />
            </div>
            <BaseInputGrid v-if="form.enable_overdue_penalties" class="mt-4">
              <BaseInputGroup label="Penalty type"><BaseSelectInput v-model="form.overdue_penalty_type" :options="[{ id: 'percentage', label: 'Percentage' }, { id: 'fixed', label: 'Fixed amount' }]" value-prop="id" label-key="label" /></BaseInputGroup>
              <BaseInputGroup v-if="form.overdue_penalty_type === 'percentage'" label="Penalty percentage"><BaseInput v-model="form.overdue_penalty_percentage" type="number" min="0" max="100" step="0.01" /></BaseInputGroup>
              <BaseInputGroup v-else label="Penalty amount"><BaseInput v-model="form.overdue_penalty_amount" type="number" min="0" :step="paymentPlanAmountStep(paymentPlanCurrency())" /></BaseInputGroup>
              <BaseInputGroup label="Maximum penalty amount per charge (0 = no limit)"><BaseInput v-model="form.overdue_penalty_max_amount" type="number" min="0" :step="paymentPlanAmountStep(paymentPlanCurrency())" /></BaseInputGroup>
              <BaseInputGroup label="Apply penalty to"><BaseSelectInput v-model="form.overdue_penalty_scope" :options="[{ id: 'per_installment', label: 'Each overdue installment' }, { id: 'remaining_balance', label: 'Remaining plan balance' }]" value-prop="id" label-key="label" /></BaseInputGroup>
              <BaseInputGroup label="Calculate penalty from"><BaseSelectInput v-model="form.overdue_penalty_basis" :options="[{ id: 'installment_total', label: 'Outstanding amount including interest' }, { id: 'principal_only', label: 'Outstanding principal only' }]" value-prop="id" label-key="label" /></BaseInputGroup>
              <BaseInputGroup label="Penalty invoice status"><BaseSelectInput v-model="form.penalty_invoice_status" :options="[{ id: 'sent', label: 'Send immediately' }, { id: 'draft', label: 'Create as draft for review' }]" value-prop="id" label-key="label" /></BaseInputGroup>
            </BaseInputGrid>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">References and notifications</h3></template>
        <div class="space-y-4">
          <BaseInputGroup label="Payment Plan reference format"><BaseInput v-model="form.payment_plan_reference_format" /></BaseInputGroup>
          <BaseInputGroup label="Installment invoice reference format"><BaseInput v-model="form.installment_invoice_reference_format" /></BaseInputGroup>
          <BaseInputGroup label="Generated invoice item name"><BaseTextarea v-model="form.generated_invoice_item_name_template" rows="2" /></BaseInputGroup>
          <BaseInputGrid>
            <BaseInputGroup label="Template source"><BaseSelectInput v-model="form.generated_invoice_template_source" :options="[{ id: 'parent', label: 'Parent invoice' }, { id: 'company_default', label: 'Company default' }]" value-prop="id" label-key="label" /></BaseInputGroup>
            <BaseInputGroup label="Attachment"><BaseSelectInput v-model="form.generated_invoice_attachment" :options="[{ id: 'none', label: 'No attachment' }, { id: 'pdf', label: 'Attach PDF' }]" value-prop="id" label-key="label" /></BaseInputGroup>
            <BaseInputGroup label="Generate before due date (days)"><BaseInput v-model="form.generate_invoices_before_due_days" type="number" min="0" /></BaseInputGroup>
          </BaseInputGrid>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
            <div><div class="font-medium text-heading">Automatically generate due invoices</div><div class="text-sm text-muted">Create upcoming installment invoices through the scheduler.</div></div>
            <BaseSwitch v-model="form.automatically_generate_due_invoices" />
          </div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
            <div><div class="font-medium text-heading">Email generated invoices</div><div class="text-sm text-muted">Send generated installment invoices automatically.</div></div>
            <BaseSwitch v-model="form.automatically_email_generated_invoices" />
          </div>
          <div class="rounded-lg border border-line-light p-4 space-y-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <div class="font-medium text-heading">Notify for penalty invoices</div>
                <div class="text-sm text-muted">
                  {{ form.penalty_invoice_status === 'draft' ? 'Delivery starts when the draft is released.' : 'Notify when a penalty invoice is issued.' }}
                </div>
              </div>
              <BaseSwitch v-model="form.penalty_invoice_auto_email" />
            </div>
            <BaseInputGrid v-if="form.penalty_invoice_auto_email">
              <BaseInputGroup label="Recipients">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox v-model="form.penalty_invoice_notify_customer" label="Customer" />
                  <BaseCheckbox v-model="form.penalty_invoice_notify_company_users" label="Company users" />
                </div>
              </BaseInputGroup>
              <BaseInputGroup label="Attachment">
                <BaseCheckbox v-model="form.penalty_invoice_attach_pdf" label="Attach PDF to customer email" />
              </BaseInputGroup>
            </BaseInputGrid>
          </div>
          <BaseInputGroup label="Generated invoice notes"><BaseTextarea v-model="form.generated_invoice_notes_template" rows="3" /></BaseInputGroup>
          <div class="rounded-lg border border-line-light p-4 space-y-4">
            <div class="flex items-center justify-between gap-4">
              <div><div class="font-medium text-heading">Before installment due date</div><div class="text-sm text-muted">Notify configured recipients before the contractual due date.</div></div>
              <BaseSwitch v-model="form.notify_before_installment_due" />
            </div>
            <BaseInputGrid v-if="form.notify_before_installment_due">
              <BaseInputGroup label="Days before due date"><BaseInput v-model="form.notify_before_installment_due_days" type="number" min="1" /></BaseInputGroup>
              <BaseInputGroup label="Recipients">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_before_installment_due_recipients.includes('customer')" label="Customer" @update:model-value="toggleValue(form.notify_before_installment_due_recipients, 'customer')" />
                  <BaseCheckbox :model-value="form.notify_before_installment_due_recipients.includes('company_users')" label="Company users" @update:model-value="toggleValue(form.notify_before_installment_due_recipients, 'company_users')" />
                </div>
              </BaseInputGroup>
              <BaseInputGroup label="Channels">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_before_installment_due_channels.includes('email')" label="Email" @update:model-value="toggleValue(form.notify_before_installment_due_channels, 'email')" />
                  <BaseCheckbox :model-value="form.notify_before_installment_due_channels.includes('in_app')" label="In-app" @update:model-value="toggleValue(form.notify_before_installment_due_channels, 'in_app')" />
                </div>
              </BaseInputGroup>
            </BaseInputGrid>
          </div>
          <div class="rounded-lg border border-line-light p-4 space-y-4">
            <div class="flex items-center justify-between gap-4">
              <div><div class="font-medium text-heading">When an installment invoice is generated</div><div class="text-sm text-muted">Notify recipients after a generated invoice is created.</div></div>
              <BaseSwitch v-model="form.notify_when_installment_invoice_generated" />
            </div>
            <BaseInputGrid v-if="form.notify_when_installment_invoice_generated">
              <BaseInputGroup label="Recipients">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_recipients.includes('customer')" label="Customer" @update:model-value="toggleValue(form.notify_when_installment_invoice_generated_recipients, 'customer')" />
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_recipients.includes('company_users')" label="Company users" @update:model-value="toggleValue(form.notify_when_installment_invoice_generated_recipients, 'company_users')" />
                </div>
              </BaseInputGroup>
              <BaseInputGroup label="Channels">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_channels.includes('email')" label="Email" @update:model-value="toggleValue(form.notify_when_installment_invoice_generated_channels, 'email')" />
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_channels.includes('in_app')" label="In-app" @update:model-value="toggleValue(form.notify_when_installment_invoice_generated_channels, 'in_app')" />
                </div>
              </BaseInputGroup>
            </BaseInputGrid>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Customer portal and lifecycle</h3></template>
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show Payment Plans</div><div class="text-sm text-muted">Expose eligible plan summaries to the customer portal.</div></div><BaseSwitch v-model="form.show_payment_plans_in_customer_portal" /></div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show future installments</div><div class="text-sm text-muted">Show installments that are not yet due.</div></div><BaseSwitch v-model="form.show_future_installments_in_customer_portal" /></div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow generated-invoice downloads</div><div class="text-sm text-muted">Let customers download installments issued as invoices.</div></div><BaseSwitch v-model="form.allow_customer_download_generated_invoices" /></div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show interest and initial-payment breakdown</div><div class="text-sm text-muted">Show source-invoice paid, initial-payment, and interest amounts in the portal.</div></div><BaseSwitch v-model="form.show_interest_down_payment_breakdown" /></div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow editing active plans</div><div class="text-sm text-muted">Recorded collections still lock unsafe changes.</div></div><BaseSwitch v-model="form.allow_editing_active_plans" /></div>
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow cancelling active plans</div><div class="text-sm text-muted">Plans with collected installments remain protected.</div></div><BaseSwitch v-model="form.allow_cancelling_active_plans" /></div>
        </div>
      </BaseCard>
      </fieldset>

      <div class="flex justify-end">
        <BaseButton type="submit" variant="primary" :loading="saving" :disabled="saving">Save settings</BaseButton>
      </div>
    </form>
  </div>
</template>
