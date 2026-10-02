<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { paymentPlanApi } from '../services/api'
import { setPaymentPlanSettings } from '../runtime'
import type { PaymentPlanFrequency, PaymentPlanSettings } from '../types'

const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const saved = ref(false)

const form = reactive<PaymentPlanSettings>({
  enable_payment_plans: true,
  default_invoice_relationship: 'child',
  default_schedule_mode: 'automatic',
  auto_distribute_manual_installments: true,
  allowed_schedule_modes: ['automatic', 'manual'],
  allowed_invoice_relationship_modes: ['child', 'independent'],
  allowed_interest_types: ['none', 'percentage', 'fixed'],
  allowed_frequencies: ['weekly', 'biweekly', 'monthly', 'quarterly'],
  default_frequency: 'monthly',
  default_installment_count: 12,
  default_first_due_date_rule: 'invoice_due_date',
  default_first_due_date_days: 0,
  default_interest_type: 'none',
  maximum_interest_percentage: 100,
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
]

const defaultFrequencyOptions = computed(() =>
  frequencyOptions.filter((option) => form.allowed_frequencies.includes(option.id)),
)

function toggleFrequency(frequency: PaymentPlanFrequency): void {
  const index = form.allowed_frequencies.indexOf(frequency)
  if (index >= 0) {
    if (form.allowed_frequencies.length === 1) return
    form.allowed_frequencies.splice(index, 1)
  } else {
    form.allowed_frequencies.push(frequency)
  }

  if (!form.allowed_frequencies.includes(form.default_frequency)) {
    form.default_frequency = form.allowed_frequencies[0]
  }
}

function toggleParentStatus(status: 'SENT' | 'VIEWED' | 'PARTIALLY_PAID'): void {
  const index = form.allowed_parent_invoice_statuses.indexOf(status)
  if (index >= 0) {
    if (form.allowed_parent_invoice_statuses.length === 1) return
    form.allowed_parent_invoice_statuses.splice(index, 1)
  } else {
    form.allowed_parent_invoice_statuses.push(status)
  }
}

function toggleValue<T>(values: T[], value: T, fallback: T[]): void {
  const index = values.indexOf(value)

  if (index >= 0) {
    if (values.length === 1) return
    values.splice(index, 1)
  } else {
    values.push(value)
  }

  if (values.length === 0) values.push(...fallback)
}

function toggleScheduleMode(mode: 'automatic' | 'manual'): void {
  toggleValue(form.allowed_schedule_modes, mode, ['automatic', 'manual'])
  if (!form.allowed_schedule_modes.includes(form.default_schedule_mode)) {
    form.default_schedule_mode = form.allowed_schedule_modes[0]
  }
}

function toggleRelationshipMode(mode: 'child' | 'independent'): void {
  toggleValue(form.allowed_invoice_relationship_modes, mode, ['child', 'independent'])
  if (!form.allowed_invoice_relationship_modes.includes(form.default_invoice_relationship)) {
    form.default_invoice_relationship = form.allowed_invoice_relationship_modes[0]
  }
}

function toggleInterestType(type: 'none' | 'percentage' | 'fixed'): void {
  toggleValue(form.allowed_interest_types, type, ['none', 'percentage', 'fixed'])
  if (!form.allowed_interest_types.includes(form.default_interest_type)) {
    form.default_interest_type = form.allowed_interest_types[0]
  }
}

function toggleNotificationRecipient(
  values: Array<'customer' | 'company_users'>,
  value: 'customer' | 'company_users',
): void {
  toggleValue(values, value, ['customer'])
}

function toggleNotificationChannel(
  values: Array<'email' | 'in_app'>,
  value: 'email' | 'in_app',
): void {
  toggleValue(values, value, ['email'])
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const settings = await paymentPlanApi.getSettings()
    Object.assign(form, settings)
    setPaymentPlanSettings(settings)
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
        Configure defaults, validation limits, references, and invoice automation for this company.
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
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4">
            <div>
              <div class="font-medium text-heading">Enable Payment Plans</div>
              <div class="text-sm text-muted">Controls whether this company may create new plans.</div>
            </div>
            <BaseSwitch v-model="form.enable_payment_plans" />
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <div class="flex items-center justify-between rounded-lg border border-line-light p-4">
              <div class="font-medium text-heading">Invoice detail panel</div>
              <BaseSwitch v-model="form.show_payment_plan_panel_on_invoice_detail" />
            </div>
            <div class="flex items-center justify-between rounded-lg border border-line-light p-4">
              <div class="font-medium text-heading">Invoice-create option</div>
              <BaseSwitch v-model="form.show_create_payment_plan_on_invoice_create" />
            </div>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Defaults</h3></template>
        <BaseInputGrid>
          <BaseInputGroup label="Invoice relationship">
            <BaseSelectInput v-model="form.default_invoice_relationship" :options="[{ id: 'child', label: 'Child invoice of parent' }, { id: 'independent', label: 'Independent invoice' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Schedule mode">
            <BaseSelectInput v-model="form.default_schedule_mode" :options="form.allowed_schedule_modes.map((id) => ({ id, label: id === 'automatic' ? 'Automatic' : 'Manual' }))" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Default frequency">
            <BaseSelectInput v-model="form.default_frequency" :options="defaultFrequencyOptions" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="First due date">
            <BaseSelectInput v-model="form.default_first_due_date_rule" :options="[{ id: 'today', label: 'Today' }, { id: 'invoice_due_date', label: 'Original invoice due date' }, { id: 'days_after_confirmation', label: 'Days after confirmation' }, { id: 'days_after_invoice_date', label: 'Days after invoice date' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup v-if="form.default_first_due_date_rule.includes('days_after')" label="Number of days">
            <BaseInput v-model="form.default_first_due_date_days" type="number" min="0" />
          </BaseInputGroup>
          <BaseInputGroup label="Interest type">
            <BaseSelectInput v-model="form.default_interest_type" :options="form.allowed_interest_types.map((id) => ({ id, label: id === 'none' ? 'None' : id === 'percentage' ? 'Percentage' : 'Fixed amount' }))" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Generated invoice status">
            <BaseSelectInput v-model="form.default_generated_invoice_status" :options="[{ id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Default installment count">
            <BaseInput v-model="form.default_installment_count" type="number" min="1" :max="form.maximum_installment_count" />
          </BaseInputGroup>
        </BaseInputGrid>
        <div class="mt-5 flex items-center justify-between rounded-lg border border-line-light p-4">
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
              <BaseCheckbox :model-value="form.allowed_invoice_relationship_modes.includes('child')" label="Child invoice of parent" @update:model-value="toggleRelationshipMode('child')" />
              <BaseCheckbox :model-value="form.allowed_invoice_relationship_modes.includes('independent')" label="Independent invoice" @update:model-value="toggleRelationshipMode('independent')" />
            </div>
          </BaseInputGroup>
          <BaseInputGroup label="Allowed interest types">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('none')" label="None" @update:model-value="toggleInterestType('none')" />
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('percentage')" label="Percentage" @update:model-value="toggleInterestType('percentage')" />
              <BaseCheckbox :model-value="form.allowed_interest_types.includes('fixed')" label="Fixed amount" @update:model-value="toggleInterestType('fixed')" />
            </div>
          </BaseInputGroup>
          <BaseInputGroup label="Allowed frequencies">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox v-for="option in frequencyOptions" :key="option.id" :model-value="form.allowed_frequencies.includes(option.id)" :label="option.label" @update:model-value="toggleFrequency(option.id)" />
            </div>
          </BaseInputGroup>
          <BaseInputGrid>
            <BaseInputGroup label="Maximum interest (%)"><BaseInput v-model="form.maximum_interest_percentage" type="number" min="0" max="100" step="0.01" /></BaseInputGroup>
            <BaseInputGroup label="Maximum installments"><BaseInput v-model="form.maximum_installment_count" type="number" min="1" /></BaseInputGroup>
            <BaseInputGroup label="Overdue grace period (days)"><BaseInput v-model="form.overdue_grace_period_days" type="number" min="0" /></BaseInputGroup>
            <BaseInputGroup label="Minimum down payment type"><BaseSelectInput v-model="form.minimum_down_payment_type" :options="[{ id: 'amount', label: 'Amount' }, { id: 'percentage', label: 'Percentage' }]" value-prop="id" label-key="label" /></BaseInputGroup>
            <BaseInputGroup label="Minimum down payment"><BaseInput v-model="form.minimum_down_payment_value" type="number" min="0" :max="form.minimum_down_payment_type === 'percentage' ? 100 : undefined" step="0.01" /></BaseInputGroup>
          </BaseInputGrid>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4">
            <div><div class="font-medium text-heading">Require down payment</div><div class="text-sm text-muted">New plans must meet the configured minimum.</div></div>
            <BaseSwitch v-model="form.require_down_payment" />
          </div>
          <BaseInputGroup label="Allowed parent invoice statuses">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox :model-value="form.allowed_parent_invoice_statuses.includes('SENT')" label="Sent" @update:model-value="toggleParentStatus('SENT')" />
              <BaseCheckbox :model-value="form.allowed_parent_invoice_statuses.includes('VIEWED')" label="Viewed" @update:model-value="toggleParentStatus('VIEWED')" />
              <BaseCheckbox :model-value="form.allowed_parent_invoice_statuses.includes('PARTIALLY_PAID')" label="Partially paid" @update:model-value="toggleParentStatus('PARTIALLY_PAID')" />
            </div>
          </BaseInputGroup>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">References and invoice content</h3></template>
        <div class="space-y-4">
          <BaseInputGroup label="Payment Plan reference format"><BaseInput v-model="form.payment_plan_reference_format" /></BaseInputGroup>
          <BaseInputGroup label="Installment invoice reference format"><BaseInput v-model="form.installment_invoice_reference_format" /></BaseInputGroup>
          <BaseInputGroup label="Generated invoice item name"><BaseTextarea v-model="form.generated_invoice_item_name_template" rows="2" /></BaseInputGroup>
          <p class="text-xs text-muted">Invoice numbers continue to use InvoiceShelf's standard sequence.</p>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Generated invoice delivery</h3></template>
        <div class="space-y-4">
          <BaseInputGrid>
            <BaseInputGroup label="Template source">
              <BaseSelectInput v-model="form.generated_invoice_template_source" :options="[{ id: 'parent', label: 'Inherit parent invoice' }, { id: 'company_default', label: 'Company default' }]" value-prop="id" label-key="label" />
            </BaseInputGroup>
            <BaseInputGroup label="Attachment">
              <BaseSelectInput v-model="form.generated_invoice_attachment" :options="[{ id: 'none', label: 'No attachment' }, { id: 'pdf', label: 'Attach PDF' }]" value-prop="id" label-key="label" />
            </BaseInputGroup>
          </BaseInputGrid>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4">
            <div><div class="font-medium text-heading">Automatically email generated invoices</div><div class="text-sm text-muted">Sending remains separate from the invoice status.</div></div>
            <BaseSwitch v-model="form.automatically_email_generated_invoices" />
          </div>
          <BaseInputGroup label="Generated invoice notes template">
            <BaseTextarea v-model="form.generated_invoice_notes_template" rows="3" />
          </BaseInputGroup>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Notifications</h3></template>
        <div class="space-y-5">
          <div class="rounded-lg border border-line-light p-4 space-y-4">
            <div class="flex items-center justify-between">
              <div><div class="font-medium text-heading">Before installment due date</div><div class="text-sm text-muted">Notify configured recipients before the contractual due date.</div></div>
              <BaseSwitch v-model="form.notify_before_installment_due" />
            </div>
            <BaseInputGrid v-if="form.notify_before_installment_due">
              <BaseInputGroup label="Days before due date"><BaseInput v-model="form.notify_before_installment_due_days" type="number" min="1" /></BaseInputGroup>
              <BaseInputGroup label="Recipients">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_before_installment_due_recipients.includes('customer')" label="Customer" @update:model-value="toggleNotificationRecipient(form.notify_before_installment_due_recipients, 'customer')" />
                  <BaseCheckbox :model-value="form.notify_before_installment_due_recipients.includes('company_users')" label="Company users" @update:model-value="toggleNotificationRecipient(form.notify_before_installment_due_recipients, 'company_users')" />
                </div>
              </BaseInputGroup>
              <BaseInputGroup label="Channels">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_before_installment_due_channels.includes('email')" label="Email" @update:model-value="toggleNotificationChannel(form.notify_before_installment_due_channels, 'email')" />
                  <BaseCheckbox :model-value="form.notify_before_installment_due_channels.includes('in_app')" label="In-app" @update:model-value="toggleNotificationChannel(form.notify_before_installment_due_channels, 'in_app')" />
                </div>
              </BaseInputGroup>
            </BaseInputGrid>
          </div>
          <div class="rounded-lg border border-line-light p-4 space-y-4">
            <div class="flex items-center justify-between">
              <div><div class="font-medium text-heading">When an installment invoice is generated</div><div class="text-sm text-muted">Notify configured recipients after invoice creation succeeds.</div></div>
              <BaseSwitch v-model="form.notify_when_installment_invoice_generated" />
            </div>
            <BaseInputGrid v-if="form.notify_when_installment_invoice_generated">
              <BaseInputGroup label="Recipients">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_recipients.includes('customer')" label="Customer" @update:model-value="toggleNotificationRecipient(form.notify_when_installment_invoice_generated_recipients, 'customer')" />
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_recipients.includes('company_users')" label="Company users" @update:model-value="toggleNotificationRecipient(form.notify_when_installment_invoice_generated_recipients, 'company_users')" />
                </div>
              </BaseInputGroup>
              <BaseInputGroup label="Channels">
                <div class="flex flex-wrap gap-4">
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_channels.includes('email')" label="Email" @update:model-value="toggleNotificationChannel(form.notify_when_installment_invoice_generated_channels, 'email')" />
                  <BaseCheckbox :model-value="form.notify_when_installment_invoice_generated_channels.includes('in_app')" label="In-app" @update:model-value="toggleNotificationChannel(form.notify_when_installment_invoice_generated_channels, 'in_app')" />
                </div>
              </BaseInputGroup>
            </BaseInputGrid>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Customer portal</h3></template>
        <div class="space-y-4">
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show Payment Plans</div><div class="text-sm text-muted">Expose eligible plan summaries to the customer portal.</div></div><BaseSwitch v-model="form.show_payment_plans_in_customer_portal" /></div>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show future installments</div><div class="text-sm text-muted">Show scheduled installments that do not yet have invoices.</div></div><BaseSwitch v-model="form.show_future_installments_in_customer_portal" /></div>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow invoice downloads</div><div class="text-sm text-muted">Allow customers to download generated installment invoices.</div></div><BaseSwitch v-model="form.allow_customer_download_generated_invoices" /></div>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Show financial breakdown</div><div class="text-sm text-muted">Show interest and down-payment amounts in the portal.</div></div><BaseSwitch v-model="form.show_interest_down_payment_breakdown" /></div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Automation and lifecycle</h3></template>
        <div class="space-y-4">
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Automatically generate due invoices</div><div class="text-sm text-muted">The scheduler creates eligible installment invoices.</div></div><BaseSwitch v-model="form.automatically_generate_due_invoices" /></div>
          <BaseInputGroup label="Generate before due date (days)"><BaseInput v-model="form.generate_invoices_before_due_days" type="number" min="0" /></BaseInputGroup>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow editing active plans</div><div class="text-sm text-muted">Financial activity still locks unsafe changes.</div></div><BaseSwitch v-model="form.allow_editing_active_plans" /></div>
          <div class="flex items-center justify-between rounded-lg border border-line-light p-4"><div><div class="font-medium text-heading">Allow cancelling active plans</div><div class="text-sm text-muted">Plans with financial activity remain protected.</div></div><BaseSwitch v-model="form.allow_cancelling_active_plans" /></div>
        </div>
      </BaseCard>

      <div class="flex justify-end">
        <BaseButton type="submit" variant="primary" :loading="saving" :disabled="saving">Save settings</BaseButton>
      </div>
    </form>
  </div>
</template>
