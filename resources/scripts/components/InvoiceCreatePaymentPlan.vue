<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { invoiceCurrencyFromCode, type InvoiceFormContext } from '../host'
import {
  calculateFirstDueDate,
  invoiceCreatePaymentPlanState,
  paymentPlanAvailable,
  paymentPlanSettings,
  resetInvoiceCreatePaymentPlanState,
  setPaymentPlanSettings,
  type PaymentPlanFrequency,
  type PaymentPlanInterestType,
} from '../runtime'
import { paymentPlanApi } from '../services/api'
import type { InvoiceCurrency } from '../types'
import {
  formatPaymentPlanMoney,
  fromPaymentPlanMinorUnits,
  paymentPlanAmountStep,
  toPaymentPlanMinorUnits,
} from '../utils/money'

const props = defineProps<{
  context: InvoiceFormContext
  showToggle?: boolean
}>()

const state = invoiceCreatePaymentPlanState

const allFrequencyOptions: Array<{ id: PaymentPlanFrequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'days', label: 'Every N days' },
]
const frequencyOptions = computed(() => {
  const allowed = paymentPlanSettings()?.allowed_frequencies

  return allowed?.length
    ? allFrequencyOptions.filter((option) => allowed.includes(option.id))
    : allFrequencyOptions
})
const invoiceRelationshipOptions = computed(() => {
  const allowed = paymentPlanSettings()?.allowed_invoice_relationship_modes
  const options = [
    { id: 'child' as const, label: 'Child invoice of parent' },
    { id: 'independent' as const, label: 'Independent invoice' },
  ]

  return allowed?.length
    ? options.filter((option) => allowed.includes(option.id))
    : options
})
const maximumInterestPercentage = computed(
  () => paymentPlanSettings()?.maximum_interest_percentage ?? 100,
)
const maximumInstallmentCount = computed(
  () => paymentPlanSettings()?.maximum_installment_count ?? 36,
)
const currency = computed<InvoiceCurrency | null>(() =>
  invoiceCurrencyFromCode(props.context.currencyCode()),
)
const minimumDownPayment = computed(() => {
  const settings = paymentPlanSettings()
  if (!settings) return 0

  if (settings.minimum_down_payment_type === 'percentage') {
    return Math.round(invoiceTotal.value * settings.minimum_down_payment_value / 100)
  }

  return toPaymentPlanMinorUnits(settings.minimum_down_payment_value, currency.value)
})

const allInterestOptions: Array<{ id: PaymentPlanInterestType; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'percentage', label: 'Percentage' },
  { id: 'fixed', label: 'Fixed amount' },
]
const interestOptions = computed(() => {
  const allowed = paymentPlanSettings()?.allowed_interest_types

  return allowed?.length
    ? allInterestOptions.filter((option) => allowed.includes(option.id))
    : allInterestOptions
})
const scheduleModeOptions = computed(
  () => paymentPlanSettings()?.allowed_schedule_modes ?? ['automatic', 'manual'],
)

const canCreate = computed<boolean>(() =>
  !props.context.isEdit()
  && !props.context.isRecurring()
  && props.context.can('payment-plan:create')
  && paymentPlanAvailable()
  && paymentPlanSettings()?.show_create_payment_plan_on_invoice_create === true,
)

const invoiceTotal = computed<number>(() => Math.max(0, Math.round(props.context.total() ?? 0)))
const downPaymentAmount = computed<number>(() =>
  Math.min(
    invoiceTotal.value,
    toPaymentPlanMinorUnits(state.downPaymentAmount, currency.value),
  ),
)
const downPaymentMinimumMajor = computed(() =>
  fromPaymentPlanMinorUnits(minimumDownPayment.value, currency.value),
)
const financedAmount = computed<number>(() =>
  Math.max(0, invoiceTotal.value - downPaymentAmount.value),
)
const interestAmount = computed<number>(() => {
  if (state.interestType === 'percentage') {
    return Math.round(financedAmount.value * parsePercentage(state.interestRate) / 100)
  }

  return state.interestType === 'fixed' && financedAmount.value > 0
    ? toPaymentPlanMinorUnits(state.interestAmount, currency.value)
    : 0
})
const financedTotal = computed<number>(() => financedAmount.value + interestAmount.value)
const installmentAmount = computed<number>(() => {
  const count = Math.max(1, Math.trunc(Number(state.installmentCount) || 1))

  return Math.round(financedTotal.value / count)
})
const manualScheduleTotal = computed<number>(() =>
  state.manualInstallments.reduce(
    (total, installment) => total + toPaymentPlanMinorUnits(installment.amount, currency.value),
    0,
  ),
)
const manualRemainingBalance = computed<number>(() =>
  financedTotal.value - manualScheduleTotal.value,
)
function parsePercentage(rate: string | number): number {
  const parsed = Number(String(rate || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}

function formatMoney(amount: number): string {
  return formatPaymentPlanMoney(amount, currency.value)
}

function installmentCount(): number {
  const parsed = Number(state.installmentCount || 0)

  return Number.isFinite(parsed) ? Math.max(1, Math.trunc(parsed)) : 1
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function manualDueDate(index: number): string {
  const date = new Date(`${state.firstDueDate}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return state.firstDueDate
  }

  if (state.frequency === 'weekly') date.setDate(date.getDate() + index * 7)
  if (state.frequency === 'biweekly') date.setDate(date.getDate() + index * 14)
  if (state.frequency === 'monthly') date.setMonth(date.getMonth() + index)
  if (state.frequency === 'quarterly') date.setMonth(date.getMonth() + index * 3)
  if (state.frequency === 'days') {
    date.setDate(date.getDate() + index * Math.max(1, Number(state.frequencyIntervalDays) || 1))
  }

  return formatDateInput(date)
}

function distributeManualAmounts(): void {
  const count = installmentCount()
  const baseAmount = Math.floor(financedTotal.value / count)
  let allocated = 0

  state.manualInstallments.forEach((installment, index) => {
    const amount = index === count - 1
      ? financedTotal.value - allocated
      : baseAmount

    installment.amount = fromPaymentPlanMinorUnits(
      Math.max(0, amount),
      currency.value,
    )
    allocated += amount
  })
}

function syncManualInstallments(
  resetDates = false,
  redistributeAmounts = true,
): void {
  const count = installmentCount()

  while (state.manualInstallments.length < count) {
    const index = state.manualInstallments.length
    state.manualInstallments.push({
      dueDate: manualDueDate(index),
      amount: '0',
    })
  }

  state.manualInstallments.splice(count)

  if (resetDates) {
    state.manualInstallments.forEach((installment, index) => {
      installment.dueDate = manualDueDate(index)
    })
  }

  if (redistributeAmounts) {
    distributeManualAmounts()
  }
}

function manualRowMaximum(index: number): string {
  const currentAmount = toPaymentPlanMinorUnits(
    state.manualInstallments[index]?.amount ?? 0,
    currency.value,
  )
  const otherRowsTotal = manualScheduleTotal.value - currentAmount

  return fromPaymentPlanMinorUnits(
    Math.max(0, financedTotal.value - otherRowsTotal),
    currency.value,
  )
}

watch(
  () => [state.scheduleType, state.installmentCount] as const,
  ([scheduleType]) => {
    if (scheduleType === 'manual') {
      syncManualInstallments(false, paymentPlanSettings()?.auto_distribute_manual_installments === true)
    }
  },
)

watch(
  () => [state.frequency, state.frequencyIntervalDays, state.firstDueDate] as const,
  () => {
    if (state.scheduleType === 'manual') {
      syncManualInstallments(true, false)
    }
  },
)

watch(financedTotal, () => {
  if (state.scheduleType === 'manual') {
    syncManualInstallments(false, paymentPlanSettings()?.auto_distribute_manual_installments === true)
  }
})

onMounted(async () => {
  const wasEnabled = state.enabled

  try {
    setPaymentPlanSettings(await paymentPlanApi.getSettings())
  } catch {
    // Keep the module defaults when settings cannot be loaded.
  }

  resetInvoiceCreatePaymentPlanState(
    props.context.invoiceDate?.(),
    props.context.dueDate?.(),
  )
  state.enabled = props.showToggle ? false : wasEnabled

  if (
    paymentPlanSettings()?.require_down_payment
    || minimumDownPayment.value > 0
  ) {
    state.downPaymentAmount = String(downPaymentMinimumMajor.value)
  }

  state.firstDueDate = calculateFirstDueDate(
    paymentPlanSettings(),
    props.context.invoiceDate?.(),
    props.context.dueDate?.(),
  )
})
onBeforeUnmount(resetInvoiceCreatePaymentPlanState)
</script>

<template>
  <section
    v-if="canCreate && (showToggle || state.enabled)"
    class="mt-5 rounded-xl border border-line-default bg-surface p-4"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-base font-semibold text-heading">
          {{ showToggle ? 'Create Payment Plan' : 'Payment Plan Options' }}
        </h2>
        <p class="mt-1 text-sm text-subtle">
          {{
            showToggle
              ? 'Enable and configure a draft plan before saving this invoice.'
              : 'A draft payment plan will be linked after this invoice is saved.'
          }}
        </p>
      </div>
      <BaseSwitch
        v-if="showToggle"
        v-model="state.enabled"
        aria-label="Create Payment Plan"
      />
      <div v-else class="text-right text-sm">
        <div class="text-subtle">Invoice total</div>
        <div class="font-semibold text-heading">{{ formatMoney(invoiceTotal) }}</div>
      </div>
    </div>

    <div
      v-if="state.enabled"
      class="mt-4 space-y-4 border-t border-line-light pt-4"
    >
      <div v-if="showToggle" class="flex justify-between gap-4 text-sm">
        <span class="text-subtle">Invoice total</span>
        <span class="font-semibold text-heading">{{ formatMoney(invoiceTotal) }}</span>
      </div>

      <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <BaseInputGroup label="Additional down payment">
          <BaseInput
            v-model="state.downPaymentAmount"
            type="number"
            :min="downPaymentMinimumMajor"
            :max="fromPaymentPlanMinorUnits(invoiceTotal, currency)"
            :step="paymentPlanAmountStep(currency)"
          />
        </BaseInputGroup>
        <BaseInputGroup label="Interest">
          <BaseSelectInput
            v-model="state.interestType"
            :options="interestOptions"
            value-prop="id"
            label-key="label"
          />
        </BaseInputGroup>
        <BaseInputGroup v-if="state.interestType === 'percentage'" label="Interest rate (%)">
          <BaseInput
            v-model="state.interestRate"
            type="number"
            min="0"
            :max="maximumInterestPercentage"
            :step="paymentPlanAmountStep(currency)"
            inline-addon="%"
          />
        </BaseInputGroup>
        <BaseInputGroup v-if="state.interestType === 'fixed'" label="Interest amount">
          <BaseInput
            v-model="state.interestAmount"
            type="number"
            min="0"
            step="0.01"
          />
        </BaseInputGroup>
      </div>

      <div class="rounded-lg border border-line-light bg-surface-secondary p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-semibold text-heading">Schedule</h3>
            <p class="mt-0.5 text-xs text-muted">
              Generate equal installments or enter dates and amounts manually.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-5">
            <BaseRadio
              v-if="scheduleModeOptions.includes('automatic')"
              id="invoice-create-schedule-automatic"
              v-model="state.scheduleType"
              name="invoice-create-schedule-type"
              value="automatic"
              label="Automatic"
            />
            <BaseRadio
              v-if="scheduleModeOptions.includes('manual')"
              id="invoice-create-schedule-manual"
              v-model="state.scheduleType"
              name="invoice-create-schedule-type"
              value="manual"
              label="Manual"
            />
          </div>
        </div>

        <div class="mt-4 max-w-md">
          <BaseInputGroup label="Invoice relationship">
            <BaseSelectInput
              v-model="state.invoiceGenerationMode"
              :options="invoiceRelationshipOptions"
              value-prop="id"
              label-key="label"
            />
          </BaseInputGroup>
        </div>

        <div class="mt-4">
          <div
            v-if="state.scheduleType === 'automatic'"
            class="grid gap-3 md:grid-cols-4"
          >
            <BaseInputGroup label="Installments">
              <BaseInput
                v-model="state.installmentCount"
                type="number"
                min="1"
                :max="maximumInstallmentCount"
                step="1"
              />
            </BaseInputGroup>
            <BaseInputGroup label="Frequency">
              <BaseSelectInput
                v-model="state.frequency"
                :options="frequencyOptions"
                value-prop="id"
                label-key="label"
              />
            </BaseInputGroup>
            <BaseInputGroup v-if="state.frequency === 'days'" label="Days between installments" required>
              <BaseInput
                v-model="state.frequencyIntervalDays"
                type="number"
                min="1"
                max="3650"
                step="1"
              />
            </BaseInputGroup>
            <BaseInputGroup label="First due date">
              <BaseInput
                v-model="state.firstDueDate"
                type="date"
                @update:model-value="state.firstDueDateTouched = true"
              />
            </BaseInputGroup>
          </div>

          <div
            v-if="state.scheduleType === 'manual'"
            class="space-y-3"
          >
            <div class="grid gap-3 md:grid-cols-4">
              <BaseInputGroup label="Installments">
                <BaseInput
                  v-model="state.installmentCount"
                  type="number"
                  min="1"
                  :max="maximumInstallmentCount"
                  step="1"
                />
              </BaseInputGroup>
              <BaseInputGroup label="Frequency">
                <BaseSelectInput
                  v-model="state.frequency"
                  :options="frequencyOptions"
                  value-prop="id"
                  label-key="label"
                />
              </BaseInputGroup>
              <BaseInputGroup v-if="state.frequency === 'days'" label="Days between installments" required>
                <BaseInput
                  v-model="state.frequencyIntervalDays"
                  type="number"
                  min="1"
                  max="3650"
                  step="1"
                />
              </BaseInputGroup>
              <BaseInputGroup label="First due date">
                <BaseInput
                  v-model="state.firstDueDate"
                  type="date"
                  @update:model-value="state.firstDueDateTouched = true"
                />
              </BaseInputGroup>
            </div>

            <div class="overflow-x-auto rounded-lg border border-line-default">
              <table class="min-w-full divide-y divide-line-light text-sm">
                <thead class="bg-surface-secondary text-left text-muted">
                  <tr>
                    <th class="px-3 py-2 font-medium">#</th>
                    <th class="px-3 py-2 font-medium">Date</th>
                    <th class="px-3 py-2 font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-line-light">
                  <tr
                    v-for="(installment, index) in state.manualInstallments"
                    :key="index"
                  >
                    <td class="w-12 px-3 py-2 text-body">{{ index + 1 }}</td>
                    <td class="min-w-44 px-3 py-2">
                      <BaseInput v-model="installment.dueDate" type="date" />
                    </td>
                    <td class="min-w-44 px-3 py-2">
                      <BaseInput
                        v-model="installment.amount"
                        type="number"
                        :min="paymentPlanAmountStep(currency)"
                        :max="manualRowMaximum(index)"
                        :step="paymentPlanAmountStep(currency)"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm">
              <div>
                <span class="text-subtle">Allocated:</span>
                <span class="ms-2 font-semibold text-heading">
                  {{ formatMoney(manualScheduleTotal) }}
                </span>
              </div>
              <div>
                <span class="text-subtle">Remaining:</span>
                <span
                  class="ms-2 font-semibold"
                  :class="manualRemainingBalance === 0 ? 'text-heading' : 'text-alert-error-text'"
                >
                  {{ formatMoney(Math.abs(manualRemainingBalance)) }}
                </span>
              </div>
            </div>

            <p v-if="manualRemainingBalance > 0" class="text-sm text-alert-warning-text">
              Manual installment amounts must allocate the full financed total.
            </p>
            <p v-else-if="manualRemainingBalance < 0" class="text-sm text-alert-error-text">
              Manual installment amounts cannot exceed the financed total.
            </p>
          </div>
        </div>
      </div>

      <div class="grid gap-2 text-sm sm:grid-cols-3">
          <div class="rounded-lg border border-line-light bg-surface-secondary p-3">
            <div class="text-subtle">Financed amount</div>
            <div class="font-semibold text-heading">{{ formatMoney(financedAmount) }}</div>
          </div>
          <div class="rounded-lg border border-line-light bg-surface-secondary p-3">
            <div class="text-subtle">Interest amount</div>
            <div class="font-semibold text-heading">{{ formatMoney(interestAmount) }}</div>
          </div>
          <div class="rounded-lg border border-line-light bg-surface-secondary p-3">
            <div class="text-subtle">
              {{ state.scheduleType === 'automatic' ? 'Approx. installment' : 'Scheduled total' }}
            </div>
            <div class="font-semibold text-heading">
              {{
                formatMoney(
                  state.scheduleType === 'automatic' ? installmentAmount : manualScheduleTotal,
                )
              }}
            </div>
          </div>
      </div>
    </div>
  </section>
</template>
