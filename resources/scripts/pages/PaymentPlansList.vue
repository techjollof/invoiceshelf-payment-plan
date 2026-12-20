<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { paymentPlanNotify, paymentPlanRouter } from '../runtime'
import { usePaymentPlanStore } from '../stores/payment-plan'
import type { PaymentPlan } from '../types'

interface PaymentPlanRow extends PaymentPlan {
  customer_name: string
  invoice_number: string
}

const router = paymentPlanRouter()
const store = usePaymentPlanStore()

const search = ref('')
const statusFilter = ref('ALL')
const showFilters = ref(false)
const loading = computed(() => store.loading)
const selectedPlanIds = ref<number[]>([])
const showPenaltyReasonModal = ref(false)
const penaltyReason = ref('')
const pendingPenaltyEnabled = ref<boolean | null>(null)

const statusOptions = [
  { id: 'ALL', label: 'All statuses' },
  { id: 'draft', label: 'Draft' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

const plans = computed<PaymentPlanRow[]>(() => {
  const term = search.value.trim().toLowerCase()

  return store.plans
    .filter((plan) => {
      if (
        statusFilter.value !== 'ALL'
        && plan.status !== statusFilter.value
        && plan.state !== statusFilter.value
      ) {
        return false
      }

      if (!term) return true

      return (
        plan.reference.toLowerCase().includes(term) ||
        plan.customer.name.toLowerCase().includes(term) ||
        plan.original_invoice.invoice_number.toLowerCase().includes(term)
      )
    })
    .map((plan) => ({
      ...plan,
      customer_name: plan.customer.name,
      invoice_number: plan.original_invoice.invoice_number,
    }))
})

const pagination = computed(() => ({
  currentPage: store.pagination.current_page,
  totalPages: store.pagination.last_page,
  totalCount: store.pagination.total,
  count: store.plans.length,
  limit: store.pagination.per_page,
}))

const columns = [
  { key: 'select', label: '', sortable: false },
  {
    key: 'reference',
    label: 'Reference',
    tdClass: 'font-medium text-heading',
  },
  { key: 'customer_name', label: 'Customer' },
  { key: 'invoice_number', label: 'Source invoice' },
  { key: 'financial_summary', label: 'Financing' },
  { key: 'installment_summary', label: 'Installments' },
  { key: 'status_badge', label: 'Status', sortable: false },
  {
    key: 'actions',
    label: '',
    sortable: false,
    tdClass: 'text-right ps-0',
  },
]

function toggleSelection(id: number, checked: boolean): void {
  selectedPlanIds.value = checked
    ? [...selectedPlanIds.value, id]
    : selectedPlanIds.value.filter((selectedId) => selectedId !== id)
}

function isChecked(event: Event): boolean {
  return (event.target as HTMLInputElement).checked
}

async function bulkTogglePenalty(enabled: boolean): Promise<void> {
  if (!selectedPlanIds.value.length) return
  pendingPenaltyEnabled.value = enabled
  penaltyReason.value = ''
  showPenaltyReasonModal.value = true
}

async function submitBulkPenaltyUpdate(): Promise<void> {
  const reason = penaltyReason.value.trim()
  if (!reason || pendingPenaltyEnabled.value === null) return

  try {
    await store.bulkUpdatePenalty(selectedPlanIds.value, {
      enabled: pendingPenaltyEnabled.value,
      reason,
    })
    paymentPlanNotify('success', 'Penalty settings updated for selected plans.')
    selectedPlanIds.value = []
    showPenaltyReasonModal.value = false
  } catch (error) {
    paymentPlanNotify('error', store.error || (error instanceof Error ? error.message : 'Could not update penalty settings.'))
  }
}

function statusLabel(status: string): string {
  return {
    draft: 'Draft',
    active: 'Active',
    partially_paid: 'Partially paid',
    expired: 'Expired',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }[status] ?? status
}

function statusClass(status: string): string {
  const classes: Record<string, string> = {
    draft: 'bg-surface-muted text-muted',
    active: 'bg-primary-100 text-primary-700',
    partially_paid: 'bg-alert-warning-bg text-alert-warning-text',
    expired: 'bg-alert-error-bg text-alert-error-text',
    completed: 'bg-alert-success-bg text-alert-success-text',
    cancelled: 'bg-alert-error-bg text-alert-error-text',
  }

  return classes[status] ?? 'bg-surface-muted text-muted'
}

async function loadPlans(page = 1): Promise<void> {
  await store.fetchPlans({
    status: statusFilter.value === 'ALL' ? undefined : statusFilter.value,
    search: search.value.trim() || undefined,
    page,
  })
}

async function confirmPlan(plan: PaymentPlan): Promise<void> {
  await store.confirmPlan(plan.id)
  await loadPlans(store.pagination.current_page)
}

async function cancelPlan(plan: PaymentPlan): Promise<void> {
  if (!window.confirm(`Cancel ${plan.reference}?`)) {
    return
  }

  await store.cancelPlan(plan.id)
  await loadPlans(store.pagination.current_page)
}

async function deletePlan(plan: PaymentPlan): Promise<void> {
  if (!window.confirm(`Delete ${plan.reference}?`)) {
    return
  }

  await store.deletePlan(plan.id)
  await loadPlans(store.pagination.current_page)
}

function clearFilter(): void {
  search.value = ''
  statusFilter.value = 'ALL'
  void loadPlans()
}

function navigateToCreate(): void {
  router.push('/admin/modules/payment-plan/create')
}

onMounted(() => {
  void loadPlans()
})
</script>

<template>
  <BasePage>
    <BasePageHeader title="Payment Plans">
      <BaseBreadcrumb>
        <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
        <BaseBreadcrumbItem title="Payment Plans" to="#" active />
      </BaseBreadcrumb>

      <template #actions>
        <BaseButton
          v-if="selectedPlanIds.length"
          variant="primary-outline"
          :disabled="loading"
          @click="bulkTogglePenalty(true)"
        >
          Enable penalties ({{ selectedPlanIds.length }})
        </BaseButton>
        <BaseButton
          v-if="selectedPlanIds.length"
          variant="danger"
          class="ms-2"
          :disabled="loading"
          @click="bulkTogglePenalty(false)"
        >
          Disable penalties
        </BaseButton>
        <BaseButton
          variant="primary-outline"
          @click="showFilters = !showFilters"
        >
          <template #left="slotProps">
            <BaseIcon
              :name="showFilters ? 'XMarkIcon' : 'FunnelIcon'"
              :class="slotProps.class"
            />
          </template>
          {{ showFilters ? 'Hide filters' : 'Filter' }}
        </BaseButton>
        <BaseButton variant="primary" class="ms-4" @click="navigateToCreate">
          <template #left="slotProps">
            <BaseIcon name="PlusIcon" :class="slotProps.class" />
          </template>
          Create Payment Plan
        </BaseButton>
      </template>
    </BasePageHeader>

    <BaseFilterWrapper :show="showFilters" @clear="clearFilter">
      <BaseInputGroup label="Search">
        <BaseInput
          v-model="search"
          placeholder="Search reference, customer, or invoice"
          @keyup.enter="loadPlans()"
        >
          <template #left="slotProps">
            <BaseIcon name="MagnifyingGlassIcon" :class="slotProps.class" />
          </template>
        </BaseInput>
      </BaseInputGroup>

      <BaseInputGroup label="Status">
        <BaseSelectInput
          v-model="statusFilter"
          :options="statusOptions"
          value-prop="id"
          label-key="label"
          @update:model-value="loadPlans()"
        />
      </BaseInputGroup>
    </BaseFilterWrapper>

    <BaseErrorAlert
      v-if="store.error"
      :errors="[store.error]"
    />

    <BaseEmptyPlaceholder
      v-if="!loading && !plans.length"
      title="No payment plans found"
      description="Create a payment plan from an unpaid invoice."
    >
      <template #actions>
        <BaseButton variant="primary-outline" @click="navigateToCreate">
          <template #left="slotProps">
            <BaseIcon name="PlusIcon" :class="slotProps.class" />
          </template>
          Create Payment Plan
        </BaseButton>
      </template>
    </BaseEmptyPlaceholder>

    <BaseTable
      v-else
      :data="plans"
      :columns="columns"
      :loading="loading"
      :placeholder-count="5"
    >
      <template #cell-select="{ row }">
        <input
          type="checkbox"
          :aria-label="`Select ${row.data.reference}`"
          :checked="selectedPlanIds.includes(row.data.id)"
          class="rounded border-control-border text-primary-600 focus:ring-primary-500"
          @change="toggleSelection(row.data.id, isChecked($event))"
        >
      </template>
      <template #cell-reference="{ row }">
        <router-link
          :to="`/admin/modules/payment-plan/${row.data.id}`"
          class="font-medium text-primary-500 hover:text-primary-600"
        >
          {{ row.data.reference }}
        </router-link>
      </template>

      <template #cell-customer_name="{ row }">
        {{ row.data.customer_name }}
      </template>

      <template #cell-invoice_number="{ row }">
        <router-link
          :to="`/admin/invoices/${row.data.original_invoice.id}/view`"
          class="font-medium text-primary-500 hover:text-primary-600"
        >
          {{ row.data.original_invoice.invoice_number }}
        </router-link>
      </template>

      <template #cell-financial_summary="{ row }">
        <div class="min-w-36">
          <BaseFormatMoney
            :amount="row.data.financed_total"
            :currency="row.data.original_invoice.currency"
            class="font-medium text-heading"
          />
          <p class="mt-1 text-xs text-muted">Financed total</p>
          <p v-if="row.data.already_paid_amount > 0" class="mt-1 text-xs text-muted">
            Source paid:
            <BaseFormatMoney
              :amount="row.data.already_paid_amount"
              :currency="row.data.original_invoice.currency"
            />
          </p>
          <p v-if="row.data.down_payment_amount > 0" class="text-xs text-muted">
            Extra down payment:
            <BaseFormatMoney
              :amount="row.data.down_payment_amount"
              :currency="row.data.original_invoice.currency"
            />
          </p>
        </div>
      </template>

      <template #cell-installment_summary="{ row }">
        <div class="min-w-36 text-sm">
          <p class="font-medium text-heading">
            {{ row.data.installment_progress.paid }} /
            {{ row.data.installment_progress.total }} paid
          </p>
          <div class="mt-2 h-2 overflow-hidden rounded-full bg-line-default">
            <div
              class="h-full bg-primary-500 transition-all"
              :style="{
                width: `${row.data.financial_progress.total
                  ? Math.min(
                      100,
                      (row.data.financial_progress.paid /
                        row.data.financial_progress.total) *
                        100,
                    )
                  : 0}%`,
              }"
            />
          </div>
          <p class="mt-1 text-xs text-muted">
            Paid:
            <BaseFormatMoney
              :amount="row.data.financial_progress.paid"
              :currency="row.data.original_invoice.currency"
            />
          </p>
          <p class="text-xs text-muted">
            Balance:
            <BaseFormatMoney
              :amount="row.data.financial_progress.outstanding"
              :currency="row.data.original_invoice.currency"
            />
          </p>
        </div>
      </template>

      <template #cell-status_badge="{ row }">
        <span
          v-if="row.data.reconciliation.requires_review"
          class="inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
        >
          Review required
        </span>
        <span
          v-else
          :class="[
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
            statusClass(row.data.state),
          ]"
        >
          {{ statusLabel(row.data.state) }}
        </span>
      </template>

      <template #cell-actions="{ row }">
        <BaseDropdown :label="`Actions for ${row.data.reference}`">
          <template #activator>
            <span class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading">
              <BaseIcon name="EllipsisHorizontalIcon" class="h-5 w-5" />
            </span>
          </template>

          <BaseDropdownItem :to="`/admin/modules/payment-plan/${row.data.id}`">
            <BaseIcon
              name="EyeIcon"
              class="h-5 w-5 me-3 text-subtle group-hover:text-muted"
            />
            View
          </BaseDropdownItem>

          <BaseDropdownItem
            v-if="row.data.actions.edit"
            :to="`/admin/modules/payment-plan/${row.data.id}/edit`"
          >
            <BaseIcon
              name="PencilIcon"
              class="h-5 w-5 me-3 text-subtle group-hover:text-muted"
            />
            Edit
          </BaseDropdownItem>

          <BaseDropdownItem
            v-if="row.data.actions.confirm"
            @click="confirmPlan(row.data)"
          >
            <BaseIcon
              name="CheckCircleIcon"
              class="h-5 w-5 me-3 text-subtle group-hover:text-muted"
            />
            Confirm Plan
          </BaseDropdownItem>

          <BaseDropdownItem
            v-if="row.data.actions.cancel"
            @click="cancelPlan(row.data)"
          >
            <BaseIcon
              name="XCircleIcon"
              class="h-5 w-5 me-3 text-subtle group-hover:text-muted"
            />
            Cancel Plan
          </BaseDropdownItem>

          <BaseDropdownItem
            v-if="row.data.actions.delete"
            @click="deletePlan(row.data)"
          >
            <BaseIcon
              name="TrashIcon"
              class="h-5 w-5 me-3 text-subtle group-hover:text-muted"
            />
            Delete Plan
          </BaseDropdownItem>
        </BaseDropdown>
      </template>
    </BaseTable>

    <BaseTablePagination
      v-if="pagination.totalPages > 1"
      :pagination="pagination"
      @page-change="loadPlans"
    />

    <BaseModal :show="showPenaltyReasonModal" closable @close="showPenaltyReasonModal = false">
      <form class="p-6" @submit.prevent="submitBulkPenaltyUpdate">
        <h2 class="text-lg font-semibold text-heading">Reason for changing penalty settings</h2>
        <BaseInputGroup class="mt-4" label="Reason">
          <BaseInput v-model="penaltyReason" required maxlength="500" autofocus />
        </BaseInputGroup>
        <div class="mt-6 flex justify-end gap-3">
          <BaseButton type="button" variant="primary-outline" @click="showPenaltyReasonModal = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary" :disabled="!penaltyReason.trim() || loading">Save</BaseButton>
        </div>
      </form>
    </BaseModal>
  </BasePage>
</template>
