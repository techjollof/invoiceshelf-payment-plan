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
  default_invoice_relationship: 'child',
  default_schedule_mode: 'automatic',
  allowed_frequencies: ['weekly', 'biweekly', 'monthly', 'quarterly'],
  default_frequency: 'monthly',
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
        <template #header><h3 class="font-semibold text-heading">Defaults</h3></template>
        <BaseInputGrid>
          <BaseInputGroup label="Invoice relationship">
            <BaseSelectInput v-model="form.default_invoice_relationship" :options="[{ id: 'child', label: 'Child invoice of parent' }, { id: 'independent', label: 'Independent invoice' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Schedule mode">
            <BaseSelectInput v-model="form.default_schedule_mode" :options="[{ id: 'automatic', label: 'Automatic' }, { id: 'manual', label: 'Manual' }]" value-prop="id" label-key="label" />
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
            <BaseSelectInput v-model="form.default_interest_type" :options="[{ id: 'none', label: 'None' }, { id: 'percentage', label: 'Percentage' }, { id: 'fixed', label: 'Fixed amount' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
          <BaseInputGroup label="Generated invoice status">
            <BaseSelectInput v-model="form.default_generated_invoice_status" :options="[{ id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }]" value-prop="id" label-key="label" />
          </BaseInputGroup>
        </BaseInputGrid>
      </BaseCard>

      <BaseCard>
        <template #header><h3 class="font-semibold text-heading">Limits and validation</h3></template>
        <div class="space-y-5">
          <BaseInputGroup label="Allowed frequencies">
            <div class="flex flex-wrap gap-4">
              <BaseCheckbox v-for="option in frequencyOptions" :key="option.id" :model-value="form.allowed_frequencies.includes(option.id)" :label="option.label" @update:model-value="toggleFrequency(option.id)" />
            </div>
          </BaseInputGroup>
          <BaseInputGrid>
            <BaseInputGroup label="Maximum interest (%)"><BaseInput v-model="form.maximum_interest_percentage" type="number" min="0" max="100" step="0.01" /></BaseInputGroup>
            <BaseInputGroup label="Maximum installments"><BaseInput v-model="form.maximum_installment_count" type="number" min="1" /></BaseInputGroup>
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
