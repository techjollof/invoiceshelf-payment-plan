<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { InvoiceDetailContext } from '../host'
import { paymentPlanApi } from '../services/api'
import { paymentPlanSettings } from '../runtime'
import type {
  Invoice,
  InvoiceCurrency,
  PaymentPlanInvoiceRelationship,
} from '../types'

const props = defineProps<{
  context: InvoiceDetailContext
  showCreateAction?: boolean
}>()

const invoice = computed<Invoice | null>(() =>
  props.context.invoice() as unknown as Invoice | null,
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
    || paymentPlanSettings()?.enable_payment_plans !== true
    || paymentPlanSettings()?.show_payment_plan_panel_on_invoice_detail !== true
  ) {
    return false
  }

  const isInstallmentInvoice = linkedPlans.value.some((plan) =>
    plan.installments.some((installment) => installment.invoice_id === currentInvoice.id),
  )
  const isOriginalInvoice = linkedPlans.value.some((plan) =>
    plan.original_invoice.id === currentInvoice.id,
  )

  return currentInvoice.type === 'INVOICE'
    && currentInvoice.due_amount > 0
    && currentInvoice.paid_status !== 'PAID'
    && currentInvoice.related_invoice_id == null
    && !isInstallmentInvoice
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

function installmentForInvoice(
  plan: PaymentPlanInvoiceRelationship,
): PaymentPlanInvoiceRelationship['installments'][number] | undefined {
  return plan.installments.find((installment) => installment.invoice_id === invoice.value?.id)
}

function planCurrency(): InvoiceCurrency | null {
  return invoice.value?.currency ?? invoice.value?.customer?.currency ?? null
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
  >
    <template #header>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-heading">Payment Plans</h2>
          <p class="mt-1 text-sm text-muted">
            View the financing relationship for this invoice.
          </p>
        </div>
        <router-link
          v-if="canStartPaymentPlan"
          :to="`/admin/modules/payment-plan/create?invoice=${invoice.id}`"
          class="inline-flex rounded-lg"
        >
          <BaseButton tag="span" variant="primary-outline">
            Create Payment Plan
          </BaseButton>
        </router-link>
      </div>
    </template>

    <div class="divide-y divide-line-light">
      <div
        v-for="plan in linkedPlans"
        :key="plan.id"
        class="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
      >
        <div>
          <router-link
              :to="`/admin/modules/payment-plan/${plan.id}`"
            class="font-medium text-primary-600 hover:text-primary-700"
          >
            {{ plan.reference }}
          </router-link>
          <div class="mt-1 text-xs text-muted">
            {{ plan.status }} · {{ plan.installment_progress.paid }} / {{ plan.installment_progress.total }} installments
          </div>
          <div class="mt-1 text-xs text-body">
            {{
              plan.invoice_generation_mode === 'child'
                ? 'Child invoice of parent'
                : 'Independent invoice'
            }}
          </div>
          <div v-if="plan.invoice_generation_mode === 'child'" class="mt-1 text-xs text-muted">
            Parent invoice:
            <router-link
              v-if="plan.original_invoice.id !== invoice.id"
              :to="`/admin/invoices/${plan.original_invoice.id}/view`"
              class="font-medium text-primary-600 hover:text-primary-700"
            >
              {{ plan.original_invoice.invoice_number }}
            </router-link>
            <span v-else class="font-medium text-body">This invoice</span>
          </div>
          <div v-if="installmentForInvoice(plan)" class="mt-1 text-xs text-muted">
            Installment reference:
            <span class="font-medium text-body">
              {{ installmentForInvoice(plan)?.invoice_reference || '-' }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <BaseFormatMoney
            :amount="plan.financed_total"
            :currency="planCurrency()"
            class="font-medium text-heading"
          />
          <router-link
            v-if="plan.actions.edit"
            :to="`/admin/modules/payment-plan/${plan.id}/edit`"
            class="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Edit
          </router-link>
        </div>
      </div>
    </div>
  </BaseCard>
</template>
