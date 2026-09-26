<script setup lang="ts">
import { computed, watch } from 'vue'
import type { InvoiceCreateContext } from '../host'
import { invoiceCreatePaymentPlanState, paymentPlanSettings } from '../runtime'

const props = defineProps<{
  context: InvoiceCreateContext
}>()

const canCreate = computed<boolean>(() => {
  return !props.context.isEdit()
    && !props.context.isRecurring()
    && props.context.can('payment-plan:create')
    && paymentPlanSettings()?.enable_payment_plans === true
    && paymentPlanSettings()?.show_create_payment_plan_on_invoice_create === true
})

watch(canCreate, (available) => {
  if (!available) {
    invoiceCreatePaymentPlanState.enabled = false
  }
})
</script>

<template>
  <label
    v-if="canCreate"
    class="flex items-center justify-between gap-3 me-4"
  >
    <BaseSwitch
      v-model="invoiceCreatePaymentPlanState.enabled"
      aria-labelledby="create-payment-plan-label"
    />
    <span
      id="create-payment-plan-label"
      class="text-sm font-medium text-heading whitespace-nowrap"
    >
      Create Payment Plan
    </span>
  </label>
</template>
