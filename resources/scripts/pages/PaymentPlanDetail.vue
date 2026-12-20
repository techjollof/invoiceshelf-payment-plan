<script setup lang="ts">
import { computed, onActivated, onMounted, reactive, ref } from 'vue'
import {
  loadPaymentPlanCurrency,
  paymentPlanCurrency,
  paymentPlanNotify,
  paymentPlanRoute,
  paymentPlanRouter,
} from '../runtime'
import { usePaymentPlanStore } from '../stores/payment-plan'
import type {
  PaymentPlanCharge,
  PaymentPlanInstallment,
} from '../types'
import {
  fromPaymentPlanMinorUnits,
  paymentPlanAmountStep,
  toPaymentPlanMinorUnits,
} from '../utils/money'

const store = usePaymentPlanStore()

const planId = computed(() => Number(paymentPlanRoute().params.id))
const plan = computed(() => store.currentPlan)
const planCurrency = computed(() => plan.value?.original_invoice?.currency ?? paymentPlanCurrency())
const progress = computed(() => store.progress)
const loading = computed(() => store.loading)
const installments = computed(() => plan.value?.installments || [])
const charges = computed(() => plan.value?.charges || [])
const paymentHistory = computed(() => plan.value?.payment_history || [])
const planCharges = computed(() => charges.value.filter((charge) => charge.installment_id === null))
const pendingPenaltyDrafts = computed(() => plan.value?.pending_penalty_drafts ?? { count: 0, amount: 0 })
const actions = computed(() => plan.value?.actions)
const selectedInstallmentIds = ref<number[]>([])
const showMergeModal = ref(false)
const showRescheduleModal = ref(false)
const showSplitModal = ref(false)
const showPenaltyReasonModal = ref(false)
const penaltyReason = ref('')
const penaltyReasonTitle = ref('')
const pendingPenaltyAction = ref<((reason: string) => Promise<void>) | null>(null)
const mergeDueDate = ref('')
const rescheduleInstallments = ref<Array<{ id: number; installmentNumber: number; dueDate: string }>>([])
const splitInstallment = ref<PaymentPlanInstallment | null>(null)
const splitParts = ref<Array<{ dueDate: string; amount: string }>>([])
const scheduleActionError = ref<string | null>(null)
const hasLoadedPlan = ref(false)
const penaltyForm = reactive({
  enabled: false,
  type: 'percentage',
  rate: 0,
  amount: 0,
  max_amount: 0,
  scope: 'per_installment',
  basis: 'installment_total',
  grace_period_days: 0,
})
const penaltyTypeOptions = [
  { id: 'percentage', label: 'Percentage' },
  { id: 'fixed', label: 'Fixed amount' },
  { id: 'none', label: 'None' },
]
const penaltyScopeOptions = [
  { id: 'per_installment', label: 'Each installment' },
  { id: 'remaining_balance', label: 'Remaining balance' },
]
const penaltyBasisOptions = [
  { id: 'installment_total', label: 'Outstanding installment total' },
  { id: 'principal_only', label: 'Outstanding principal' },
]

const financialProgress = computed(
  () =>
    progress.value?.financial || {
      paid: 0,
      outstanding: 0,
      total: 0,
      percentage: 0,
    },
)

const scheduleProgress = computed(
  () =>
    progress.value?.schedule || {
      paid: 0,
      total: 0,
      percentage: 0,
  },
)

const selectedInstallments = computed(() =>
  installments.value.filter(
    (installment) =>
      selectedInstallmentIds.value.includes(installment.id) && !installment.is_generated,
  ),
)

const splitTotal = computed(() =>
  splitParts.value.reduce(
    (total, part) => total + toPaymentPlanMinorUnits(part.amount, planCurrency.value),
    0,
  ),
)

const isSplitValid = computed(() =>
  splitInstallment.value !== null
  && splitParts.value.length >= 2
  && splitParts.value.every(
    (part) => part.dueDate
      && toPaymentPlanMinorUnits(part.amount, planCurrency.value) > 0,
  )
  && splitTotal.value === splitInstallment.value.amount,
)

const installmentColumns = [
  { key: 'select', label: '', sortable: false },
  { key: 'installment_number', label: '#', tdClass: 'font-medium text-heading' },
  { key: 'due_date', label: 'Due date' },
  { key: 'amount', label: 'Amount' },
  { key: 'financial_status', label: 'Status' },
  { key: 'paid_amount', label: 'Paid' },
  { key: 'outstanding_amount', label: 'Outstanding' },
  { key: 'invoice_number', label: 'Invoice' },
  { key: 'invoice_reference', label: 'Reference' },
  { key: 'charges', label: 'Charges' },
  { key: 'penalty', label: 'Penalty' },
  { key: 'actions', label: '', sortable: false, tdClass: 'text-right' },
]

function formatDate(dateString: string | null): string {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

function formatRecordedAt(dateString: string | null): string {
  if (!dateString) return '-'

  return new Date(dateString).toLocaleString()
}

function statusLabel(status: string): string {
  return status.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function frequencyLabel(): string {
  if (!plan.value?.frequency) return '-'

  if (plan.value.frequency === 'days') {
    return `Every ${plan.value.frequency_interval_days ?? 30} days`
  }

  return statusLabel(plan.value.frequency)
}

function statusClass(status: string): string {
  const classes: Record<string, string> = {
    draft: 'bg-surface-muted text-muted',
    active: 'bg-primary-100 text-primary-700',
    expired: 'bg-alert-error-bg text-alert-error-text',
    completed: 'bg-alert-success-bg text-alert-success-text',
    cancelled: 'bg-alert-error-bg text-alert-error-text',
    scheduled: 'bg-surface-muted text-muted',
    unpaid: 'bg-alert-error-bg text-alert-error-text',
    partially_paid: 'bg-alert-warning-bg text-alert-warning-text',
    paid: 'bg-alert-success-bg text-alert-success-text',
  }

  return classes[status] ?? 'bg-surface-muted text-muted'
}

function chargeStatusClass(charge: PaymentPlanCharge): string {
  return charge.outstanding_amount > 0
    ? 'text-alert-error-text'
    : 'text-alert-success-text'
}

function activityLabel(action: string): string {
  return action.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function toggleInstallmentSelection(id: number, checked: boolean): void {
  selectedInstallmentIds.value = checked
    ? [...selectedInstallmentIds.value, id]
    : selectedInstallmentIds.value.filter((selectedId) => selectedId !== id)
}

function canSelectInstallment(installment: PaymentPlanInstallment): boolean {
  return actions.value?.merge_installments === true && !installment.is_generated
}

function isChecked(event: Event): boolean {
  return (event.target as HTMLInputElement).checked
}

function toDateInput(value: string): string {
  return value.slice(0, 10)
}

function toMajor(amount: number): string {
  return fromPaymentPlanMinorUnits(amount, planCurrency.value)
}

function resetScheduleDialogs(): void {
  showMergeModal.value = false
  showRescheduleModal.value = false
  showSplitModal.value = false
  mergeDueDate.value = ''
  rescheduleInstallments.value = []
  splitInstallment.value = null
  splitParts.value = []
  scheduleActionError.value = null
}

async function loadPlan(): Promise<void> {
  await store.fetchPlan(planId.value)
  if (store.currentPlan?.penalty_settings) Object.assign(penaltyForm, store.currentPlan.penalty_settings)
  await store.fetchProgress(planId.value)
  hasLoadedPlan.value = true
  selectedInstallmentIds.value = []
  resetScheduleDialogs()
}

async function handleConfirm(): Promise<void> {
  await store.confirmPlan(planId.value)
  await loadPlan()
}

async function handleCancel(): Promise<void> {
  if (!window.confirm('Are you sure you want to cancel this payment plan?')) return

  await store.cancelPlan(planId.value)
  await loadPlan()
}

async function togglePlanPenalty(): Promise<void> {
  if (!plan.value?.penalty_settings.company_enabled) return

  requestPenaltyReason('Reason for changing plan penalty settings', async (reason) => {
    await store.updatePenalty(planId.value, {
      ...penaltyForm,
      enabled: !plan.value!.penalty_settings.enabled,
      reason,
    })
    paymentPlanNotify('success', 'Plan penalty setting updated.')
  })
}

function setInstallmentPenalty(installment: PaymentPlanInstallment, enabled: boolean | null): void {
  if (!plan.value?.penalty_settings.company_enabled) return

  requestPenaltyReason('Reason for changing installment penalty settings', async (reason) => {
    await store.updateInstallmentPenalty(planId.value, installment.id, enabled, reason)
    paymentPlanNotify('success', enabled === null
      ? `Installment ${installment.installment_number} now follows the plan setting.`
      : `Penalty ${enabled ? 'enabled' : 'disabled'} for installment ${installment.installment_number}.`)
  })
}

async function savePenaltySettings(): Promise<void> {
  requestPenaltyReason('Reason for changing plan penalty settings', async (reason) => {
    await store.updatePenalty(planId.value, { ...penaltyForm, reason })
    paymentPlanNotify('success', 'Penalty terms saved.')
  })
}

async function waiveCharge(charge: PaymentPlanCharge): Promise<void> {
  requestPenaltyReason('Reason for waiving this pending penalty', async (reason) => {
    await store.waiveCharge(planId.value, charge.id, reason)
    paymentPlanNotify('success', 'Pending penalty waived.')
  })
}

function requestPenaltyReason(
  title: string,
  action: (reason: string) => Promise<void>,
): void {
  penaltyReasonTitle.value = title
  penaltyReason.value = ''
  pendingPenaltyAction.value = action
  showPenaltyReasonModal.value = true
}

async function submitPenaltyReason(): Promise<void> {
  const reason = penaltyReason.value.trim()
  if (!reason || !pendingPenaltyAction.value) return

  const action = pendingPenaltyAction.value
  showPenaltyReasonModal.value = false
  pendingPenaltyAction.value = null
  try {
    await action(reason)
  } catch (error) {
    paymentPlanNotify('error', store.error || (error instanceof Error ? error.message : 'Penalty update failed.'))
  }
}

async function handleDelete(): Promise<void> {
  if (!window.confirm('Are you sure you want to delete this payment plan?')) return

  await store.deletePlan(planId.value)
  paymentPlanRouter().push('/admin/modules/payment-plan')
}

async function handleGenerateInvoice(installment: PaymentPlanInstallment): Promise<void> {
  await store.generateInstallmentInvoice(planId.value, installment.id)
  await store.fetchProgress(planId.value)
  await store.fetchPlan(planId.value)
}

async function handleGenerateAll(): Promise<void> {
  await store.generateBatchInvoices(planId.value)
  await store.fetchProgress(planId.value)
}

async function handleDeleteInstallment(installment: PaymentPlanInstallment): Promise<void> {
  if (!window.confirm(`Delete installment ${installment.installment_number}?`)) return

  await store.deleteInstallment(planId.value, installment.id)
  await store.fetchProgress(planId.value)
}

function openMergeModal(): void {
  if (selectedInstallments.value.length < 2) return

  mergeDueDate.value = selectedInstallments.value
    .map((installment) => toDateInput(installment.due_date))
    .sort()
    .pop() ?? ''
  scheduleActionError.value = null
  showMergeModal.value = true
}

async function mergeSelectedInstallments(): Promise<void> {
  if (selectedInstallments.value.length < 2) return

  try {
    await store.mergeInstallments(
      planId.value,
      selectedInstallments.value.map((installment) => installment.id),
      mergeDueDate.value || undefined,
    )
    await store.fetchProgress(planId.value)
    selectedInstallmentIds.value = []
    resetScheduleDialogs()
  } catch {
    scheduleActionError.value = store.error || 'Failed to merge installments'
  }
}

function openRescheduleModal(): void {
  if (selectedInstallments.value.length < 1) return

  rescheduleInstallments.value = selectedInstallments.value.map((installment) => ({
    id: installment.id,
    installmentNumber: installment.installment_number,
    dueDate: toDateInput(installment.due_date),
  }))
  scheduleActionError.value = null
  showRescheduleModal.value = true
}

async function rescheduleSelectedInstallments(): Promise<void> {
  if (!rescheduleInstallments.value.length || rescheduleInstallments.value.some((installment) => !installment.dueDate)) {
    return
  }

  try {
    await store.rescheduleInstallments(
      planId.value,
      rescheduleInstallments.value.map((installment) => ({
        id: installment.id,
        due_date: installment.dueDate,
      })),
    )
    await store.fetchProgress(planId.value)
    selectedInstallmentIds.value = []
    resetScheduleDialogs()
  } catch {
    scheduleActionError.value = store.error || 'Failed to reschedule installments'
  }
}

function openSplitModal(installment: PaymentPlanInstallment): void {
  const firstAmount = Math.floor(installment.amount / 2)

  splitInstallment.value = installment
  splitParts.value = [
    { dueDate: toDateInput(installment.due_date), amount: toMajor(firstAmount) },
    { dueDate: toDateInput(installment.due_date), amount: toMajor(installment.amount - firstAmount) },
  ]
  scheduleActionError.value = null
  showSplitModal.value = true
}

function addSplitPart(): void {
  if (!splitInstallment.value) return

  splitParts.value.push({
    dueDate: toDateInput(splitInstallment.value.due_date),
    amount: fromPaymentPlanMinorUnits(0, planCurrency.value),
  })
}

function removeSplitPart(index: number): void {
  if (splitParts.value.length <= 2) return

  splitParts.value.splice(index, 1)
}

async function splitSelectedInstallment(): Promise<void> {
  if (!splitInstallment.value || !isSplitValid.value) return

  try {
    await store.splitInstallment(
      planId.value,
      splitInstallment.value.id,
      splitParts.value.map((part) => ({
        due_date: part.dueDate,
        amount: toPaymentPlanMinorUnits(part.amount, planCurrency.value),
      })),
    )
    await store.fetchProgress(planId.value)
    resetScheduleDialogs()
  } catch {
    scheduleActionError.value = store.error || 'Failed to split installment'
  }
}

async function handleRecalculateSchedule(): Promise<void> {
  if (!window.confirm('Recalculate this schedule?')) return

  await store.recalculateSchedule(planId.value)
  await store.fetchProgress(planId.value)
}

onMounted(() => {
  void Promise.all([loadPaymentPlanCurrency(), loadPlan()])
})

onActivated(() => {
  if (hasLoadedPlan.value) {
    void loadPlan()
  }
})
</script>

<template>
  <BasePage>
    <template v-if="plan">
      <BasePageHeader :title="plan.reference">
        <BaseBreadcrumb>
          <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
      <BaseBreadcrumbItem title="Payment Plans" to="/admin/modules/payment-plan" />
          <BaseBreadcrumbItem :title="plan.reference" to="#" active />
        </BaseBreadcrumb>

        <template #actions>
          <BaseButton
            v-if="actions?.confirm"
            variant="primary"
            :loading="loading"
            @click="handleConfirm"
          >
            Confirm Plan
          </BaseButton>
          <BaseButton
            v-if="actions?.generate_invoice"
            variant="primary-outline"
            class="ml-3"
            :loading="loading"
            @click="handleGenerateAll"
          >
            Generate All Invoices
          </BaseButton>
          <BaseButton
            v-if="actions?.merge_installments"
            variant="primary-outline"
            class="ml-3"
            :disabled="selectedInstallments.length < 2 || loading"
            @click="openMergeModal"
          >
            Merge Selected
          </BaseButton>
          <BaseButton
            v-if="actions?.reschedule_installments"
            variant="primary-outline"
            class="ml-3"
            :disabled="selectedInstallments.length < 1 || loading"
            @click="openRescheduleModal"
          >
            Reschedule Selected
          </BaseButton>
          <BaseButton
            v-if="actions?.recalculate_schedule"
            variant="primary-outline"
            class="ml-3"
            :disabled="loading"
            @click="handleRecalculateSchedule"
          >
            Recalculate Schedule
          </BaseButton>
          <BaseButton
            v-if="actions?.cancel"
            variant="danger"
            class="ml-3"
            :disabled="loading"
            @click="handleCancel"
          >
            Cancel Plan
          </BaseButton>
          <BaseButton
            v-if="actions?.delete"
            variant="danger"
            class="ml-3"
            :disabled="loading"
            @click="handleDelete"
          >
            Delete Plan
          </BaseButton>
        <router-link
          v-if="actions?.edit"
          :to="`/admin/modules/payment-plan/${plan.id}/edit`"
          class="ml-3"
        >
            <BaseButton variant="white" :disabled="loading">Edit</BaseButton>
          </router-link>
        </template>
      </BasePageHeader>

      <BaseErrorAlert
        v-if="store.error"
        class="mt-5"
        :errors="[store.error]"
      />

      <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="space-y-5 lg:col-span-2">
          <BaseCard>
            <template #header>
              <h2 class="text-base font-semibold text-heading">Financial summary</h2>
            </template>
            <div class="grid grid-cols-2 gap-5 md:grid-cols-5">
              <div>
                <p class="text-sm text-muted">Original amount</p>
                <BaseFormatMoney :amount="plan.original_amount" :currency="planCurrency" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Already paid on source invoice</p>
                <BaseFormatMoney :amount="plan.already_paid_amount" :currency="planCurrency" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Additional down payment</p>
                <BaseFormatMoney :amount="plan.down_payment_amount" :currency="planCurrency" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Interest</p>
                <BaseFormatMoney :amount="plan.interest_amount" :currency="planCurrency" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Financed total</p>
                <BaseFormatMoney :amount="plan.financed_total" :currency="planCurrency" class="mt-1 block text-xl font-semibold text-primary-500" />
              </div>
            </div>
          </BaseCard>

          <BaseCard v-if="plan.penalty_settings?.company_enabled">
            <template #header>
              <div class="flex items-center justify-between gap-3">
                <h2 class="text-base font-semibold text-heading">Overdue penalties</h2>
                <BaseButton
                  size="sm"
                  :variant="plan.penalty_settings.enabled ? 'danger' : 'primary'"
                  :disabled="loading"
                  @click="togglePlanPenalty"
                >
                  {{ plan.penalty_settings.enabled ? 'Turn off for plan' : 'Turn on for plan' }}
                </BaseButton>
              </div>
            </template>
            <p class="text-sm text-body">
              Installments inherit this plan setting unless they have an individual override.
              Existing overdue unpaid installments are eligible on the next service run.
            </p>
            <p class="mt-2 text-xs text-muted">
              {{ plan.penalty_settings.type }} · {{ plan.penalty_settings.grace_period_days }} day grace period
            </p>
            <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <BaseInputGroup label="Type">
                <BaseSelectInput v-model="penaltyForm.type" :options="penaltyTypeOptions" value-prop="id" label-key="label" />
              </BaseInputGroup>
              <BaseInputGroup label="Rate (basis points)">
                <BaseInput v-model="penaltyForm.rate" type="number" />
              </BaseInputGroup>
              <BaseInputGroup label="Fixed amount (minor units)">
                <BaseInput v-model="penaltyForm.amount" type="number" />
              </BaseInputGroup>
              <BaseInputGroup label="Maximum amount (minor units)">
                <BaseInput v-model="penaltyForm.max_amount" type="number" />
              </BaseInputGroup>
              <BaseInputGroup label="Scope">
                <BaseSelectInput v-model="penaltyForm.scope" :options="penaltyScopeOptions" value-prop="id" label-key="label" />
              </BaseInputGroup>
              <BaseInputGroup label="Basis">
                <BaseSelectInput v-model="penaltyForm.basis" :options="penaltyBasisOptions" value-prop="id" label-key="label" />
              </BaseInputGroup>
              <BaseInputGroup label="Grace period (days)">
                <BaseInput v-model="penaltyForm.grace_period_days" type="number" />
              </BaseInputGroup>
            </div>
            <BaseButton class="mt-4" size="sm" variant="primary-outline" :disabled="loading" @click="savePenaltySettings">
              Save penalty terms
            </BaseButton>
          </BaseCard>

          <BaseCard>
            <template #header>
              <h2 class="text-base font-semibold text-heading">Progress</h2>
            </template>
            <div class="space-y-5">
              <div>
                <div class="mb-1 flex justify-between text-sm">
                  <span class="text-body">Financial progress</span>
                  <span class="font-medium text-heading">{{ financialProgress.percentage.toFixed(1) }}%</span>
                </div>
                <div class="h-3 overflow-hidden rounded-full bg-line-default">
                  <div
                    class="h-full bg-primary-500 transition-all"
                    :style="{ width: `${Math.min(100, financialProgress.percentage)}%` }"
                  />
                </div>
                <p class="mt-1 text-xs text-muted">
                  <BaseFormatMoney :amount="financialProgress.paid" :currency="planCurrency" /> /
                  <BaseFormatMoney :amount="financialProgress.total" :currency="planCurrency" /> paid
                </p>
              </div>

              <div>
                <div class="mb-1 flex justify-between text-sm">
                  <span class="text-body">Schedule progress</span>
                  <span class="font-medium text-heading">{{ scheduleProgress.percentage.toFixed(1) }}%</span>
                </div>
                <div class="h-3 overflow-hidden rounded-full bg-line-default">
                  <div
                    class="h-full bg-primary-500 transition-all"
                    :style="{ width: `${Math.min(100, scheduleProgress.percentage)}%` }"
                  />
                </div>
                <p class="mt-1 text-xs text-muted">
                  {{ scheduleProgress.paid }} / {{ scheduleProgress.total }} installments settled
                </p>
              </div>
            </div>
          </BaseCard>

          <BaseCard :container-class="'p-0'">
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="text-base font-semibold text-heading">Installment schedule</h2>
                <BaseButton
                  v-if="actions?.generate_invoice"
                  size="sm"
                  variant="primary-outline"
                  :loading="loading"
                  @click="handleGenerateAll"
                >
                  Generate All Missing
                </BaseButton>
              </div>
            </template>

            <BaseTable
              :data="installments"
              :columns="installmentColumns"
              :loading="loading"
              :placeholder-count="5"
            >
              <template #cell-select="{ row }">
                <input
                  v-if="canSelectInstallment(row.data)"
                  type="checkbox"
                  :aria-label="`Select installment ${row.data.installment_number}`"
                  :checked="selectedInstallmentIds.includes(row.data.id)"
                  class="rounded border-control-border text-primary-600 focus:ring-primary-500"
                  @change="toggleInstallmentSelection(row.data.id, isChecked($event))"
                >
              </template>

              <template #cell-due_date="{ row }">
                {{ formatDate(row.data.due_date) }}
              </template>

              <template #cell-amount="{ row }">
                <BaseFormatMoney :amount="row.data.amount" :currency="planCurrency" />
              </template>

              <template #cell-financial_status="{ row }">
                <span
                  :class="[
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusClass(row.data.financial_status),
                  ]"
                >
                  {{ statusLabel(row.data.financial_status) }}
                </span>
              </template>

              <template #cell-paid_amount="{ row }">
                <BaseFormatMoney :amount="row.data.paid_amount" :currency="planCurrency" />
              </template>

              <template #cell-outstanding_amount="{ row }">
                <span :class="row.data.is_overdue && row.data.financial_status !== 'paid' ? 'font-medium text-alert-error-text' : ''">
                  <BaseFormatMoney :amount="row.data.outstanding_amount" :currency="planCurrency" />
                </span>
              </template>

              <template #cell-invoice_number="{ row }">
                <router-link
                  v-if="row.data.invoice_number && row.data.invoice_id"
                  :to="`/admin/invoices/${row.data.invoice_id}/view`"
                  class="font-medium text-primary-500 hover:text-primary-600"
                >
                  {{ row.data.invoice_number }}
                </router-link>
                <span v-else class="text-muted">Not generated</span>
              </template>

              <template #cell-invoice_reference="{ row }">
                <span v-if="row.data.invoice_reference" class="font-medium text-body">
                  {{ row.data.invoice_reference }}
                </span>
                <span v-else class="text-muted">-</span>
              </template>

              <template #cell-charges="{ row }">
                <div v-if="row.data.charges.length" class="space-y-1">
                  <div v-for="charge in row.data.charges" :key="charge.id" class="text-sm">
                    <router-link
                      :to="`/admin/invoices/${charge.invoice_id}/view`"
                      class="font-medium text-primary-500 hover:text-primary-600"
                    >
                      {{ charge.label }}
                    </router-link>
                    <div :class="['text-xs', chargeStatusClass(charge)]">
                      <BaseFormatMoney :amount="charge.amount" :currency="planCurrency" />
                      <span v-if="charge.is_pending_draft"> · Pending release</span>
                      <span v-else-if="charge.outstanding_amount > 0">
                        · <BaseFormatMoney :amount="charge.outstanding_amount" :currency="planCurrency" /> outstanding
                      </span>
                      <span v-else> · Paid</span>
                    </div>
                    <div v-if="charge.delivery_failure_message" class="text-xs text-alert-error-text">
                      Delivery failed: {{ charge.delivery_failure_message }}
                    </div>
                    <BaseButton
                      v-if="charge.is_pending_draft"
                      size="sm"
                      variant="danger"
                      class="mt-1"
                      :disabled="loading"
                      @click="waiveCharge(charge)"
                    >
                      Waive
                    </BaseButton>
                  </div>
                </div>
                <span v-else class="text-muted">-</span>
              </template>

              <template #cell-penalty="{ row }">
                <div v-if="plan.penalty_settings?.company_enabled" class="flex flex-wrap items-center justify-end gap-1">
                  <span class="text-xs text-muted">
                    {{ row.data.penalty_override === null ? 'Plan default' : 'Custom' }}:
                    {{ row.data.penalty_enabled ? 'On' : 'Off' }}
                  </span>
                  <BaseButton
                    size="sm"
                    :variant="row.data.penalty_enabled ? 'danger' : 'primary-outline'"
                    :disabled="loading || row.data.financial_status === 'paid'"
                    @click="setInstallmentPenalty(row.data, !row.data.penalty_enabled)"
                  >
                    Turn {{ row.data.penalty_enabled ? 'off' : 'on' }}
                  </BaseButton>
                  <BaseButton
                    v-if="row.data.penalty_override !== null"
                    size="sm"
                    variant="white"
                    :disabled="loading || row.data.financial_status === 'paid'"
                    @click="setInstallmentPenalty(row.data, null)"
                  >
                    Use plan default
                  </BaseButton>
                </div>
                <span v-else class="text-muted">Company off</span>
              </template>

              <template #cell-actions="{ row }">
                <BaseButton
                  v-if="actions?.generate_invoice && !row.data.is_generated"
                  size="sm"
                  variant="primary-outline"
                  :loading="loading"
                  @click="handleGenerateInvoice(row.data)"
                >
                  Generate
                </BaseButton>
                <div
                  v-else-if="actions?.delete_installment && !row.data.is_generated"
                  class="flex justify-end gap-2"
                >
                  <BaseButton
                    size="sm"
                    variant="white"
                    :disabled="loading"
                    @click="openSplitModal(row.data)"
                  >
                    Split
                  </BaseButton>
                  <BaseButton
                    size="sm"
                    variant="danger"
                    :disabled="loading"
                    @click="handleDeleteInstallment(row.data)"
                  >
                    Delete
                  </BaseButton>
                </div>
                <div v-else-if="row.data.is_generated" class="flex flex-wrap items-center justify-end gap-2">
                  <router-link
                    v-if="row.data.actions.view_invoice && row.data.invoice_url"
                    :to="row.data.invoice_url"
                  >
                    <BaseButton tag="span" size="sm" variant="white">
                      View invoice
                    </BaseButton>
                  </router-link>
                  <router-link
                    v-if="row.data.actions.make_payment && row.data.payment_url"
                    :to="row.data.payment_url"
                  >
                    <BaseButton tag="span" size="sm" variant="primary">
                      Make Payment
                    </BaseButton>
                  </router-link>
                  <span
                    v-if="row.data.financial_status === 'paid'"
                    class="text-sm font-medium text-alert-success-text"
                  >
                    Paid
                  </span>
                  <span
                    v-else-if="row.data.invoice_status === 'DRAFT'"
                    class="text-sm text-muted"
                  >
                    Draft
                  </span>
                  <span
                    v-else-if="row.data.actions.make_payment"
                    class="basis-full text-right text-xs text-muted"
                  >
                    Remaining:
                    <BaseFormatMoney :amount="row.data.outstanding_amount" :currency="planCurrency" />
                  </span>
                </div>
              </template>
            </BaseTable>
          </BaseCard>

          <div v-if="pendingPenaltyDrafts.count > 0" class="rounded-lg bg-surface-secondary p-3 text-sm text-body">
            {{ pendingPenaltyDrafts.count }} penalt{{ pendingPenaltyDrafts.count === 1 ? 'y is' : 'ies are' }} pending release
            <span class="text-muted">(<BaseFormatMoney :amount="pendingPenaltyDrafts.amount" :currency="planCurrency" />)</span>.
          </div>

          <BaseCard v-if="planCharges.length" class="h-fit">
            <template #header>
              <h2 class="text-base font-semibold text-heading">Plan-level charges</h2>
            </template>
            <div class="space-y-3">
              <div v-for="charge in planCharges" :key="charge.id" class="text-sm">
                <router-link
                  :to="`/admin/invoices/${charge.invoice_id}/view`"
                  class="font-medium text-primary-500 hover:text-primary-600"
                >
                  {{ charge.label }}
                </router-link>
                <div :class="['text-xs', chargeStatusClass(charge)]">
                  <BaseFormatMoney :amount="charge.amount" :currency="planCurrency" />
                  <span v-if="charge.is_pending_draft"> · Pending release</span>
                  <span v-else-if="charge.outstanding_amount > 0">
                    · <BaseFormatMoney :amount="charge.outstanding_amount" :currency="planCurrency" /> outstanding
                  </span>
                  <span v-else> · Paid</span>
                </div>
                <div v-if="charge.delivery_failure_message" class="text-xs text-alert-error-text">
                  Delivery failed: {{ charge.delivery_failure_message }}
                </div>
              </div>
            </div>
          </BaseCard>
        </div>

        <div class="space-y-5">
          <BaseCard class="h-fit">
            <template #header>
              <h2 class="text-base font-semibold text-heading">Plan details</h2>
            </template>
            <dl class="divide-y divide-line-light">
            <div class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Status</dt>
              <dd>
                <span
                  :class="[
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    statusClass(plan.state),
                  ]"
                >
                  {{ statusLabel(plan.state) }}
                </span>
              </dd>
            </div>
            <div class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Schedule type</dt>
              <dd class="capitalize text-body">{{ plan.schedule_type }}</dd>
            </div>
            <div class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Installments</dt>
              <dd class="text-body">{{ plan.installment_count }}</dd>
            </div>
            <div v-if="plan.frequency" class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Frequency</dt>
              <dd class="text-body">{{ frequencyLabel() }}</dd>
            </div>
            <div class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Invoice relationship</dt>
              <dd class="text-right text-body">
                {{
                  plan.invoice_generation_mode === 'child'
                    ? 'Child invoice of parent'
                    : 'Independent invoice'
                }}
              </dd>
            </div>
            <div class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">
                {{ plan.invoice_generation_mode === 'child' ? 'Parent invoice' : 'Source invoice' }}
              </dt>
              <dd class="text-right">
                <router-link
                  :to="`/admin/invoices/${plan.original_invoice.id}/view`"
                  class="font-medium text-primary-500 hover:text-primary-600"
                >
                  {{ plan.original_invoice.invoice_number }}
                </router-link>
                <span v-if="plan.original_invoice.reference_number" class="block text-xs text-muted">
                  {{ plan.original_invoice.reference_number }}
                </span>
              </dd>
            </div>
            <div v-if="plan.first_due_date" class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">First due</dt>
              <dd class="text-body">{{ formatDate(plan.first_due_date) }}</dd>
            </div>
            <div v-if="plan.last_due_date" class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Last due</dt>
              <dd class="text-body">{{ formatDate(plan.last_due_date) }}</dd>
            </div>
            <div v-if="plan.confirmed_at" class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Confirmed</dt>
              <dd class="text-body">{{ formatDate(plan.confirmed_at) }}</dd>
            </div>
            <div v-if="plan.cancelled_at" class="flex justify-between gap-4 py-3 text-sm">
              <dt class="text-muted">Cancelled</dt>
              <dd class="text-body">{{ formatDate(plan.cancelled_at) }}</dd>
            </div>
            <div v-if="plan.interest_type !== 'none'" class="flex justify-between gap-4 border-t border-line-default py-3 text-sm">
              <dt class="text-muted">Interest type</dt>
              <dd class="text-body">
                {{ plan.interest_type === 'percentage' ? `${plan.interest_rate / 100}%` : '' }}
                <BaseFormatMoney v-if="plan.interest_type === 'fixed'" :amount="plan.interest_amount" :currency="planCurrency" />
              </dd>
            </div>
            </dl>
          </BaseCard>

          <BaseCard class="h-fit">
            <template #header>
              <h2 class="text-base font-semibold text-heading">Activity</h2>
            </template>
            <div class="space-y-3">
            <div
              v-for="activity in plan.activities"
              :key="`activity-${activity.id}`"
              class="text-sm"
            >
              <div class="font-medium text-heading">{{ activityLabel(activity.action) }}</div>
              <div class="text-xs text-muted">{{ formatDate(activity.created_at) }}</div>
            </div>
            <div
              v-for="payment in paymentHistory"
              :key="`payment-${payment.allocation_id}`"
              class="border-t border-line-light pt-3 text-sm"
            >
              <div class="font-medium text-heading">Payment received</div>
              <div class="text-body">
                <BaseFormatMoney :amount="payment.amount" :currency="planCurrency" />
                allocated to installment {{ payment.installment_number }}
              </div>
              <div class="text-xs text-muted">
                <router-link
                  v-if="payment.payment_id"
                  :to="`/admin/payments/${payment.payment_id}/view`"
                  class="text-primary-500 hover:text-primary-600"
                >
                  {{ payment.payment_number || `Payment #${payment.payment_id}` }}
                </router-link>
                <span v-else>Payment</span>
                · Payment date: {{ formatDate(payment.payment_date) }}
              </div>
              <div class="text-xs text-muted">
                Recorded by: {{ payment.creator_name || 'Unknown user' }}
                <span v-if="payment.recorded_at">· {{ formatRecordedAt(payment.recorded_at) }}</span>
              </div>
            </div>
            <div v-if="!plan.activities.length && !paymentHistory.length" class="text-sm text-muted">
              No activity yet
            </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </template>

    <BaseModal :show="showMergeModal" closable @close="resetScheduleDialogs">
      <template #header>Merge installments</template>
      <form id="payment-plan-merge-form" @submit.prevent="mergeSelectedInstallments">
        <div class="space-y-4 p-4 md:p-6">
          <BaseErrorAlert v-if="scheduleActionError" :errors="[scheduleActionError]" />
          <p class="text-sm text-muted">
            Combine {{ selectedInstallments.length }} selected draft installments into one.
          </p>
          <BaseInputGroup label="Merged due date">
            <BaseInput v-model="mergeDueDate" type="date" />
          </BaseInputGroup>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6">
          <BaseButton type="button" variant="primary-outline" @click="resetScheduleDialogs">Cancel</BaseButton>
          <BaseButton form="payment-plan-merge-form" type="submit" :loading="loading" :disabled="selectedInstallments.length < 2">Merge</BaseButton>
        </div>
      </template>
    </BaseModal>

    <BaseModal :show="showRescheduleModal" closable size="lg" @close="resetScheduleDialogs">
      <template #header>Reschedule installments</template>
      <form id="payment-plan-reschedule-form" @submit.prevent="rescheduleSelectedInstallments">
        <div class="space-y-4 p-4 md:p-6">
          <BaseErrorAlert v-if="scheduleActionError" :errors="[scheduleActionError]" />
          <div
            v-for="installment in rescheduleInstallments"
            :key="installment.id"
            class="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
          >
            <div class="flex items-center text-sm font-medium text-heading">
              Installment {{ installment.installmentNumber }}
            </div>
            <BaseInputGroup label="Due date">
              <BaseInput v-model="installment.dueDate" type="date" />
            </BaseInputGroup>
          </div>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6">
          <BaseButton type="button" variant="primary-outline" @click="resetScheduleDialogs">Cancel</BaseButton>
          <BaseButton
            form="payment-plan-reschedule-form"
            type="submit"
            :loading="loading"
            :disabled="!rescheduleInstallments.length || rescheduleInstallments.some((installment) => !installment.dueDate)"
          >
            Save schedule
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <BaseModal :show="showSplitModal" closable size="lg" @close="resetScheduleDialogs">
      <template #header>Split installment</template>
      <form id="payment-plan-split-form" @submit.prevent="splitSelectedInstallment">
        <div class="space-y-4 p-4 md:p-6">
          <BaseErrorAlert v-if="scheduleActionError" :errors="[scheduleActionError]" />
          <p v-if="splitInstallment" class="text-sm text-muted">
            Replacement amounts must equal <BaseFormatMoney :amount="splitInstallment.amount" :currency="planCurrency" />.
          </p>
          <div
            v-for="(part, index) in splitParts"
            :key="index"
            class="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <BaseInputGroup label="Due date">
              <BaseInput v-model="part.dueDate" type="date" />
            </BaseInputGroup>
            <BaseInputGroup label="Amount">
              <BaseInput
                v-model="part.amount"
                type="number"
                :min="paymentPlanAmountStep(planCurrency)"
                :step="paymentPlanAmountStep(planCurrency)"
              />
            </BaseInputGroup>
            <BaseButton
              type="button"
              size="sm"
              variant="danger"
              :disabled="splitParts.length <= 2"
              @click="removeSplitPart(index)"
            >
              <template #left="slotProps"><BaseIcon name="TrashIcon" :class="slotProps.class" /></template>
              Remove
            </BaseButton>
          </div>
          <BaseButton type="button" size="sm" variant="primary-outline" @click="addSplitPart">
            <template #left="slotProps"><BaseIcon name="PlusIcon" :class="slotProps.class" /></template>
            Add installment
          </BaseButton>
          <div class="flex justify-between rounded-lg bg-surface-secondary p-4 text-sm">
            <span class="text-body">Replacement total</span>
            <BaseFormatMoney
              :amount="splitTotal"
              :currency="planCurrency"
              class="font-semibold"
              :class="splitInstallment && splitTotal !== splitInstallment.amount ? 'text-alert-error-text' : 'text-heading'"
            />
          </div>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6">
          <BaseButton type="button" variant="primary-outline" @click="resetScheduleDialogs">Cancel</BaseButton>
          <BaseButton form="payment-plan-split-form" type="submit" :loading="loading" :disabled="!isSplitValid">Split</BaseButton>
        </div>
      </template>
    </BaseModal>

    <BaseModal :show="showPenaltyReasonModal" closable @close="showPenaltyReasonModal = false">
      <form class="p-6" @submit.prevent="submitPenaltyReason">
        <h2 class="text-lg font-semibold text-heading">{{ penaltyReasonTitle }}</h2>
        <BaseInputGroup class="mt-4" label="Reason">
          <BaseInput v-model="penaltyReason" required maxlength="500" autofocus />
        </BaseInputGroup>
        <div class="mt-6 flex justify-end gap-3">
          <BaseButton type="button" variant="primary-outline" @click="showPenaltyReasonModal = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary" :loading="loading" :disabled="!penaltyReason.trim()">Save</BaseButton>
        </div>
      </form>
    </BaseModal>

    <div v-if="!plan && loading" class="flex justify-center py-12">
      <BaseSpinner class="h-8 w-8 text-primary-500" />
    </div>
  </BasePage>
</template>
