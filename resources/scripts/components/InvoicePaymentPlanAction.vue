<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { invoiceFromEntityRecord, type InvoiceEntityContext } from '../host'
import { paymentPlanApi } from '../services/api'
import type { Invoice, PaymentPlanInvoiceRelationship } from '../types'
import { paymentPlanAvailable } from '../runtime'

const props = defineProps<{
  context: InvoiceEntityContext
}>()

const linkedPlans = ref<PaymentPlanInvoiceRelationship[]>([])
const invoice = computed<Invoice | null>(() =>
  invoiceFromEntityRecord(props.context.record()) as Invoice | null,
)
const linkedPlan = computed<PaymentPlanInvoiceRelationship | null>(() => linkedPlans.value[0] ?? null)
const canCreate = computed<boolean>(() => {
  const currentInvoice = invoice.value

  return linkedPlan.value === null
    && currentInvoice !== null
    && props.context.can('payment-plan:create')
    && paymentPlanAvailable()
    && currentInvoice.type === 'INVOICE'
    && currentInvoice.due_amount > 0
    && currentInvoice.paid_status !== 'PAID'
    && currentInvoice.related_invoice_id == null
})

async function loadRelationship(): Promise<void> {
  const currentInvoice = invoice.value

  if (!currentInvoice || !props.context.can('payment-plan:view')) {
    return
  }

  try {
    const response = await paymentPlanApi.byInvoice(currentInvoice.id)
    linkedPlans.value = response.data
  } catch {
    linkedPlans.value = []
  }
}

onMounted(() => {
  void loadRelationship()
})
</script>

<template>
  <BaseDropdownItem
    v-if="linkedPlan?.actions.view"
    :to="`/admin/modules/payment-plan/${linkedPlan.id}`"
  >
    <BaseIcon
      name="EyeIcon"
      class="w-5 h-5 me-3 text-subtle group-hover:text-muted"
    />
    View Payment Plan
  </BaseDropdownItem>

  <BaseDropdownItem
    v-if="linkedPlan?.actions.edit"
    :to="`/admin/modules/payment-plan/${linkedPlan.id}/edit`"
  >
    <BaseIcon
      name="PencilIcon"
      class="w-5 h-5 me-3 text-subtle group-hover:text-muted"
    />
    Edit Payment Plan
  </BaseDropdownItem>

  <BaseDropdownItem
    v-else-if="canCreate"
    :to="`/admin/modules/payment-plan/create?invoice=${invoice?.id}`"
  >
    <BaseIcon
      name="CalendarDaysIcon"
      class="w-5 h-5 me-3 text-subtle group-hover:text-muted"
    />
    Create Payment Plan
  </BaseDropdownItem>
</template>
