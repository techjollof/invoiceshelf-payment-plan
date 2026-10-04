import InvoiceCreatePaymentPlan from '../components/InvoiceCreatePaymentPlan.vue'
import InvoiceCreatePaymentPlanAction from '../components/InvoiceCreatePaymentPlanAction.vue'
import InvoiceDetailPaymentPlanAction from '../components/InvoiceDetailPaymentPlanAction.vue'
import InvoiceDetailPaymentPlans from '../components/InvoiceDetailPaymentPlans.vue'
import InvoicePaymentPlanAction from '../components/InvoicePaymentPlanAction.vue'
import { paymentPlanApi } from '../services/api'
import {
  invoiceCreatePaymentPlanState,
  paymentPlanSettings,
  paymentPlanRouter,
} from '../runtime'
import type { InvoiceCreateContext, PaymentPlanExtensionApi } from '../host'
import type { InvoiceCurrency } from '../types'
import { toPaymentPlanMinorUnits } from '../utils/money'

export function registerPaymentPlanInvoiceExtensions(
  extensions: PaymentPlanExtensionApi,
): void {
  extensions.registerCreateAction?.({
    id: 'payment-plan.create',
    label: 'New Payment Plan',
    icon: 'DocumentTextIcon',
    to: '/admin/modules/payment-plan/create',
    ability: 'payment-plan:create',
    visible: () => paymentPlanSettings()?.enable_payment_plans === true,
  })

  extensions.registerInvoiceAction?.({
    id: 'payment-plan.invoice-action',
    priority: 80,
    component: InvoicePaymentPlanAction,
  })

  extensions.registerInvoiceDetailAction?.({
    id: 'payment-plan.invoice-detail-action',
    priority: 80,
    component: InvoiceDetailPaymentPlanAction,
  })

  extensions.registerInvoiceCreateAction?.({
    id: 'payment-plan.invoice-create-action',
    priority: 80,
    component: InvoiceCreatePaymentPlanAction,
  })

  if (extensions.registerInvoiceCreateSection) {
    extensions.registerInvoiceCreateSection({
      id: 'payment-plan.invoice-create',
      priority: 80,
      component: InvoiceCreatePaymentPlan,
      props: {
        showToggle: !extensions.registerInvoiceCreateAction,
      },
    })
  }

  if (extensions.registerInvoiceCreateSaveHook) {
    extensions.registerInvoiceCreateSaveHook({
      id: 'payment-plan.invoice-create-save',
      priority: 80,
      async handle(savedInvoice, context): Promise<boolean> {
        if (
          !invoiceCreatePaymentPlanState.enabled
          || context.isEdit()
          || context.isRecurring()
          || !context.can('payment-plan:create')
          || paymentPlanSettings()?.enable_payment_plans !== true
          || paymentPlanSettings()?.show_create_payment_plan_on_invoice_create !== true
        ) {
          return false
        }

        try {
          const plan = await paymentPlanApi.create({
            original_invoice_id: savedInvoice.id,
            down_payment_amount: Math.min(
              context.total(),
              toPaymentPlanMinorUnits(
                invoiceCreatePaymentPlanState.downPaymentAmount,
                invoiceCreateCurrency(context),
              ),
            ),
            interest_type: invoiceCreatePaymentPlanState.interestType,
            interest_rate: invoiceCreatePaymentPlanState.interestType === 'percentage'
              ? Math.round(parsePercentage(invoiceCreatePaymentPlanState.interestRate) * 100)
              : 0,
            interest_amount: invoiceCreatePaymentPlanState.interestType === 'fixed'
              ? toPaymentPlanMinorUnits(
                invoiceCreatePaymentPlanState.interestAmount,
                invoiceCreateCurrency(context),
              )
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
                amount: toPaymentPlanMinorUnits(
                  installment.amount,
                  invoiceCreateCurrency(context),
                ),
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
  }

  if (extensions.registerInvoiceDetailPanel) {
    extensions.registerInvoiceDetailPanel({
      id: 'payment-plan.invoice-detail',
      priority: 80,
      component: InvoiceDetailPaymentPlans,
      props: {
        showCreateAction: !extensions.registerInvoiceDetailAction,
      },
      visible: () => paymentPlanSettings()?.show_payment_plan_panel_on_invoice_detail === true,
    })
  }
}

function invoiceCreateCurrency(context: InvoiceCreateContext): InvoiceCurrency | null {
  return context.currency() as InvoiceCurrency | null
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
