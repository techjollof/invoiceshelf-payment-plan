<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import type { InvoiceCreateContext } from '../host'
import {
  invoiceCreatePaymentPlanState,
  resetInvoiceCreatePaymentPlanState,
  type PaymentPlanFrequency,
} from '../runtime'
import type { InvoiceCurrency } from '../types'
import { formatPaymentPlanMoney } from '../utils/money'

const props = defineProps<{
  context: InvoiceCreateContext
  showToggle?: boolean
}>()

const state = invoiceCreatePaymentPlanState

const frequencyOptions: Array<{ id: PaymentPlanFrequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
]

const interestOptions = [
  { id: 'none', label: 'None' },
  { id: 'percentage', label: 'Percentage' },
  { id: 'fixed', label: 'Fixed amount' },
]

const canCreate = computed<boolean>(() =>
  !props.context.isEdit()
  && !props.context.isRecurring()
  && props.context.can('payment-plan:create'),
)

const invoiceTotal = computed<number>(() => Math.max(0, Math.round(props.context.total())))
const downPaymentAmount = computed<number>(() =>
  Math.min(invoiceTotal.value, toMinor(state.downPaymentAmount)),
)
const financedAmount = computed<number>(() =>
  Math.max(0, invoiceTotal.value - downPaymentAmount.value),
)
const interestAmount = computed<number>(() => {
  if (state.interestType === 'percentage') {
    return Math.round(financedAmount.value * parsePercentage(state.interestRate) / 100)
  }

  return state.interestType === 'fixed' ? toMinor(state.interestAmount) : 0
})
const financedTotal = computed<number>(() => financedAmount.value + interestAmount.value)
const installmentAmount = computed<number>(() => {
  const count = Math.max(1, Math.trunc(Number(state.installmentCount) || 1))

  return Math.round(financedTotal.value / count)
})
const currency = computed<InvoiceCurrency | null>(() =>
  props.context.currency() as InvoiceCurrency | null,
)

function toMinor(amount: string | number): number {
  const parsed = Number(String(amount || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed * 100)) : 0
}

function parsePercentage(rate: string | number): number {
  const parsed = Number(String(rate || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}

function formatMoney(amount: number): string {
  return formatPaymentPlanMoney(amount, currency.value)
}

onMounted(resetInvoiceCreatePaymentPlanState)
onBeforeUnmount(resetInvoiceCreatePaymentPlanState)
</script>

<template>
  <section
    v-if="canCreate && (showToggle || state.enabled)"
    class="mx-6 mt-5 rounded-xl border border-line-default bg-surface p-5"
  >
    <div class="flex flex-wrap items-start justify-between gap-4">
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
      class="mt-5 space-y-5 border-t border-line-light pt-5"
    >
      <div v-if="showToggle" class="flex justify-between gap-4 text-sm">
        <span class="text-subtle">Invoice total</span>
        <span class="font-semibold text-heading">{{ formatMoney(invoiceTotal) }}</span>
      </div>

      <BaseInputGrid>
        <BaseInputGroup label="Down payment">
          <BaseInput
            v-model="state.downPaymentAmount"
            type="number"
            min="0"
            :max="invoiceTotal / 100"
            step="0.01"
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
            max="100"
            step="0.01"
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
        <BaseInputGroup label="Installments">
          <BaseInput
            v-model="state.installmentCount"
            type="number"
            min="1"
            max="1000"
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
        <BaseInputGroup label="First due date">
          <BaseInput v-model="state.firstDueDate" type="date" />
        </BaseInputGroup>
      </BaseInputGrid>

      <div>
        <h3 class="text-sm font-semibold text-heading">Generated invoice relationship</h3>
        <div class="mt-3 space-y-3">
          <BaseRadio
            id="invoice-create-generation-child"
            v-model="state.invoiceGenerationMode"
            name="invoice-create-generation-mode"
            value="child"
            label="Child invoice of parent"
          />
          <BaseRadio
            id="invoice-create-generation-independent"
            v-model="state.invoiceGenerationMode"
            name="invoice-create-generation-mode"
            value="independent"
            label="Independent invoice"
          />
        </div>
      </div>

      <div class="grid gap-3 text-sm md:grid-cols-3">
        <div class="border border-line-light bg-surface-secondary p-3">
          <div class="text-subtle">Financed amount</div>
          <div class="font-semibold text-heading">{{ formatMoney(financedAmount) }}</div>
        </div>
        <div class="border border-line-light bg-surface-secondary p-3">
          <div class="text-subtle">Interest amount</div>
          <div class="font-semibold text-heading">{{ formatMoney(interestAmount) }}</div>
        </div>
        <div class="border border-line-light bg-surface-secondary p-3">
          <div class="text-subtle">Approx. installment</div>
          <div class="font-semibold text-heading">{{ formatMoney(installmentAmount) }}</div>
        </div>
      </div>
    </div>
  </section>
</template>
