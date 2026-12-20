<script setup lang="ts">
import { computed } from 'vue'
import type { InvoiceListRowContext } from '../host'

interface PaymentPlanRowMetadata {
  role: 'parent' | 'child'
  reference: string
  installmentNumber?: number
  parentInvoiceId?: number
}

const props = defineProps<{ context: InvoiceListRowContext }>()
const paymentPlan = computed(() => props.context.metadata().paymentPlan as PaymentPlanRowMetadata | undefined)
</script>

<template>
  <span
    v-if="paymentPlan"
    class="ms-2 inline-flex items-center rounded-md bg-status-blue-bg px-2 py-0.5 text-xs font-medium text-status-blue"
  >
    <template v-if="paymentPlan.role === 'child'">
      Child invoice · {{ paymentPlan.reference }} · Installment {{ paymentPlan.installmentNumber }}
      <router-link
        v-if="paymentPlan.parentInvoiceId"
        :to="`/admin/invoices/${paymentPlan.parentInvoiceId}/view`"
        class="ms-1 underline"
      >
        Parent
      </router-link>
    </template>
    <template v-else>
      Payment plan · {{ paymentPlan.reference }}
    </template>
  </span>
</template>
