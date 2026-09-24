import InvoiceCreatePaymentPlan from '../components/InvoiceCreatePaymentPlan.vue'
import InvoiceDetailPaymentPlans from '../components/InvoiceDetailPaymentPlans.vue'
import { paymentPlanApi } from '../services/api'
import {
  invoiceCreatePaymentPlanState,
  paymentPlanRouter,
} from '../runtime'
import type { PaymentPlanExtensionApi } from '../host'

export function registerPaymentPlanInvoiceExtensions(
  extensions: PaymentPlanExtensionApi,
): void {
  if (
    !extensions.registerInvoiceCreateSection
    || !extensions.registerInvoiceCreateSaveHook
    || !extensions.registerInvoiceDetailPanel
  ) {
    return
  }

  extensions.registerInvoiceCreateSection({
    id: 'payment-plan.invoice-create',
    priority: 80,
    component: InvoiceCreatePaymentPlan,
  })

  extensions.registerInvoiceCreateSaveHook({
    id: 'payment-plan.invoice-create-save',
    priority: 80,
    async handle(savedInvoice, context): Promise<boolean> {
      if (
        !invoiceCreatePaymentPlanState.enabled
        || context.isEdit()
        || context.isRecurring()
        || !context.can('payment-plan:create')
      ) {
        return false
      }

      try {
        const plan = await paymentPlanApi.create({
          original_invoice_id: savedInvoice.id,
          down_payment_amount: Math.min(
            context.total(),
            toMinor(invoiceCreatePaymentPlanState.downPaymentAmount),
          ),
          interest_type: invoiceCreatePaymentPlanState.interestType,
          interest_rate: invoiceCreatePaymentPlanState.interestType === 'percentage'
            ? Math.round(parsePercentage(invoiceCreatePaymentPlanState.interestRate) * 100)
            : 0,
          interest_amount: invoiceCreatePaymentPlanState.interestType === 'fixed'
            ? toMinor(invoiceCreatePaymentPlanState.interestAmount)
            : 0,
          schedule_type: 'automatic',
          installment_count: Math.max(
            1,
            Math.trunc(Number(invoiceCreatePaymentPlanState.installmentCount) || 1),
          ),
          frequency: invoiceCreatePaymentPlanState.frequency,
          first_due_date: invoiceCreatePaymentPlanState.firstDueDate,
          invoice_generation_mode: invoiceCreatePaymentPlanState.invoiceGenerationMode,
        })

        await paymentPlanRouter().push(`/admin/modules/payment-plan/${plan.id}`)
      } catch (error: unknown) {
        extensions.notify('error', paymentPlanErrorMessage(error))
        await paymentPlanRouter().push(`/admin/invoices/${savedInvoice.id}/view`)
      }

      return true
    },
  })

  extensions.registerInvoiceDetailPanel({
    id: 'payment-plan.invoice-detail',
    priority: 80,
    component: InvoiceDetailPaymentPlans,
  })
}

function toMinor(amount: string | number): number {
  const parsed = Number(String(amount || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed * 100)) : 0
}

function parsePercentage(rate: string | number): number {
  const parsed = Number(String(rate || 0).replace(/,/g, ''))

  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}

function paymentPlanErrorMessage(error: unknown): string {
  const responseMessage = (
    error as { response?: { data?: { message?: string } } }
  ).response?.data?.message

  return responseMessage ?? 'The invoice was saved, but the payment plan could not be created.'
}
