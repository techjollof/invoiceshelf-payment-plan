<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { paymentPlanRoute } from '../runtime'
import { usePaymentPlanStore } from '../stores/payment-plan'
import type { PaymentPlanInstallment } from '../types'

const store = usePaymentPlanStore()

const planId = computed(() => Number(paymentPlanRoute().params.id))
const plan = computed(() => store.currentPlan)
const progress = computed(() => store.progress)
const loading = computed(() => store.loading)
const installments = computed(() => plan.value?.installments || [])
const actions = computed(() => plan.value?.actions)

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

const installmentColumns = [
  { key: 'installment_number', label: '#', tdClass: 'font-medium text-heading' },
  { key: 'due_date', label: 'Due date' },
  { key: 'amount', label: 'Amount' },
  { key: 'financial_status', label: 'Status' },
  { key: 'paid_amount', label: 'Paid' },
  { key: 'outstanding_amount', label: 'Outstanding' },
  { key: 'invoice_number', label: 'Invoice' },
  { key: 'invoice_reference', label: 'Reference' },
  { key: 'actions', label: '', sortable: false, tdClass: 'text-right' },
]

function formatDate(dateString: string | null): string {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

function statusLabel(status: string): string {
  return status.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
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

async function loadPlan(): Promise<void> {
  await store.fetchPlan(planId.value)
  await store.fetchProgress(planId.value)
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

async function handleGenerateInvoice(installment: PaymentPlanInstallment): Promise<void> {
  await store.generateInstallmentInvoice(planId.value, installment.id)
  await store.fetchProgress(planId.value)
  await store.fetchPlan(planId.value)
}

async function handleGenerateAll(): Promise<void> {
  await store.generateBatchInvoices(planId.value)
  await store.fetchProgress(planId.value)
}

onMounted(() => {
  void loadPlan()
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
            v-if="actions?.cancel"
            variant="danger"
            class="ml-3"
            :disabled="loading"
            @click="handleCancel"
          >
            Cancel Plan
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
            <div class="grid grid-cols-2 gap-5 md:grid-cols-4">
              <div>
                <p class="text-sm text-muted">Original amount</p>
                <BaseFormatMoney :amount="plan.original_amount" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Down payment</p>
                <BaseFormatMoney :amount="plan.down_payment_amount" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Interest</p>
                <BaseFormatMoney :amount="plan.interest_amount" class="mt-1 block text-xl font-semibold text-heading" />
              </div>
              <div>
                <p class="text-sm text-muted">Financed total</p>
                <BaseFormatMoney :amount="plan.financed_total" class="mt-1 block text-xl font-semibold text-primary-500" />
              </div>
            </div>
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
                  <BaseFormatMoney :amount="financialProgress.paid" /> /
                  <BaseFormatMoney :amount="financialProgress.total" /> paid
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
              <template #cell-due_date="{ row }">
                {{ formatDate(row.data.due_date) }}
              </template>

              <template #cell-amount="{ row }">
                <BaseFormatMoney :amount="row.data.amount" />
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
                <BaseFormatMoney :amount="row.data.paid_amount" />
              </template>

              <template #cell-outstanding_amount="{ row }">
                <span :class="row.data.is_overdue && row.data.financial_status !== 'paid' ? 'font-medium text-alert-error-text' : ''">
                  <BaseFormatMoney :amount="row.data.outstanding_amount" />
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
                <router-link
                  v-else-if="actions?.record_payment && row.data.is_generated && row.data.outstanding_amount > 0"
                  :to="`/admin/payments/${row.data.invoice_id}/create`"
                  class="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  Record payment
                </router-link>
                <span v-else-if="row.data.is_generated" class="text-sm text-muted">Generated</span>
              </template>
            </BaseTable>
          </BaseCard>
        </div>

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
              <dd class="capitalize text-body">{{ plan.frequency }}</dd>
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
                <BaseFormatMoney v-if="plan.interest_type === 'fixed'" :amount="plan.interest_amount" />
              </dd>
            </div>
          </dl>
        </BaseCard>
      </div>
    </template>

    <div v-else-if="loading" class="flex justify-center py-12">
      <BaseSpinner class="h-8 w-8 text-primary-500" />
    </div>
  </BasePage>
</template>
