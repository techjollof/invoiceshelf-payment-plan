<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  loadPaymentPlanCurrency,
  paymentPlanCurrency,
  paymentPlanRoute,
  paymentPlanRouter,
  setPaymentPlanSettings,
} from '../runtime'
import { usePaymentPlanStore } from '../stores/payment-plan'
import { paymentPlanApi } from '../services/api'
import type { PaymentPlan, PaymentPlanSettings } from '../types'
import {
  formatPaymentPlanMoney,
  fromPaymentPlanMinorUnits,
  paymentPlanAmountStep,
  toPaymentPlanMinorUnits,
} from '../utils/money'

type Frequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'days'
type InvoiceGenerationMode = 'child' | 'independent'

const route = computed(() => paymentPlanRoute())
const router = paymentPlanRouter()
const store = usePaymentPlanStore()

const planId = computed(() => Number(route.value.params.id))
const plan = ref<PaymentPlan | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const settings = ref<PaymentPlanSettings | null>(null)
const hydrating = ref(true)
const manualScheduleAutoManaged = ref(true)

const form = reactive({
  reference: '',
  original_amount: 0,
  down_payment_amount: '0',
  interest_type: 'none' as 'none' | 'percentage' | 'fixed',
  interest_rate: '0',
  interest_amount: '0',
  schedule_type: 'automatic' as 'automatic' | 'manual',
  invoice_generation_mode: 'child' as InvoiceGenerationMode,
  installment_count: 12,
  frequency: 'monthly' as Frequency,
  frequency_interval_days: 30,
  first_due_date: getDefaultFirstDueDate(),
})

const manualInstallments = ref<Array<{ due_date: string; amount: string }>>([])
const installmentCount = computed(() => toCount(form.installment_count))
const alreadyPaidAmount = computed(() => plan.value?.already_paid_amount ?? 0)
const planCurrency = computed(() => plan.value?.original_invoice?.currency ?? paymentPlanCurrency())
const downPaymentAmountMinor = computed(() =>
  toPaymentPlanMinorUnits(form.down_payment_amount, planCurrency.value),
)
const financedBalance = computed(() => plan.value?.plan_principal_amount ?? 0)
const interestAmount = computed(() => {
  if (form.interest_type === 'percentage') {
    return Math.round((financedBalance.value * parsePercentage(form.interest_rate)) / 100)
  }

  return form.interest_type === 'fixed'
    ? toPaymentPlanMinorUnits(form.interest_amount, planCurrency.value)
    : 0
})
const financedTotal = computed(() => financedBalance.value + interestAmount.value)
const manualScheduleTotal = computed(() =>
  manualInstallments.value.reduce(
    (total, installment) => total + toPaymentPlanMinorUnits(installment.amount, planCurrency.value),
    0,
  ),
)
const manualRemainingBalance = computed(() => financedTotal.value - manualScheduleTotal.value)
const automaticInstallmentAmount = computed(() => {
  const remainingCount = installmentCount.value - (downPaymentAmountMinor.value > 0 ? 1 : 0)
  const remainingAmount = financedTotal.value - downPaymentAmountMinor.value

  return remainingCount > 0 ? Math.round(remainingAmount / remainingCount) : 0
})
const frequencyIntervalValid = computed(() =>
  form.frequency !== 'days'
  || (
    Number.isInteger(Number(form.frequency_interval_days))
    && Number(form.frequency_interval_days) >= 1
    && Number(form.frequency_interval_days) <= 3650
  ),
)

const allFrequencyOptions: Array<{ id: Frequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'days', label: 'Every N days' },
]
const allInvoiceRelationshipOptions: Array<{ id: InvoiceGenerationMode; label: string }> = [
  { id: 'child', label: 'Child invoice of parent' },
  { id: 'independent', label: 'Independent invoice' },
]
const frequencyOptions = computed(() => {
  const allowed = settings.value?.allowed_frequencies ?? allFrequencyOptions.map((option) => option.id)

  return allFrequencyOptions.filter(
    (option) => allowed.includes(option.id) || option.id === form.frequency,
  )
})
const invoiceRelationshipOptions = computed(() => {
  const allowed = settings.value?.allowed_invoice_relationship_modes
    ?? allInvoiceRelationshipOptions.map((option) => option.id)

  return allInvoiceRelationshipOptions.filter(
    (option) => allowed.includes(option.id) || option.id === form.invoice_generation_mode,
  )
})
const scheduleModeOptions = computed(
  () => settings.value?.allowed_schedule_modes ?? ['automatic', 'manual'],
)
const interestTypeOptions = computed(
  () => settings.value?.allowed_interest_types ?? ['none', 'percentage', 'fixed'],
)
const maximumInterestPercentage = computed(() =>
  Math.max(
    settings.value?.maximum_interest_percentage ?? 100,
    form.interest_type === 'percentage' ? parsePercentage(form.interest_rate) : 0,
  ),
)
const maximumInstallmentCount = computed(() =>
  Math.max(
    settings.value?.maximum_installment_count ?? 36,
    toCount(form.installment_count),
  ),
)

async function loadPlan(): Promise<void> {
  loading.value = true
  error.value = null

  try {
    const currentPlan = await store.fetchPlan(planId.value)
    plan.value = currentPlan

    if (currentPlan) {
      form.reference = currentPlan.reference
      form.original_amount = currentPlan.original_amount
      form.down_payment_amount = fromPaymentPlanMinorUnits(
        currentPlan.down_payment_amount,
        planCurrency.value,
      )
      form.interest_type = currentPlan.interest_type
      form.interest_rate = String(currentPlan.interest_rate / 100)
      form.interest_amount = fromPaymentPlanMinorUnits(
        currentPlan.interest_amount,
        planCurrency.value,
      )
      form.schedule_type = currentPlan.schedule_type
      form.invoice_generation_mode = currentPlan.invoice_generation_mode
      form.installment_count = currentPlan.installment_count
      form.frequency = (currentPlan.frequency as typeof form.frequency) || 'monthly'
      form.frequency_interval_days = currentPlan.frequency_interval_days ?? 30
      form.first_due_date = currentPlan.first_due_date || getDefaultFirstDueDate()
      manualInstallments.value = (currentPlan.installments || []).map((installment) => ({
        due_date: installment.due_date,
        amount: fromPaymentPlanMinorUnits(installment.amount, planCurrency.value),
      }))
      manualScheduleAutoManaged.value = true
    }
  } catch (loadError: any) {
    error.value = loadError.response?.data?.message || 'Failed to load payment plan'
  } finally {
    hydrating.value = false
    loading.value = false
  }
}

function formatMoney(amount: number): string {
  return formatPaymentPlanMoney(amount, planCurrency.value)
}

function parsePercentage(rate: string | number): number {
  const parsed = Number(String(rate || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? parsed : 0
}

function toCount(value: string | number): number {
  const parsed = Number(value || 0)

  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getDefaultFirstDueDate(): string {
  const date = new Date()
  date.setMonth(date.getMonth() + 1, 1)

  return formatDateInput(date)
}

function getManualDueDate(index: number): string {
  const date = new Date(`${form.first_due_date}T00:00:00`)

  if (form.frequency === 'weekly') date.setDate(date.getDate() + index * 7)
  if (form.frequency === 'biweekly') date.setDate(date.getDate() + index * 14)
  if (form.frequency === 'monthly') date.setMonth(date.getMonth() + index)
  if (form.frequency === 'quarterly') date.setMonth(date.getMonth() + index * 3)
  if (form.frequency === 'days') {
    date.setDate(date.getDate() + index * Math.max(1, Number(form.frequency_interval_days) || 1))
  }

  return formatDateInput(date)
}

function manualRowMaximum(index: number): string {
  const currentAmount = toPaymentPlanMinorUnits(
    manualInstallments.value[index]?.amount || 0,
    planCurrency.value,
  )
  const otherRowsTotal = manualScheduleTotal.value - currentAmount

  return fromPaymentPlanMinorUnits(
    Math.max(0, financedTotal.value - otherRowsTotal),
    planCurrency.value,
  )
}

function distributeManualInstallments(): void {
  const count = installmentCount.value
  if (count === 0) {
    return
  }

  const initialPayment = Math.min(downPaymentAmountMinor.value, financedTotal.value)
  const remainingCount = initialPayment > 0 ? count - 1 : count
  const remainingAmount = financedTotal.value - initialPayment
  const baseAmount = remainingCount > 0 ? Math.floor(remainingAmount / remainingCount) : 0
  let allocated = initialPayment

  manualInstallments.value.forEach((installment, index) => {
    const amount = index === 0 && initialPayment > 0
      ? initialPayment
      : index === count - 1
        ? financedTotal.value - allocated
        : baseAmount

    installment.amount = fromPaymentPlanMinorUnits(amount, planCurrency.value)
    if (!(index === 0 && initialPayment > 0)) {
      allocated += amount
    }
  })
}

function syncManualInstallments(distribute = false, resetDates = false): void {
  const count = installmentCount.value

  while (manualInstallments.value.length < count) {
    manualInstallments.value.push({
      due_date: getManualDueDate(manualInstallments.value.length),
      amount: '0',
    })
  }

  manualInstallments.value.splice(count)

  if (resetDates) {
    manualInstallments.value.forEach((installment, index) => {
      installment.due_date = getManualDueDate(index)
    })
  }

  if (distribute) {
    distributeManualInstallments()
  }
}

function markManualScheduleCustom(): void {
  if (!hydrating.value) {
    manualScheduleAutoManaged.value = false
  }
}

async function submit(): Promise<void> {
  if (!plan.value) return

  if (!frequencyIntervalValid.value) {
    error.value = 'Days frequency requires an interval between 1 and 3650 days.'

    return
  }

  loading.value = true
  error.value = null

  try {
    const firstDueDate = form.schedule_type === 'manual'
      ? manualInstallments.value[0]?.due_date || form.first_due_date
      : form.first_due_date

    await store.updatePlan(planId.value, {
      reference: form.reference,
      down_payment_amount: toPaymentPlanMinorUnits(
        form.down_payment_amount,
        planCurrency.value,
      ),
      interest_type: form.interest_type,
      interest_rate: form.interest_type === 'percentage' ? Math.round(parsePercentage(form.interest_rate) * 100) : 0,
      interest_amount: form.interest_type === 'fixed'
        ? toPaymentPlanMinorUnits(form.interest_amount, planCurrency.value)
        : 0,
      schedule_type: form.schedule_type,
      invoice_generation_mode: form.invoice_generation_mode,
      installment_count: installmentCount.value,
      frequency: form.frequency,
      frequency_interval_days: form.frequency === 'days'
        ? Math.max(1, Math.trunc(Number(form.frequency_interval_days) || 1))
        : undefined,
      first_due_date: firstDueDate,
      installments: form.schedule_type === 'manual'
        ? manualInstallments.value.map((installment) => ({
          due_date: installment.due_date,
          amount: toPaymentPlanMinorUnits(installment.amount, planCurrency.value),
        }))
        : undefined,
    })
    router.push(`/admin/modules/payment-plan/${planId.value}`)
  } catch (submitError: any) {
    error.value = submitError.response?.data?.message || 'Failed to update payment plan'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    settings.value = await paymentPlanApi.getSettings()
    setPaymentPlanSettings(settings.value)
  } catch {
    // Existing plan values remain editable when settings cannot be loaded.
  }

  await Promise.all([loadPaymentPlanCurrency(), loadPlan()])
})

watch(
  () => [form.schedule_type, form.installment_count] as const,
  ([scheduleType, count]) => {
    if (hydrating.value || scheduleType !== 'manual') {
      return
    }

    manualScheduleAutoManaged.value = true
    form.installment_count = toCount(count)
    syncManualInstallments(true, true)
  },
)

watch(
  () => form.frequency,
  (frequency) => {
    if (
      frequency === 'days'
      && (!form.frequency_interval_days
        || form.frequency_interval_days < 1
        || form.frequency_interval_days > 3650)
    ) {
      form.frequency_interval_days = settings.value?.default_frequency_interval_days ?? 30
    }
  },
)

watch(
  () => [form.frequency, form.frequency_interval_days, form.first_due_date] as const,
  () => {
    if (hydrating.value || form.schedule_type !== 'manual') {
      return
    }

    syncManualInstallments(manualScheduleAutoManaged.value, true)
  },
)

watch(
  () => [
    form.down_payment_amount,
    form.interest_type,
    form.interest_rate,
    form.interest_amount,
    financedTotal.value,
  ],
  () => {
    if (hydrating.value || form.schedule_type !== 'manual' || !manualScheduleAutoManaged.value) {
      return
    }

    syncManualInstallments(true)
  },
)
</script>

<template>
  <BasePage class="mx-auto w-full max-w-5xl">
    <BasePageHeader title="Edit Payment Plan">
      <BaseBreadcrumb>
        <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
      <BaseBreadcrumbItem title="Payment Plans" to="/admin/modules/payment-plan" />
        <BaseBreadcrumbItem title="Edit" to="#" active />
      </BaseBreadcrumb>
    </BasePageHeader>

    <BaseErrorAlert v-if="error" class="mt-5" :errors="[error]" />

    <BaseCard v-if="plan" class="mt-5">
      <template #header>
        <h2 class="text-base font-semibold text-heading">
          {{ plan.reference }}
          <span class="font-normal text-muted">({{ plan.status }})</span>
        </h2>
      </template>

      <div class="space-y-6">
        <div
          v-if="!plan.actions.edit"
          class="rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
        >
          This plan cannot be modified because its state or financial history is locked.
        </div>

        <BaseInputGroup label="Reference" required>
          <BaseInput v-model="form.reference" :disabled="!plan.actions.edit" />
        </BaseInputGroup>

        <BaseInputGrid v-if="plan.actions.edit">
          <BaseInputGroup label="Original amount">
            <BaseInput :model-value="formatMoney(form.original_amount)" disabled />
          </BaseInputGroup>
          <BaseInputGroup label="Already paid on source invoice">
            <BaseInput :model-value="formatMoney(alreadyPaidAmount)" disabled />
          </BaseInputGroup>
          <BaseInputGroup label="Additional down payment" required>
            <BaseInput
              v-model="form.down_payment_amount"
              type="number"
              min="0"
              :max="fromPaymentPlanMinorUnits(financedBalance, planCurrency)"
              :step="paymentPlanAmountStep(planCurrency)"
            />
          </BaseInputGroup>
        </BaseInputGrid>

        <section v-if="plan.actions.edit" class="space-y-4 border-t border-line-default pt-6">
          <h3 class="text-base font-semibold text-heading">Interest</h3>
          <BaseRadio v-if="interestTypeOptions.includes('none')" id="edit-interest-none" v-model="form.interest_type" name="interest" value="none" label="None" />
          <div class="flex flex-wrap items-end gap-3">
            <BaseRadio
              v-if="interestTypeOptions.includes('percentage')"
              id="edit-interest-percentage"
              v-model="form.interest_type"
              name="interest"
              value="percentage"
              label="Percentage"
            />
            <BaseInputGroup v-if="form.interest_type === 'percentage'" label="Rate (%)">
              <BaseInput
                v-model="form.interest_rate"
                type="number"
                min="0"
                :max="maximumInterestPercentage"
                step="0.01"
                inline-addon="%"
              />
            </BaseInputGroup>
          </div>
          <div class="flex flex-wrap items-end gap-3">
            <BaseRadio
              v-if="interestTypeOptions.includes('fixed')"
              id="edit-interest-fixed"
              v-model="form.interest_type"
              name="interest"
              value="fixed"
              label="Fixed amount"
            />
            <BaseInputGroup v-if="form.interest_type === 'fixed'" label="Interest amount">
              <BaseInput
                v-model="form.interest_amount"
                type="number"
                min="0"
                :step="paymentPlanAmountStep(planCurrency)"
              />
            </BaseInputGroup>
          </div>
        </section>

        <section v-if="plan.actions.edit" class="space-y-4 border-t border-line-default pt-6">
          <h3 class="text-base font-semibold text-heading">Schedule</h3>
          <BaseInputGroup label="Invoice relationship">
            <BaseSelectInput
              v-model="form.invoice_generation_mode"
              :options="invoiceRelationshipOptions"
              value-prop="id"
              label-key="label"
            />
          </BaseInputGroup>
          <BaseRadio
            v-if="scheduleModeOptions.includes('automatic')"
            id="edit-schedule-automatic"
            v-model="form.schedule_type"
            name="schedule"
            value="automatic"
            label="Automatic"
          />

          <div v-if="form.schedule_type === 'automatic'" class="ml-7 border-l border-line-light pl-4">
            <BaseInputGrid>
              <BaseInputGroup label="Installment count" required>
                <BaseInput v-model="form.installment_count" type="number" min="1" :max="maximumInstallmentCount" />
              </BaseInputGroup>
              <BaseInputGroup label="Frequency" required>
                <BaseSelectInput
                  v-model="form.frequency"
                  :options="frequencyOptions"
                  value-prop="id"
                  label-key="label"
                />
              </BaseInputGroup>
              <BaseInputGroup v-if="form.frequency === 'days'" label="Days between installments" required>
                <BaseInput
                  v-model="form.frequency_interval_days"
                  type="number"
                  min="1"
                  max="3650"
                  step="1"
                />
              </BaseInputGroup>
              <BaseInputGroup label="First due date" required>
                <BaseInput v-model="form.first_due_date" type="date" />
              </BaseInputGroup>
            </BaseInputGrid>

            <div class="grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2">
              <div class="flex items-center justify-between gap-3">
                <span class="text-body">Principal</span>
                <BaseFormatMoney :amount="financedBalance" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex items-center justify-between gap-3">
                <span class="text-body">Already paid on source invoice</span>
                <BaseFormatMoney :amount="alreadyPaidAmount" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex items-center justify-between gap-3">
                <span class="text-body">Additional down payment</span>
                <BaseFormatMoney :amount="downPaymentAmountMinor" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex items-center justify-between gap-3">
                <span class="text-body">Interest</span>
                <BaseFormatMoney :amount="interestAmount" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex items-center justify-between gap-3 sm:col-span-2">
                <span class="font-medium text-heading">Financed total</span>
                <BaseFormatMoney :amount="financedTotal" :currency="planCurrency" class="font-semibold text-primary-500" />
              </div>
              <div class="flex items-center justify-between gap-3 sm:col-span-2">
                <span class="text-body">Frequency</span>
                <span class="font-medium capitalize text-heading">
                  {{
                    form.frequency === 'days'
                      ? `Every ${form.frequency_interval_days} days`
                      : form.frequency
                  }}
                </span>
              </div>
              <div class="flex items-center justify-between gap-3 sm:col-span-2">
                <span class="text-body">Approximate installment</span>
                <BaseFormatMoney :amount="automaticInstallmentAmount" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
            </div>
          </div>

          <BaseRadio
            v-if="scheduleModeOptions.includes('manual')"
            id="edit-schedule-manual"
            v-model="form.schedule_type"
            name="schedule"
            value="manual"
            label="Manual"
          />

          <div v-if="form.schedule_type === 'manual'" class="ml-7 space-y-4 border-l border-line-light pl-4">
            <BaseInputGrid>
              <BaseInputGroup label="Installment count" required>
                <BaseInput v-model="form.installment_count" type="number" min="1" :max="maximumInstallmentCount" />
              </BaseInputGroup>
              <BaseInputGroup label="Frequency" required>
                <BaseSelectInput
                  v-model="form.frequency"
                  :options="frequencyOptions"
                  value-prop="id"
                  label-key="label"
                />
              </BaseInputGroup>
              <BaseInputGroup v-if="form.frequency === 'days'" label="Days between installments" required>
                <BaseInput
                  v-model="form.frequency_interval_days"
                  type="number"
                  min="1"
                  max="3650"
                  step="1"
                />
              </BaseInputGroup>
              <BaseInputGroup label="First due date" required>
                <BaseInput v-model="form.first_due_date" type="date" />
              </BaseInputGroup>
            </BaseInputGrid>

            <div class="overflow-x-auto rounded-lg border border-line-default">
              <table class="min-w-full divide-y divide-line-default">
                <thead class="bg-surface-secondary">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">#</th>
                    <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Due date</th>
                    <th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted">Amount</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-line-light">
                  <tr v-for="(installment, index) in manualInstallments" :key="index">
                    <td class="px-4 py-3 text-sm text-body">{{ index + 1 }}</td>
                    <td class="px-4 py-3">
                      <BaseInput v-model="installment.due_date" type="date" />
                    </td>
                    <td class="px-4 py-3">
                      <BaseInput
                        v-model="installment.amount"
                        type="number"
                        :min="paymentPlanAmountStep(planCurrency)"
                        :max="manualRowMaximum(index)"
                        :step="paymentPlanAmountStep(planCurrency)"
                        @update:model-value="markManualScheduleCustom"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="space-y-2 rounded-lg bg-surface-secondary p-4 text-sm">
              <div class="flex justify-between">
                <span class="text-body">Manual schedule total</span>
                <BaseFormatMoney :amount="manualScheduleTotal" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Financed total</span>
                <BaseFormatMoney :amount="financedTotal" :currency="planCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Remaining balance</span>
                <BaseFormatMoney
                  :amount="Math.max(0, manualRemainingBalance)"
                  :currency="planCurrency"
                  class="font-semibold"
                  :class="manualRemainingBalance < 0 ? 'text-alert-error-text' : 'text-heading'"
                />
              </div>
              <p v-if="manualScheduleTotal > financedTotal" class="text-alert-error-text">
                Manual schedule total cannot exceed the financed total.
              </p>
              <p v-else-if="manualScheduleTotal < financedTotal" class="text-alert-warning-text">
                Manual schedule total must equal the financed total before saving.
              </p>
            </div>
          </div>
        </section>

      </div>

      <template #footer>
        <div class="flex justify-end gap-3">
          <router-link :to="`/admin/modules/payment-plan/${planId}`">
            <BaseButton variant="white">Cancel</BaseButton>
          </router-link>
          <BaseButton
            v-if="plan.actions.edit"
            variant="primary"
            :loading="loading"
            @click="submit"
          >
            Save Changes
          </BaseButton>
        </div>
      </template>
    </BaseCard>

    <div v-else-if="loading" class="flex justify-center py-12">
      <BaseSpinner class="h-8 w-8 text-primary-500" />
    </div>
  </BasePage>
</template>
