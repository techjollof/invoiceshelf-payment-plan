<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  calculateFirstDueDate,
  paymentPlanRoute,
  paymentPlanRouter,
  setPaymentPlanSettings,
} from '../runtime'
import { usePaymentPlanStore } from '../stores/payment-plan'
import { paymentPlanApi } from '../services/api'
import type {
  Invoice,
  InvoiceCurrency,
  PaymentPlanSettings,
} from '../types'
import {
  formatPaymentPlanMoney,
  fromPaymentPlanMinorUnits,
  paymentPlanAmountStep,
  toPaymentPlanMinorUnits,
} from '../utils/money'

interface InvoiceOption extends Invoice {
  label: string
}

type Frequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'days'
type InvoiceGenerationMode = 'child' | 'independent'

const router = paymentPlanRouter()
const route = computed(() => paymentPlanRoute())
const store = usePaymentPlanStore()
const routeInvoiceId = computed(() => {
  const invoiceId = Number(route.value.query.invoice)

  return Number.isInteger(invoiceId) && invoiceId > 0 ? invoiceId : null
})

const loading = ref(false)
const error = ref<string | null>(null)
const step = ref(1)
const maxSteps = 5

const form = reactive({
  original_invoice_id: null as number | null,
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

const originalInvoice = ref<Invoice | null>(null)
const selectedInvoice = ref<InvoiceOption | null>(null)
const manualInstallments = ref<Array<{ due_date: string; amount: string }>>([])
const settings = ref<PaymentPlanSettings | null>(null)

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
  const allowed = settings.value?.allowed_frequencies

  return allowed?.length
    ? allFrequencyOptions.filter((option) => allowed.includes(option.id))
    : allFrequencyOptions
})
const invoiceRelationshipOptions = computed(() => {
  const allowed = settings.value?.allowed_invoice_relationship_modes

  return allowed?.length
    ? allInvoiceRelationshipOptions.filter((option) => allowed.includes(option.id))
    : allInvoiceRelationshipOptions
})
const scheduleModeOptions = computed(
  () => settings.value?.allowed_schedule_modes ?? ['automatic', 'manual'],
)
const maximumInstallmentCount = computed(
  () => settings.value?.maximum_installment_count ?? 36,
)
const interestTypeOptions = computed(
  () => settings.value?.allowed_interest_types ?? ['none', 'percentage', 'fixed'],
)
const maximumInterestPercentage = computed(
  () => settings.value?.maximum_interest_percentage ?? 100,
)
const minimumDownPayment = computed(() => {
  const currentSettings = settings.value
  if (!currentSettings) return 0

  if (currentSettings.minimum_down_payment_type === 'percentage') {
    return Math.round(form.original_amount * currentSettings.minimum_down_payment_value / 100)
  }

  return toPaymentPlanMinorUnits(
    currentSettings.minimum_down_payment_value,
    invoiceCurrency.value,
  )
})

const installmentCount = computed(() => toCount(form.installment_count))
const downPaymentAmountMinor = computed(() =>
  toPaymentPlanMinorUnits(form.down_payment_amount, invoiceCurrency.value),
)
const alreadyPaidAmount = computed(() => Math.max(0, form.original_amount - (originalInvoice.value?.due_amount ?? 0)))
const hasRecordedPayment = computed(() => alreadyPaidAmount.value > 0)
const invoiceCurrency = computed(
  () => originalInvoice.value?.currency ?? originalInvoice.value?.customer?.currency ?? null,
)
const financedBalance = computed(() => originalInvoice.value?.due_amount ?? 0)
const interestAmount = computed(() => {
  if (form.interest_type === 'percentage') {
    return Math.round(financedBalance.value * Number(form.interest_rate || 0) / 100)
  }

  return form.interest_type === 'fixed'
    ? toPaymentPlanMinorUnits(form.interest_amount, invoiceCurrency.value)
    : 0
})
const financedTotal = computed(() => financedBalance.value + interestAmount.value)
const manualScheduleTotal = computed(() =>
  manualInstallments.value.reduce(
    (total, installment) => total + toPaymentPlanMinorUnits(installment.amount, invoiceCurrency.value),
    0,
  ),
)
const manualRemainingBalance = computed(() => financedTotal.value - manualScheduleTotal.value)

function invoiceLabel(invoice: Invoice): string {
  return `${invoice.invoice_number} - ${invoice.customer?.name || 'Customer'} - ${formatMoney(
    invoice.due_amount,
    invoice.currency ?? invoice.customer?.currency,
  )} outstanding`
}

async function searchEligibleInvoices(search: string): Promise<InvoiceOption[]> {
  const response = await paymentPlanApi.searchEligibleInvoices(search)
  const options = response.data.map((invoice) => ({
    ...invoice,
    label: invoiceLabel(invoice),
  }))

  if (originalInvoice.value && !options.some((invoice) => invoice.id === originalInvoice.value?.id)) {
    options.unshift({
      ...originalInvoice.value,
      label: invoiceLabel(originalInvoice.value),
    })
  }

  return options
}

async function selectInvoice(invoice: Invoice | null): Promise<void> {
  if (!invoice) {
    form.original_invoice_id = null
    originalInvoice.value = null
    selectedInvoice.value = null
    return
  }

  form.original_invoice_id = invoice.id
  originalInvoice.value = invoice
  selectedInvoice.value = {
    ...invoice,
    label: invoiceLabel(invoice),
  }
  form.original_amount = invoice.total
  form.reference = ''
  const recordedPayment = invoice.already_paid_amount
    ?? Math.max(0, invoice.total - invoice.due_amount)
  form.down_payment_amount = fromPaymentPlanMinorUnits(
    recordedPayment > 0 ? 0 : minimumDownPayment.value,
    invoiceCurrency.value,
  )
  form.first_due_date = calculateFirstDueDate(
    settings.value,
    invoice.invoice_date,
    invoice.due_date,
  )
  if (form.schedule_type === 'manual') {
    syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
  }
}

function validateStep1(): boolean {
  return form.original_invoice_id !== null
}

function validateStep2(): boolean {
  const downPaymentAmount = toPaymentPlanMinorUnits(
    form.down_payment_amount,
    invoiceCurrency.value,
  )

  return alreadyPaidAmount.value + downPaymentAmount >= minimumDownPayment.value
    && downPaymentAmount >= 0
    && downPaymentAmount <= financedBalance.value
}

function validateStep3(): boolean {
  if (!interestTypeOptions.value.includes(form.interest_type)) return false
  if (form.interest_type === 'percentage') {
    return Number(form.interest_rate) >= 0
      && Number(form.interest_rate) <= maximumInterestPercentage.value
  }

  return form.interest_type !== 'fixed'
    || toPaymentPlanMinorUnits(form.interest_amount, invoiceCurrency.value) >= 0
}

function validateStep4(): boolean {
  if (financedTotal.value <= 0) return true

  if (form.schedule_type === 'automatic') {
    return installmentCount.value > 0
      && installmentCount.value <= maximumInstallmentCount.value
      && !!form.first_due_date
      && (form.frequency !== 'days'
        || (Number.isInteger(Number(form.frequency_interval_days))
          && Number(form.frequency_interval_days) >= 1
          && Number(form.frequency_interval_days) <= 3650))
      && (downPaymentAmountMinor.value === 0
        || (downPaymentAmountMinor.value === financedTotal.value && installmentCount.value === 1)
        || (downPaymentAmountMinor.value < financedTotal.value && installmentCount.value > 1))
  }

  return (
    installmentCount.value > 0
    && installmentCount.value <= maximumInstallmentCount.value &&
    (form.frequency !== 'days'
      || (Number.isInteger(Number(form.frequency_interval_days))
        && Number(form.frequency_interval_days) >= 1
        && Number(form.frequency_interval_days) <= 3650)) &&
    manualInstallments.value.length === installmentCount.value &&
    manualInstallments.value.every(
      (installment) => installment.due_date
        && toPaymentPlanMinorUnits(installment.amount, invoiceCurrency.value) > 0,
    ) &&
    manualScheduleTotal.value === financedTotal.value
    && (downPaymentAmountMinor.value === 0
      || toPaymentPlanMinorUnits(
        manualInstallments.value[0]?.amount || 0,
        invoiceCurrency.value,
      ) === downPaymentAmountMinor.value)
  )
}

function validateAll(): boolean {
  return validateStep1() && validateStep2() && validateStep3() && validateStep4()
}

function nextStep(): void {
  if (step.value < maxSteps) step.value++
}

function prevStep(): void {
  if (step.value > 1) step.value--
}

async function submit(): Promise<void> {
  if (!validateAll()) {
    error.value = 'Please complete all required fields'
    return
  }

  loading.value = true
  error.value = null

  try {
    const firstDueDate = form.schedule_type === 'manual'
      ? manualInstallments.value[0]?.due_date || form.first_due_date
      : form.first_due_date

    const data = {
      original_invoice_id: form.original_invoice_id!,
      down_payment_amount: toPaymentPlanMinorUnits(
        form.down_payment_amount,
        invoiceCurrency.value,
      ),
      interest_type: form.interest_type,
      interest_rate: form.interest_type === 'percentage'
        ? Math.round(Number(form.interest_rate || 0) * 100)
        : 0,
      interest_amount: form.interest_type === 'fixed'
        ? toPaymentPlanMinorUnits(form.interest_amount, invoiceCurrency.value)
        : 0,
      schedule_type: form.schedule_type,
      invoice_generation_mode: form.invoice_generation_mode,
      installment_count: installmentCount.value,
      frequency: form.frequency,
      frequency_interval_days: form.frequency === 'days'
        ? Math.max(1, Math.trunc(Number(form.frequency_interval_days) || 0))
        : undefined,
      first_due_date: firstDueDate,
      installments: form.schedule_type === 'manual'
        ? manualInstallments.value.map((installment) => ({
          due_date: installment.due_date,
          amount: toPaymentPlanMinorUnits(installment.amount, invoiceCurrency.value),
        }))
        : undefined,
    }

    const plan = await store.createPlan(data)
    router.push(`/admin/modules/payment-plan/${plan.id}`)
  } catch (submitError: any) {
    error.value = submitError.response?.data?.message || 'Failed to create payment plan'
  } finally {
    loading.value = false
  }
}

function toCount(value: string | number): number {
  const parsed = Number(value || 0)

  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0
}

function formatMoney(amount: number, currency?: InvoiceCurrency | null): string {
  return formatPaymentPlanMoney(
    amount,
    currency ?? originalInvoice.value?.currency ?? originalInvoice.value?.customer?.currency,
  )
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

function distributeManualInstallments(): void {
  const count = installmentCount.value
  if (count === 0) {
    return
  }

  const initialPayment = downPaymentAmountMinor.value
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

    installment.amount = fromPaymentPlanMinorUnits(amount, invoiceCurrency.value)
    if (!(index === 0 && initialPayment > 0)) {
      allocated += amount
    }
  })
}

function syncManualInstallments(distribute = false): void {
  const count = installmentCount.value

  while (manualInstallments.value.length < count) {
    manualInstallments.value.push({
      due_date: getManualDueDate(manualInstallments.value.length),
      amount: '0',
    })
  }

  manualInstallments.value.splice(count)

  if (distribute) {
    distributeManualInstallments()
  }
}

async function onInvoiceSelect(_value: unknown, option?: unknown): Promise<void> {
  await selectInvoice(option as Invoice)
}

function manualRowMaximum(index: number): string {
  const currentAmount = toPaymentPlanMinorUnits(
    manualInstallments.value[index]?.amount || 0,
    invoiceCurrency.value,
  )
  const otherRowsTotal = manualScheduleTotal.value - currentAmount

  return fromPaymentPlanMinorUnits(
    Math.max(0, financedTotal.value - otherRowsTotal),
    invoiceCurrency.value,
  )
}

onMounted(async () => {
  const settingsRequest = paymentPlanApi.getSettings()
  const invoiceRequest = routeInvoiceId.value === null
    ? null
    : paymentPlanApi.getEligibleInvoice(routeInvoiceId.value)

  try {
    settings.value = await settingsRequest
    setPaymentPlanSettings(settings.value)
    form.schedule_type = settings.value.default_schedule_mode
    form.invoice_generation_mode = settings.value.default_invoice_relationship
    form.frequency = settings.value.default_frequency
    form.frequency_interval_days = settings.value.default_frequency_interval_days
    form.interest_type = settings.value.default_interest_type
    form.installment_count = Math.min(
      settings.value.default_installment_count,
      settings.value.maximum_installment_count,
    )
    form.first_due_date = calculateFirstDueDate(settings.value)
  } catch (loadError) {
    console.error('Failed to load Payment Plan settings', loadError)
  }

  if (invoiceRequest === null) {
    return
  }

  try {
    await selectInvoice(await invoiceRequest)
  } catch (loadError: any) {
    error.value = loadError.response?.data?.message || 'The selected invoice cannot be used for a payment plan'
  }
})

watch(
  () => form.schedule_type,
  (scheduleType, previousScheduleType) => {
    if (scheduleType !== 'manual' || previousScheduleType === 'manual') {
      return
    }

    syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
  },
)

watch(
  () => form.frequency,
  (frequency) => {
    if (frequency === 'days' && (!form.frequency_interval_days || form.frequency_interval_days < 1)) {
      form.frequency_interval_days = settings.value?.default_frequency_interval_days ?? 30
    }

    if (form.schedule_type === 'manual') {
      syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
    }
  },
)

watch(
  () => form.frequency_interval_days,
  () => {
    if (form.schedule_type === 'manual' && form.frequency === 'days') {
      syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
    }
  },
)

watch(
  () => form.installment_count,
  () => {
    if (form.schedule_type === 'manual') {
      syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
    }
  },
)

watch(
  financedTotal,
  () => {
    if (form.schedule_type === 'manual') {
      syncManualInstallments(settings.value?.auto_distribute_manual_installments === true)
    }
  },
)
</script>

<template>
  <BasePage class="mx-auto w-full max-w-5xl">
    <BasePageHeader title="Create Payment Plan">
      <BaseBreadcrumb>
        <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
        <BaseBreadcrumbItem title="Payment Plans" to="/admin/modules/payment-plan" />
        <BaseBreadcrumbItem title="Create" to="#" active />
      </BaseBreadcrumb>
    </BasePageHeader>

    <BaseErrorAlert v-if="error" class="mt-5" :errors="[error]" />

    <BaseCard class="mt-5 w-full">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-lg font-medium text-heading">
            Step {{ step }} of {{ maxSteps }}
          </h2>
          <div class="flex items-center gap-2 overflow-x-auto pb-1" aria-label="Payment plan steps">
            <template v-for="i in maxSteps" :key="i">
              <span
                :class="[
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium',
                  i <= step ? 'bg-primary-500 text-white' : 'bg-surface-muted text-subtle',
                ]"
              >
                {{ i }}
              </span>
              <span
                v-if="i < maxSteps"
                :class="['h-1 w-8', i < step ? 'bg-primary-500' : 'bg-line-default']"
              />
            </template>
          </div>
        </div>
      </template>

      <div class="space-y-6">
        <section v-if="step === 1" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Select original invoice</h3>
            <p class="mt-1 text-sm text-muted">
              Choose an existing unpaid invoice for this payment plan.
            </p>
          </div>

          <BaseInputGroup label="Invoice" required>
            <BaseMultiselect
              v-model="selectedInvoice"
              value-prop="id"
              track-by="label"
              label="label"
              object
              :filter-results="false"
              :delay="300"
              :resolve-on-load="routeInvoiceId === null"
              searchable
              :options="searchEligibleInvoices"
              placeholder="Select an invoice"
              @select="onInvoiceSelect"
              @deselect="selectInvoice(null)"
              @clear="selectInvoice(null)"
            />
          </BaseInputGroup>

        </section>

        <section v-if="step === 2" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Source invoice balance</h3>
            <p class="mt-1 text-sm text-muted">Payment plan installments settle the selected source invoice directly.</p>
          </div>

          <BaseInputGrid>
            <BaseInputGroup label="Original amount">
              <BaseInput :model-value="formatMoney(form.original_amount)" disabled />
            </BaseInputGroup>
            <BaseInputGroup label="Already paid on source invoice">
              <BaseInput :model-value="formatMoney(alreadyPaidAmount)" disabled />
            </BaseInputGroup>
            <BaseInputGroup label="Additional down payment" :required="!hasRecordedPayment || minimumDownPayment > alreadyPaidAmount">
              <BaseInput
                v-model="form.down_payment_amount"
                type="number"
                min="0"
                :max="fromPaymentPlanMinorUnits(financedBalance, invoiceCurrency)"
                :step="paymentPlanAmountStep(invoiceCurrency)"
              />
            </BaseInputGroup>
          </BaseInputGrid>

          <div class="grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2">
            <div class="flex items-center justify-between gap-3">
              <span class="text-body">Already paid on source invoice</span>
              <BaseFormatMoney :amount="alreadyPaidAmount" :currency="invoiceCurrency" class="font-semibold text-heading" />
            </div>
            <div class="flex items-center justify-between gap-3">
              <span class="text-body">Additional down payment</span>
              <BaseFormatMoney :amount="downPaymentAmountMinor" :currency="invoiceCurrency" class="font-semibold text-heading" />
            </div>
            <div class="flex items-center justify-between gap-3">
              <span class="text-body">Outstanding to finance</span>
              <BaseFormatMoney :amount="financedBalance" :currency="invoiceCurrency" class="font-semibold text-heading" />
            </div>
          </div>
        </section>

        <section v-if="step === 3" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Interest</h3>
            <p class="mt-1 text-sm text-muted">Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.</p>
          </div>

          <div class="space-y-3">
            <BaseRadio
              v-if="interestTypeOptions.includes('none')"
              id="interest-none"
              v-model="form.interest_type"
              name="interest"
              value="none"
              label="No interest"
            />
            <BaseRadio
              v-if="interestTypeOptions.includes('percentage')"
              id="interest-percentage"
              v-model="form.interest_type"
              name="interest"
              value="percentage"
              label="Percentage"
            />
            <BaseInputGroup v-if="form.interest_type === 'percentage'" label="Interest rate (%)">
              <BaseInput v-model="form.interest_rate" type="number" min="0" :max="maximumInterestPercentage" step="0.01" />
            </BaseInputGroup>
            <BaseRadio
              v-if="interestTypeOptions.includes('fixed')"
              id="interest-fixed"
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
                :step="paymentPlanAmountStep(invoiceCurrency)"
              />
            </BaseInputGroup>
          </div>

          <div class="space-y-2 rounded-lg bg-surface-secondary p-4 text-sm">
            <div class="flex justify-between">
              <span class="text-body">Principal</span>
              <BaseFormatMoney :amount="financedBalance" :currency="invoiceCurrency" class="font-semibold text-heading" />
            </div>
            <div class="flex justify-between">
              <span class="text-body">Interest</span>
              <BaseFormatMoney :amount="interestAmount" :currency="invoiceCurrency" class="font-semibold text-heading" />
            </div>
            <div class="flex justify-between border-t border-line-default pt-2">
              <span class="font-medium text-heading">Plan total</span>
              <BaseFormatMoney :amount="financedTotal" :currency="invoiceCurrency" class="font-semibold text-primary-500" />
            </div>
          </div>
        </section>

        <section v-if="step === 4" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Configure schedule</h3>
            <p class="mt-1 text-sm text-muted">Define how installments will be scheduled.</p>
          </div>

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
            id="schedule-automatic"
            v-model="form.schedule_type"
            name="schedule"
            value="automatic"
            label="Automatic"
          />

          <div v-if="form.schedule_type === 'automatic'" class="ml-7 space-y-4 border-l border-line-light pl-4">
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

            <div class="rounded-lg bg-surface-secondary p-4 text-sm text-muted">
              Approximate installment:
              <BaseFormatMoney
                :amount="installmentCount > 0 ? Math.round(financedTotal / installmentCount) : 0"
                :currency="invoiceCurrency"
                class="font-semibold text-heading"
              />
              <span> (the final installment absorbs rounding)</span>
            </div>
          </div>

          <BaseRadio
            v-if="scheduleModeOptions.includes('manual')"
            id="schedule-manual"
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
                    <td class="whitespace-nowrap px-4 py-3 text-sm text-body">{{ index + 1 }}</td>
                    <td class="px-4 py-3">
                      <BaseInput v-model="installment.due_date" type="date" />
                    </td>
                    <td class="px-4 py-3">
                      <BaseInput
                        v-model="installment.amount"
                        type="number"
                        :min="paymentPlanAmountStep(invoiceCurrency)"
                        :max="manualRowMaximum(index)"
                        :step="paymentPlanAmountStep(invoiceCurrency)"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="space-y-2 rounded-lg bg-surface-secondary p-4 text-sm">
              <div class="flex justify-between">
                <span class="text-body">Manual schedule total</span>
                <BaseFormatMoney :amount="manualScheduleTotal" :currency="invoiceCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Financed total</span>
                <BaseFormatMoney :amount="financedTotal" :currency="invoiceCurrency" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Remaining balance</span>
                <BaseFormatMoney
                  :amount="Math.max(0, manualRemainingBalance)"
                  :currency="invoiceCurrency"
                  class="font-semibold"
                  :class="manualRemainingBalance < 0 ? 'text-alert-error-text' : 'text-heading'"
                />
              </div>
              <p v-if="manualScheduleTotal > financedTotal" class="text-alert-error-text">
                Manual schedule total cannot exceed the financed total.
              </p>
              <p v-else-if="manualScheduleTotal < financedTotal" class="text-alert-warning-text">
                Manual schedule total must equal the financed total before continuing.
              </p>
            </div>
          </div>
        </section>

        <section v-if="step === 5" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Preview and confirm</h3>
            <p class="mt-1 text-sm text-muted">Review the payment plan before creating it.</p>
          </div>

          <dl class="divide-y divide-line-light rounded-lg border border-line-default">
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Invoice</dt>
              <dd class="font-medium text-heading">{{ originalInvoice?.invoice_number }}</dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Customer</dt>
              <dd class="font-medium text-heading">{{ originalInvoice?.customer?.name || 'Customer' }}</dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Original amount</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="form.original_amount" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Already paid on source invoice</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="alreadyPaidAmount" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Additional down payment</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="downPaymentAmountMinor" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Outstanding to finance</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="financedBalance" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Interest</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="interestAmount" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm">
              <dt class="font-medium text-body">Financed total</dt>
              <dd class="font-semibold text-primary-500"><BaseFormatMoney :amount="financedTotal" :currency="invoiceCurrency" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Installments</dt>
              <dd class="font-medium text-heading">{{ installmentCount }}</dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Schedule</dt>
              <dd class="font-medium capitalize text-heading">
                {{ form.schedule_type }} ({{ form.frequency === 'days' ? `Every ${form.frequency_interval_days} days` : form.frequency }})
              </dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Invoice relationship</dt>
              <dd class="font-medium text-heading">
                {{
                  form.invoice_generation_mode === 'child'
                    ? 'Child invoice of parent'
                    : 'Independent invoice'
                }}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <template #footer>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <BaseButton
            v-if="step > 1"
            variant="white"
            :disabled="loading"
            @click="prevStep"
          >
            Back
          </BaseButton>
          <span v-else />

          <div class="flex gap-3">
            <BaseButton
              v-if="step < maxSteps"
              variant="primary"
              :disabled="
                (step === 1 && !validateStep1()) ||
                (step === 2 && !validateStep2()) ||
                (step === 3 && !validateStep3()) ||
                (step === 4 && !validateStep4()) ||
                loading
              "
              @click="nextStep"
            >
              Next
            </BaseButton>
            <BaseButton
              v-else
              variant="primary"
              :loading="loading"
              :disabled="!validateAll()"
              @click="submit"
            >
              Create Payment Plan
            </BaseButton>
          </div>
        </div>
      </template>
    </BaseCard>
  </BasePage>
</template>
