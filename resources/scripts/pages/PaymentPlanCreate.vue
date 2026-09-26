<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  calculateFirstDueDate,
  paymentPlanRoute,
  paymentPlanRouter,
  setPaymentPlanSettings,
} from '../runtime'
import { invoiceApi } from '../services/invoices'
import { usePaymentPlanStore } from '../stores/payment-plan'
import { paymentPlanApi } from '../services/api'
import type {
  Invoice,
  InvoiceCurrency,
  PaymentPlan,
  PaymentPlanSettings,
} from '../types'
import { formatPaymentPlanMoney } from '../utils/money'

interface LinkedPaymentPlan extends Pick<PaymentPlan, 'id' | 'reference' | 'status' | 'financed_total'> {}

type Frequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly'
type InvoiceGenerationMode = 'child' | 'independent'

const router = paymentPlanRouter()
const route = computed(() => paymentPlanRoute())
const store = usePaymentPlanStore()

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
  installment_count: 12,
  frequency: 'monthly' as Frequency,
  first_due_date: getDefaultFirstDueDate(),
  invoice_generation_mode: 'child' as InvoiceGenerationMode,
})

const originalInvoice = ref<Invoice | null>(null)
const invoices = ref<Invoice[]>([])
const linkedPlans = ref<LinkedPaymentPlan[]>([])
const linkedPlansLoading = ref(false)
const manualInstallments = ref<Array<{ due_date: string; amount: string }>>([])
const settings = ref<PaymentPlanSettings | null>(null)

const invoiceOptions = computed(() =>
  invoices.value.map((invoice) => ({
    id: invoice.id,
    label: `${invoice.invoice_number} - ${invoice.customer?.name || 'Customer'} - ${formatMoney(
      invoice.due_amount,
      invoice.currency ?? invoice.customer?.currency,
    )} outstanding`,
  })),
)

const allFrequencyOptions: Array<{ id: Frequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
]
const frequencyOptions = computed(() => {
  const allowed = settings.value?.allowed_frequencies

  return allowed?.length
    ? allFrequencyOptions.filter((option) => allowed.includes(option.id))
    : allFrequencyOptions
})
const scheduleModeOptions = computed(
  () => settings.value?.allowed_schedule_modes ?? ['automatic', 'manual'],
)
const relationshipModeOptions = computed(
  () => settings.value?.allowed_invoice_relationship_modes ?? ['child', 'independent'],
)
const interestTypeOptions = computed(
  () => settings.value?.allowed_interest_types ?? ['none', 'percentage', 'fixed'],
)
const maximumInterestPercentage = computed(
  () => settings.value?.maximum_interest_percentage ?? 100,
)
const maximumInstallmentCount = computed(
  () => settings.value?.maximum_installment_count ?? 36,
)
const minimumDownPayment = computed(() => {
  const currentSettings = settings.value
  if (!currentSettings) return 0

  if (currentSettings.minimum_down_payment_type === 'percentage') {
    return Math.round(form.original_amount * currentSettings.minimum_down_payment_value / 100)
  }

  return Math.round(currentSettings.minimum_down_payment_value * 100)
})

const originalAmountMajor = computed(() => form.original_amount / 100)
const installmentCount = computed(() => toCount(form.installment_count))
const downPaymentAmountMinor = computed(() => toMinor(form.down_payment_amount))
const financedBalance = computed(() => form.original_amount - downPaymentAmountMinor.value)
const interestAmount = computed(() => {
  if (form.interest_type === 'percentage') {
    return Math.round((financedBalance.value * parsePercentage(form.interest_rate)) / 100)
  }
  return form.interest_type === 'fixed' ? toMinor(form.interest_amount) : 0
})
const financedTotal = computed(() => financedBalance.value + interestAmount.value)
const manualScheduleTotal = computed(() =>
  manualInstallments.value.reduce((total, installment) => total + toMinor(installment.amount), 0),
)
const manualRemainingBalance = computed(() => financedTotal.value - manualScheduleTotal.value)

async function loadInvoices(): Promise<void> {
  try {
    const response = await invoiceApi.list()
    const plansResponse = await paymentPlanApi.list({ limit: 'all' })
    const usedInvoiceIds = new Set<number>()

    plansResponse.data.forEach((plan) => {
      if (typeof plan.original_invoice?.id === 'number') {
        usedInvoiceIds.add(plan.original_invoice.id)
      }

      plan.installments.forEach((installment) => {
        if (typeof installment.invoice_id === 'number') {
          usedInvoiceIds.add(installment.invoice_id)
        }
      })
    })

    const allowedStatuses = settings.value?.allowed_parent_invoice_statuses
      ?? ['SENT', 'VIEWED', 'PARTIALLY_PAID']

    invoices.value = response.data.filter(
      (invoice: Invoice) =>
        invoice.type === 'INVOICE'
        && invoice.due_amount > 0
        && (invoice.paid_status === 'UNPAID' || invoice.paid_status === 'PARTIALLY_PAID')
        && (
          allowedStatuses.includes(invoice.status as 'SENT' | 'VIEWED' | 'PARTIALLY_PAID')
          || allowedStatuses.includes(invoice.paid_status as 'SENT' | 'VIEWED' | 'PARTIALLY_PAID')
        ),
    ).filter((invoice: Invoice) => !usedInvoiceIds.has(invoice.id))
      .filter((invoice: Invoice) => invoice.related_invoice_id == null)

    const invoiceId = Number(route.value.query.invoice)
    if (invoiceId && invoices.value.some((invoice) => invoice.id === invoiceId)) {
      form.original_invoice_id = invoiceId
      await onInvoiceChange()
    }
  } catch (loadError) {
    console.error('Failed to load invoices', loadError)
  }
}

async function onInvoiceChange(): Promise<void> {
  const invoice = invoices.value.find((item) => item.id === form.original_invoice_id)
  linkedPlans.value = []

  if (!invoice) {
    originalInvoice.value = null
    return
  }

  originalInvoice.value = invoice
  form.original_amount = invoice.total
  form.reference = ''
  form.down_payment_amount = String(minimumDownPayment.value / 100)
  form.first_due_date = calculateFirstDueDate(
    settings.value,
    invoice.invoice_date,
    invoice.due_date,
  )
  linkedPlansLoading.value = true

  try {
    const response = await paymentPlanApi.byInvoice(invoice.id)
    linkedPlans.value = response.data
  } catch (loadError) {
    console.error('Failed to load linked payment plans', loadError)
  } finally {
    linkedPlansLoading.value = false
  }
}

function validateStep1(): boolean {
  return form.original_invoice_id !== null
}

function validateStep2(): boolean {
  const downPaymentAmount = toMinor(form.down_payment_amount)

  return downPaymentAmount >= minimumDownPayment.value
    && downPaymentAmount <= form.original_amount
}

function validateStep3(): boolean {
  if (form.interest_type === 'percentage') {
    const rate = parsePercentage(form.interest_rate)

    return rate >= 0 && rate <= maximumInterestPercentage.value
  }
  if (form.interest_type === 'fixed') {
    return toMinor(form.interest_amount) >= 0
  }
  return true
}

function validateStep4(): boolean {
  if (financedTotal.value <= 0) return true

  if (form.schedule_type === 'automatic') {
    return installmentCount.value > 0
      && installmentCount.value <= maximumInstallmentCount.value
      && !!form.first_due_date
  }

  return (
    installmentCount.value > 0
    && installmentCount.value <= maximumInstallmentCount.value &&
    manualInstallments.value.length === installmentCount.value &&
    manualInstallments.value.every(
      (installment) => installment.due_date && toMinor(installment.amount) > 0,
    ) &&
    manualScheduleTotal.value === financedTotal.value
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
      down_payment_amount: toMinor(form.down_payment_amount),
      interest_type: form.interest_type,
      interest_rate: form.interest_type === 'percentage' ? Math.round(parsePercentage(form.interest_rate) * 100) : 0,
      interest_amount: form.interest_type === 'fixed' ? toMinor(form.interest_amount) : 0,
      schedule_type: form.schedule_type,
      installment_count: installmentCount.value,
      frequency: form.frequency,
      first_due_date: firstDueDate,
      installments: form.schedule_type === 'manual'
        ? manualInstallments.value.map((installment) => ({
          due_date: installment.due_date,
          amount: toMinor(installment.amount),
        }))
        : undefined,
      invoice_generation_mode: form.invoice_generation_mode,
    }

    const plan = await store.createPlan(data)
    router.push(`/admin/modules/payment-plan/${plan.id}`)
  } catch (submitError: any) {
    error.value = submitError.response?.data?.message || 'Failed to create payment plan'
  } finally {
    loading.value = false
  }
}

function toMinor(amount: string | number): number {
  const parsed = Number(String(amount || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0
}

function parsePercentage(rate: string | number): number {
  const parsed = Number(String(rate || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? parsed : 0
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

  return formatDateInput(date)
}

function manualRowMaximum(index: number): number {
  const currentAmount = toMinor(manualInstallments.value[index]?.amount || 0)
  const otherRowsTotal = manualScheduleTotal.value - currentAmount

  return Math.max(0, financedTotal.value - otherRowsTotal) / 100
}

onMounted(async () => {
  try {
    settings.value = await paymentPlanApi.getSettings()
    setPaymentPlanSettings(settings.value)
    form.schedule_type = settings.value.default_schedule_mode
    form.frequency = settings.value.default_frequency
    form.interest_type = settings.value.default_interest_type
    form.invoice_generation_mode = settings.value.default_invoice_relationship
    form.installment_count = Math.min(
      settings.value.default_installment_count,
      settings.value.maximum_installment_count,
    )
    form.first_due_date = calculateFirstDueDate(settings.value)
  } catch (loadError) {
    console.error('Failed to load Payment Plan settings', loadError)
  }

  void loadInvoices()
})

watch(
  () => [form.schedule_type, form.installment_count] as const,
  ([scheduleType, count]) => {
    if (scheduleType !== 'manual') {
      return
    }

    const next = toCount(count)

    while (manualInstallments.value.length < next) {
      manualInstallments.value.push({
        due_date: getManualDueDate(manualInstallments.value.length),
        amount: '0',
      })
    }

    manualInstallments.value.splice(next)
  },
  { immediate: true },
)
</script>

<template>
  <BasePage class="mx-auto max-w-7xl">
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
            <BaseSelectInput
              v-model="form.original_invoice_id"
              :options="invoiceOptions"
              value-prop="id"
              label-key="label"
              placeholder="Select an invoice"
              @update:model-value="onInvoiceChange"
            />
          </BaseInputGroup>

          <div v-if="linkedPlansLoading" class="rounded-lg bg-surface-secondary p-4 text-sm text-muted">
            Loading linked payment plans...
          </div>
          <div v-else-if="linkedPlans.length" class="divide-y divide-line-light rounded-lg border border-line-default">
            <div
              v-for="plan in linkedPlans"
              :key="plan.id"
              class="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div>
                <router-link
                    :to="`/admin/modules/payment-plan/${plan.id}`"
                  class="font-medium text-primary-500 hover:text-primary-600"
                >
                  {{ plan.reference }}
                </router-link>
                <p class="mt-1 text-sm text-muted">
                  {{ plan.status }} · <BaseFormatMoney :amount="plan.financed_total" /> financed
                </p>
              </div>
              <BaseButton
                tag="a"
                    :href="`/admin/modules/payment-plan/${plan.id}`"
                size="sm"
                variant="primary-outline"
              >
                View
              </BaseButton>
            </div>
          </div>
        </section>

        <section v-if="step === 2" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Configure down payment</h3>
            <p class="mt-1 text-sm text-muted">Enter the initial amount paid against the original invoice.</p>
          </div>

          <BaseInputGrid>
            <BaseInputGroup label="Original amount">
              <BaseInput :model-value="formatMoney(form.original_amount)" disabled />
            </BaseInputGroup>
            <BaseInputGroup label="Down payment" required>
              <BaseInput
                v-model="form.down_payment_amount"
                type="number"
                min="0"
                :max="originalAmountMajor"
                step="0.01"
              />
            </BaseInputGroup>
          </BaseInputGrid>

          <div class="flex items-center justify-between rounded-lg bg-surface-secondary p-4">
            <span class="text-sm text-body">Financed balance</span>
            <BaseFormatMoney :amount="financedBalance" class="font-semibold text-heading" />
          </div>
        </section>

        <section v-if="step === 3" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Configure interest</h3>
            <p class="mt-1 text-sm text-muted">Choose how interest applies to the financed balance.</p>
          </div>

          <div class="space-y-4">
            <BaseRadio v-if="interestTypeOptions.includes('none')" id="interest-none" v-model="form.interest_type" name="interest" value="none" label="None" />
            <div class="flex flex-wrap items-end gap-3">
              <BaseRadio
                v-if="interestTypeOptions.includes('percentage')"
                id="interest-percentage"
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
                id="interest-fixed"
                v-model="form.interest_type"
                name="interest"
                value="fixed"
                label="Fixed amount"
              />
              <BaseInputGroup v-if="form.interest_type === 'fixed'" label="Interest amount">
                <BaseInput v-model="form.interest_amount" type="number" min="0" step="0.01" />
              </BaseInputGroup>
            </div>
          </div>

          <div class="space-y-2 rounded-lg bg-surface-secondary p-4">
            <div class="flex justify-between text-sm">
              <span class="text-body">Interest amount</span>
              <BaseFormatMoney :amount="interestAmount" class="font-semibold text-heading" />
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-body">Financed total</span>
              <BaseFormatMoney :amount="financedTotal" class="font-semibold text-primary-500" />
            </div>
          </div>
        </section>

        <section v-if="step === 4" class="space-y-4">
          <div>
            <h3 class="text-base font-semibold text-heading">Configure schedule</h3>
            <p class="mt-1 text-sm text-muted">Define how installments will be scheduled.</p>
          </div>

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
              <BaseInputGroup label="First due date" required>
                <BaseInput v-model="form.first_due_date" type="date" />
              </BaseInputGroup>
            </BaseInputGrid>

            <div class="rounded-lg bg-surface-secondary p-4 text-sm text-muted">
              Approximate installment:
              <BaseFormatMoney
                :amount="installmentCount > 0 ? Math.round(financedTotal / installmentCount) : 0"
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
                        min="0.01"
                        :max="manualRowMaximum(index)"
                        step="0.01"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="space-y-2 rounded-lg bg-surface-secondary p-4 text-sm">
              <div class="flex justify-between">
                <span class="text-body">Manual schedule total</span>
                <BaseFormatMoney :amount="manualScheduleTotal" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Financed total</span>
                <BaseFormatMoney :amount="financedTotal" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Remaining balance</span>
                <BaseFormatMoney
                  :amount="Math.max(0, manualRemainingBalance)"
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

        <section v-if="step === 4" class="space-y-3 border-t border-line-default pt-6">
          <h3 class="text-base font-semibold text-heading">Generated invoice relationship</h3>
          <BaseRadio
            v-if="relationshipModeOptions.includes('child')"
            id="invoice-generation-child"
            v-model="form.invoice_generation_mode"
            name="invoice-generation-mode"
            value="child"
            label="Child invoice of parent"
          />
          <p class="ml-7 text-sm text-muted">Recommended. Links each generated invoice to the selected parent through the Payment Plan.</p>
          <BaseRadio
            v-if="relationshipModeOptions.includes('independent')"
            id="invoice-generation-independent"
            v-model="form.invoice_generation_mode"
            name="invoice-generation-mode"
            value="independent"
            label="Independent invoice"
          />
          <p class="ml-7 text-sm text-muted">Creates a standalone invoice without a parent invoice link.</p>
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
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="form.original_amount" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Down payment</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="downPaymentAmountMinor" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Interest</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="interestAmount" /></dd>
            </div>
            <div class="flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm">
              <dt class="font-medium text-body">Financed total</dt>
              <dd class="font-semibold text-primary-500"><BaseFormatMoney :amount="financedTotal" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Installments</dt>
              <dd class="font-medium text-heading">{{ installmentCount }}</dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Schedule</dt>
            <dd class="font-medium capitalize text-heading">
              {{ form.schedule_type }} ({{ form.frequency }})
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
