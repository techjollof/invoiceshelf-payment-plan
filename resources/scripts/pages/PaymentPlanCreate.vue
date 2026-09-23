<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { invoiceService } from '@/scripts/api/services/invoice.service'
import type { Invoice } from '@/scripts/types/domain/invoice'
import { usePaymentPlanStore } from '../stores/payment-plan'
import { paymentPlanApi } from '../services/api'
import type { PaymentPlan } from '../types'

interface LinkedPaymentPlan extends Pick<PaymentPlan, 'id' | 'reference' | 'status' | 'financed_total'> {}

const router = useRouter()
const route = useRoute()
const store = usePaymentPlanStore()

const loading = ref(false)
const error = ref<string | null>(null)
const step = ref(1)
const maxSteps = 5

const form = reactive({
  original_invoice_id: null as number | null,
  reference: '',
  original_amount: 0,
  down_payment_amount: 0,
  interest_type: 'none' as 'none' | 'percentage' | 'fixed',
  interest_rate: 0,
  interest_amount: 0,
  schedule_type: 'automatic' as 'automatic' | 'manual',
  installment_count: 12,
  frequency: 'monthly' as 'weekly' | 'biweekly' | 'monthly' | 'quarterly',
  first_due_date: '',
})

const originalInvoice = ref<Invoice | null>(null)
const invoices = ref<Invoice[]>([])
const linkedPlans = ref<LinkedPaymentPlan[]>([])
const linkedPlansLoading = ref(false)
const manualInstallments = ref<Array<{ due_date: string; amount: number }>>([])

const invoiceOptions = computed(() =>
  invoices.value.map((invoice) => ({
    id: invoice.id,
    label: `${invoice.invoice_number} - ${invoice.customer?.name || 'Customer'} - ${formatMoney(invoice.due_amount)} outstanding`,
  })),
)

const frequencyOptions = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
]

const financedBalance = computed(() => form.original_amount - form.down_payment_amount)
const interestAmount = computed(() => {
  if (form.interest_type === 'percentage') {
    return Math.round((financedBalance.value * form.interest_rate) / 10000)
  }
  return form.interest_type === 'fixed' ? form.interest_amount : 0
})
const financedTotal = computed(() => financedBalance.value + interestAmount.value)
const manualScheduleTotal = computed(() =>
  manualInstallments.value.reduce((total, installment) => total + Number(installment.amount || 0), 0),
)

async function loadInvoices(): Promise<void> {
  try {
    const response = await invoiceService.list({ limit: 'all' })
    invoices.value = response.data.filter(
      (invoice: Invoice) =>
        invoice.paid_status === 'UNPAID' || invoice.paid_status === 'PARTIALLY_PAID',
    )

    const invoiceId = Number(route.query.invoice)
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
  form.reference = `${invoice.invoice_number}-PP-001`
  form.down_payment_amount = 0
  linkedPlansLoading.value = true

  try {
    const response = await paymentPlanApi.byInvoice(invoice.id)
    linkedPlans.value = response.data
    form.reference = `${invoice.invoice_number}-PP-${String(linkedPlans.value.length + 1).padStart(3, '0')}`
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
  return form.down_payment_amount >= 0 && form.down_payment_amount <= form.original_amount
}

function validateStep3(): boolean {
  if (form.interest_type === 'percentage') {
    return form.interest_rate >= 0 && form.interest_rate <= 10000
  }
  if (form.interest_type === 'fixed') {
    return form.interest_amount >= 0
  }
  return true
}

function validateStep4(): boolean {
  if (financedTotal.value <= 0) return true

  if (form.schedule_type === 'automatic') {
    return form.installment_count > 0 && !!form.first_due_date
  }

  return (
    form.installment_count > 0 &&
    manualInstallments.value.length === form.installment_count &&
    manualInstallments.value.every(
      (installment) => installment.due_date && installment.amount > 0,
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
    const data = {
      original_invoice_id: form.original_invoice_id!,
      down_payment_amount: form.down_payment_amount,
      interest_type: form.interest_type,
      interest_rate: form.interest_type === 'percentage' ? form.interest_rate : 0,
      interest_amount: form.interest_type === 'fixed' ? form.interest_amount : 0,
      schedule_type: form.schedule_type,
      installment_count: form.installment_count,
      frequency: form.schedule_type === 'automatic' ? form.frequency : undefined,
      first_due_date: form.schedule_type === 'automatic' ? form.first_due_date : undefined,
      installments: form.schedule_type === 'manual' ? manualInstallments.value : undefined,
    }

    const plan = await store.createPlan(data)
    router.push(`/admin/modules/payment-plan/${plan.id}`)
  } catch (submitError: any) {
    error.value = submitError.response?.data?.message || 'Failed to create payment plan'
  } finally {
    loading.value = false
  }
}

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount / 100)
}

onMounted(() => {
  void loadInvoices()

  const nextMonth = new Date()
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  nextMonth.setDate(1)
  form.first_due_date = nextMonth.toISOString().split('T')[0]
})

watch(
  () => form.installment_count,
  (count) => {
    const next = Math.max(0, Number(count || 0))

    while (manualInstallments.value.length < next) {
      manualInstallments.value.push({ due_date: '', amount: 0 })
    }

    manualInstallments.value.splice(next)
  },
  { immediate: true },
)
</script>

<template>
  <BasePage class="mx-auto max-w-5xl">
    <BasePageHeader title="Create Payment Plan">
      <BaseBreadcrumb>
        <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
        <BaseBreadcrumbItem title="Payment Plans" to="/admin/modules/payment-plan" />
        <BaseBreadcrumbItem title="Create" to="#" active />
      </BaseBreadcrumb>
    </BasePageHeader>

    <BaseErrorAlert v-if="error" class="mt-5" :errors="[error]" />

    <BaseCard class="mt-5">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-lg font-medium text-heading">
            Step {{ step }} of {{ maxSteps }}
          </h2>
          <div class="flex items-center gap-2" aria-label="Payment plan steps">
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
                v-model.number="form.down_payment_amount"
                type="number"
                min="0"
                :max="form.original_amount"
                step="1"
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
            <BaseRadio v-model="form.interest_type" id="interest-none" name="interest" value="none" label="None" />
            <div class="flex flex-wrap items-end gap-3">
              <BaseRadio
                v-model="form.interest_type"
                id="interest-percentage"
                name="interest"
                value="percentage"
                label="Percentage"
              />
              <BaseInputGroup v-if="form.interest_type === 'percentage'" label="Rate (basis points)">
                <BaseInput v-model.number="form.interest_rate" type="number" min="0" max="10000" step="1" />
              </BaseInputGroup>
              <span v-if="form.interest_type === 'percentage'" class="pb-2 text-sm text-muted">10000 = 100%</span>
            </div>
            <div class="flex flex-wrap items-end gap-3">
              <BaseRadio
                v-model="form.interest_type"
                id="interest-fixed"
                name="interest"
                value="fixed"
                label="Fixed amount"
              />
              <BaseInputGroup v-if="form.interest_type === 'fixed'" label="Interest amount">
                <BaseInput v-model.number="form.interest_amount" type="number" min="0" step="1" />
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
            v-model="form.schedule_type"
            id="schedule-automatic"
            name="schedule"
            value="automatic"
            label="Automatic"
          />

          <div v-if="form.schedule_type === 'automatic'" class="ml-7 space-y-4 border-l border-line-light pl-4">
            <BaseInputGrid>
              <BaseInputGroup label="Installment count" required>
                <BaseInput v-model.number="form.installment_count" type="number" min="1" max="1000" />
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
                :amount="Math.round(financedTotal / form.installment_count)"
                class="font-semibold text-heading"
              />
              <span> (the final installment absorbs rounding)</span>
            </div>
          </div>

          <BaseRadio
            v-model="form.schedule_type"
            id="schedule-manual"
            name="schedule"
            value="manual"
            label="Manual"
          />

          <div v-if="form.schedule_type === 'manual'" class="ml-7 space-y-4 border-l border-line-light pl-4">
            <BaseInputGroup label="Installment count" class="max-w-48" required>
              <BaseInput v-model.number="form.installment_count" type="number" min="1" max="1000" />
            </BaseInputGroup>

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
                      <BaseInput v-model.number="installment.amount" type="number" min="1" step="1" />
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
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="form.original_amount" /></dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Down payment</dt>
              <dd class="font-medium text-heading"><BaseFormatMoney :amount="form.down_payment_amount" /></dd>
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
              <dd class="font-medium text-heading">{{ form.installment_count }}</dd>
            </div>
            <div class="flex justify-between gap-4 px-4 py-3 text-sm">
              <dt class="text-muted">Schedule</dt>
              <dd class="font-medium capitalize text-heading">{{ form.schedule_type }}{{ form.schedule_type === 'automatic' ? ` (${form.frequency})` : '' }}</dd>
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
