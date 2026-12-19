<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { invoiceFromEntityRecord, type InvoiceEntityContext } from '../host'
import { paymentPlanApi } from '../services/api'
import type { Invoice, PaymentPlanInvoiceRelationship } from '../types'
import { paymentPlanAvailable } from '../runtime'

const props = defineProps<{
  context: InvoiceEntityContext
}>()

const invoice = computed<Invoice | null>(() =>
  invoiceFromEntityRecord(props.context.record()) as Invoice | null,
)
const linkedPlans = ref<PaymentPlanInvoiceRelationship[]>([])
const relationshipLoaded = ref(false)

const canCreate = computed<boolean>(() => {
  const currentInvoice = invoice.value

  return relationshipLoaded.value
    && linkedPlans.value.length === 0
    && currentInvoice !== null
    && props.context.can('payment-plan:create')
    && paymentPlanAvailable()
    && currentInvoice.type === 'INVOICE'
    && currentInvoice.due_amount > 0
    && currentInvoice.paid_status !== 'PAID'
    && currentInvoice.related_invoice_id == null
})

async function loadRelationship(invoiceId: number): Promise<void> {
  relationshipLoaded.value = false

  try {
    const response = await paymentPlanApi.byInvoice(invoiceId)
    linkedPlans.value = response.data
  } catch {
    linkedPlans.value = []
  } finally {
    relationshipLoaded.value = true
  }
}

watch(
  () => invoice.value?.id,
  (invoiceId) => {
    if (invoiceId) {
      void loadRelationship(invoiceId)
    } else {
      linkedPlans.value = []
      relationshipLoaded.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <router-link
    v-if="canCreate"
    :to="`/admin/modules/payment-plan/create?invoice=${invoice?.id}`"
    class="inline-flex rounded-lg"
  >
    <BaseButton tag="span" variant="primary-outline">
      <template #left="slotProps">
        <BaseIcon name="CalendarDaysIcon" :class="slotProps.class" />
      </template>
      Create Payment Plan
    </BaseButton>
  </router-link>
</template>
