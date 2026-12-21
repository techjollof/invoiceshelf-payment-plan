import InvoiceCreatePaymentPlan from '../components/InvoiceCreatePaymentPlan.vue'
import InvoiceCreatePaymentPlanAction from '../components/InvoiceCreatePaymentPlanAction.vue'
import InvoiceDetailPaymentPlanAction from '../components/InvoiceDetailPaymentPlanAction.vue'
import InvoiceDetailPaymentPlans from '../components/InvoiceDetailPaymentPlans.vue'
import InvoicePaymentPlanRow from '../components/InvoicePaymentPlanRow.vue'
import PaymentPlansList from '../pages/PaymentPlansList.vue'
import InvoicePaymentPlanAction from '../components/InvoicePaymentPlanAction.vue'
import { paymentPlanApi } from '../services/api'
import {
  invoiceCreatePaymentPlanState,
  paymentPlanAvailable,
  paymentPlanSettings,
  paymentPlanRouter,
} from '../runtime'
import {
  invoiceCurrencyFromCode,
  type InvoiceFormContext,
} from '../host'
import type { InvoiceShelfExtensionApi } from '@invoiceshelf/modules/frontend'
import { toPaymentPlanMinorUnits } from '../utils/money'

export function registerPaymentPlanInvoiceExtensions(
  extensions: InvoiceShelfExtensionApi,
): void {
  extensions.registerEntityListView({
    id: 'payment-plan.list',
    entity: 'invoice',
    label: 'Payment Plans',
    icon: 'DocumentTextIcon',
    component: PaymentPlansList,
    visible: paymentPlanAvailable,
  })

  extensions.registerEntityListRow('invoice', {
    id: 'payment-plan.invoice-row',
    priority: 80,
    component: InvoicePaymentPlanRow,
  })

  extensions.registerEntityListMetadata({
    id: 'payment-plan.invoice-metadata',
    entity: 'invoice',
    async load(records) {
      const plans = await paymentPlanApi.listMetadata(records.map((record) => record.id))
      const metadata: Record<number, Record<string, unknown>> = {}

      for (const plan of plans) {
        metadata[plan.original_invoice_id] = {
          paymentPlan: { role: 'parent', reference: plan.reference },
        }
        for (const installment of plan.installments) {
          if (installment.invoice_id === null) continue
          metadata[installment.invoice_id] = {
            paymentPlan: {
              role: 'child',
              reference: plan.reference,
              installmentNumber: installment.installment_number,
              parentInvoiceId: plan.original_invoice_id,
            },
          }
        }
      }

      return metadata
    },
  })

  extensions.registerCreateAction({
    id: 'payment-plan.create',
    label: 'New Payment Plan',
    icon: 'DocumentTextIcon',
    to: '/admin/modules/payment-plan/create',
    ability: 'payment-plan:create',
    visible: paymentPlanAvailable,
  })

  extensions.registerEntityAction('invoice', 'list', {
    id: 'payment-plan.invoice-action',
    priority: 80,
    component: InvoicePaymentPlanAction,
  })

  extensions.registerEntityAction('invoice', 'detail', {
    id: 'payment-plan.invoice-detail-action',
    priority: 80,
    component: InvoiceDetailPaymentPlanAction,
  })

  extensions.registerEntityAction('invoice', 'form', {
    id: 'payment-plan.invoice-create-action',
    priority: 80,
    component: InvoiceCreatePaymentPlanAction,
  })

  extensions.registerEntityFormSection('invoice', {
    id: 'payment-plan.invoice-create',
    priority: 80,
    component: InvoiceCreatePaymentPlan,
    props: { showToggle: false },
  })

  extensions.registerEntitySaveHook('invoice', {
    id: 'payment-plan.invoice-create-save',
    priority: 80,
    async handle(savedInvoice, context): Promise<boolean> {
      if (
        !invoiceCreatePaymentPlanState.enabled
        || context.isEdit()
        || context.isRecurring()
        || !context.can('payment-plan:create')
        || !paymentPlanAvailable()
        || paymentPlanSettings()?.show_create_payment_plan_on_invoice_create !== true
      ) {
        return false
      }

      const currency = invoiceCurrencyFromCode(context.currencyCode())
      const invoiceTotal = context.total() ?? 0

      try {
        const plan = await paymentPlanApi.create({
          original_invoice_id: savedInvoice.id,
          down_payment_amount: Math.min(
            invoiceTotal,
            toPaymentPlanMinorUnits(
              invoiceCreatePaymentPlanState.downPaymentAmount,
              currency,
            ),
          ),
          interest_type: invoiceCreatePaymentPlanState.interestType,
          interest_rate: invoiceCreatePaymentPlanState.interestType === 'percentage'
            ? Math.round(parsePercentage(invoiceCreatePaymentPlanState.interestRate) * 100)
            : 0,
          interest_amount: invoiceCreatePaymentPlanState.interestType === 'fixed'
            ? toPaymentPlanMinorUnits(invoiceCreatePaymentPlanState.interestAmount, currency)
            : 0,
          schedule_type: invoiceCreatePaymentPlanState.scheduleType,
          invoice_generation_mode: invoiceCreatePaymentPlanState.invoiceGenerationMode,
          installment_count: Math.max(
            1,
            Math.trunc(Number(invoiceCreatePaymentPlanState.installmentCount) || 1),
          ),
          frequency: invoiceCreatePaymentPlanState.frequency,
          frequency_interval_days: invoiceCreatePaymentPlanState.frequency === 'days'
            ? Math.max(
              1,
              Math.trunc(Number(invoiceCreatePaymentPlanState.frequencyIntervalDays) || 1),
            )
            : undefined,
          first_due_date: invoiceCreatePaymentPlanState.scheduleType === 'manual'
            ? invoiceCreatePaymentPlanState.manualInstallments[0]?.dueDate
              ?? invoiceCreatePaymentPlanState.firstDueDate
            : invoiceCreatePaymentPlanState.firstDueDateTouched
              ? invoiceCreatePaymentPlanState.firstDueDate
              : undefined,
          installments: invoiceCreatePaymentPlanState.scheduleType === 'manual'
            ? invoiceCreatePaymentPlanState.manualInstallments.map((installment) => ({
              due_date: installment.dueDate,
              amount: toPaymentPlanMinorUnits(installment.amount, currency),
            }))
            : undefined,
        })

        await paymentPlanRouter().push(`/admin/modules/payment-plan/${plan.id}`)
      } catch (error: unknown) {
        extensions.notify('error', paymentPlanErrorMessage(error))
        await paymentPlanRouter().push(`/admin/invoices/${savedInvoice.id}/view`)
      }

      return true
    },
  })

  extensions.registerEntityPanel('invoice', {
    id: 'payment-plan.invoice-detail',
    priority: 80,
    component: InvoiceDetailPaymentPlans,
    props: { showCreateAction: false },
    visible: () => paymentPlanSettings()?.show_payment_plan_panel_on_invoice_detail === true,
  })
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
