<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { invoiceFromEntityRecord, type InvoiceEntityContext } from '../host'
import { paymentPlanApi } from '../services/api'
import { paymentPlanAvailable, paymentPlanSettings } from '../runtime'
import type {
  Invoice,
  PaymentPlanInvoiceRelationship,
} from '../types'

const props = defineProps<{
  context: InvoiceEntityContext
  showCreateAction?: boolean
}>()

const invoice = computed<Invoice | null>(() =>
  invoiceFromEntityRecord(props.context.record()) as Invoice | null,
)
const linkedPlans = ref<PaymentPlanInvoiceRelationship[]>([])
const relationshipLoaded = ref(false)

const canStartPaymentPlan = computed<boolean>(() => {
  const currentInvoice = invoice.value

  if (
    !props.showCreateAction
    || !relationshipLoaded.value
    || !currentInvoice
    || !props.context.can('payment-plan:create')
    || !paymentPlanAvailable()
    || paymentPlanSettings()?.show_payment_plan_panel_on_invoice_detail !== true
  ) {
    return false
  }

  const isOriginalInvoice = linkedPlans.value.some((plan) =>
    plan.original_invoice.id === currentInvoice.id,
  )

  return currentInvoice.type === 'INVOICE'
    && currentInvoice.due_amount > 0
    && currentInvoice.paid_status !== 'PAID'
    && currentInvoice.related_invoice_id == null
    && !isOriginalInvoice
})

async function loadLinkedPlans(invoiceId: number): Promise<void> {
  try {
    const response = await paymentPlanApi.byInvoice(invoiceId)
    linkedPlans.value = response.data
    relationshipLoaded.value = true
  } catch {
    linkedPlans.value = []
  }
}

function relationshipLabel(plan: PaymentPlanInvoiceRelationship): string {
  if (plan.original_invoice.id === invoice.value?.id) {
    return 'Parent invoice'
  }

  return plan.invoice_generation_mode === 'child'
    ? 'Child invoice'
    : 'Independent installment'
}

watch(
  () => invoice.value?.id,
  (invoiceId) => {
    if (invoiceId) {
      void loadLinkedPlans(invoiceId)
    } else {
      linkedPlans.value = []
      relationshipLoaded.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <BaseCard
    v-if="
      paymentPlanSettings()?.show_payment_plan_panel_on_invoice_detail === true
      && invoice
      && (canStartPaymentPlan || linkedPlans.length)
    "
    :container-class="'p-0'"
  >
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <span class="shrink-0 text-sm font-medium text-heading">
        Payment Plans
      </span>

      <div
        v-if="linkedPlans.length"
        class="min-w-0 flex-1 divide-y divide-line-light"
      >
        <router-link
          v-for="plan in linkedPlans"
          :key="plan.id"
          :to="`/admin/modules/payment-plan/${plan.id}`"
          class="flex min-w-0 items-center gap-2 py-1 text-sm first:pt-0 last:pb-0"
        >
          <span class="shrink-0 font-medium text-primary-600 hover:text-primary-700">
            {{ plan.reference }}
          </span>
          <span class="min-w-0 truncate text-muted">
            {{ plan.status }} ·
            {{ plan.installment_progress.paid }} / {{ plan.installment_progress.total }}
            installments | {{ relationshipLabel(plan) }}.
          </span>
          <BaseIcon
            name="ChevronRightIcon"
            class="ms-auto h-4 w-4 shrink-0 text-subtle"
          />
        </router-link>
      </div>

      <router-link
        v-else-if="canStartPaymentPlan"
        :to="`/admin/modules/payment-plan/create?invoice=${invoice.id}`"
        class="text-sm font-medium text-primary-600 hover:text-primary-700"
      >
        Create Payment Plan
      </router-link>
    </div>
  </BaseCard>
</template>
