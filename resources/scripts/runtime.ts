import { reactive, ref } from 'vue'
import type { InvoiceCurrency, PaymentPlanSettings } from './types'

export interface PaymentPlanHttpClient {
  get<T = unknown>(
    url: string,
    config?: { params?: Record<string, unknown> },
  ): Promise<{ data: T }>
  post<T = unknown>(url: string, data?: unknown): Promise<{ data: T }>
  put<T = unknown>(url: string, data?: unknown): Promise<{ data: T }>
  delete<T = unknown>(url: string): Promise<{ data: T }>
}

export interface PaymentPlanRoute {
  path: string
  query: Record<string, unknown>
  params: Record<string, unknown>
}

export interface PaymentPlanRouter {
  currentRoute: { value: PaymentPlanRoute }
  push(to: unknown): Promise<unknown> | unknown
}

let httpClient: PaymentPlanHttpClient | null = null
let router: PaymentPlanRouter | null = null
let notifier: ((type: 'success' | 'error' | 'warning' | 'info', message: string) => void) | null = null
const companyCurrency = ref<InvoiceCurrency | null>(null)
let currencyRequest: Promise<InvoiceCurrency | null> | null = null
const settings = ref<PaymentPlanSettings | null>(null)

export type PaymentPlanFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'days'
export type PaymentPlanInterestType = 'none' | 'percentage' | 'fixed'
export type PaymentPlanScheduleType = 'automatic' | 'manual'

export const invoiceCreatePaymentPlanState = reactive({
  enabled: false,
  downPaymentAmount: '0',
  interestType: 'none' as PaymentPlanInterestType,
  interestRate: '0',
  interestAmount: '0',
  scheduleType: 'automatic' as PaymentPlanScheduleType,
  invoiceGenerationMode: 'child' as 'child' | 'independent',
  installmentCount: 12,
  frequency: 'monthly' as PaymentPlanFrequency,
  frequencyIntervalDays: 30,
  firstDueDate: getDefaultFirstDueDate(),
  firstDueDateTouched: false,
  manualInstallments: [] as Array<{ dueDate: string; amount: string }>,
})

export function resetInvoiceCreatePaymentPlanState(
  invoiceDate?: string | null,
  dueDate?: string | null,
): void {
  const firstDueDate = calculateFirstDueDate(
    settings.value,
    invoiceDate,
    dueDate,
  )

  Object.assign(invoiceCreatePaymentPlanState, {
    enabled: false,
    downPaymentAmount: '0',
    interestType: settings.value?.default_interest_type ?? 'none',
    interestRate: '0',
    interestAmount: '0',
    scheduleType: settings.value?.default_schedule_mode ?? 'automatic',
    invoiceGenerationMode: settings.value?.default_invoice_relationship ?? 'child',
    installmentCount: settings.value?.default_installment_count ?? 12,
    frequency: settings.value?.default_frequency ?? 'monthly',
    frequencyIntervalDays: settings.value?.default_frequency_interval_days ?? 30,
    firstDueDate,
    firstDueDateTouched: false,
    manualInstallments: [],
  })
}

export function setPaymentPlanSettings(value: PaymentPlanSettings): void {
  settings.value = value
}

export function paymentPlanSettings(): PaymentPlanSettings | null {
  return settings.value
}

export function paymentPlanAvailable(): boolean {
  return settings.value?.global_enabled === true
    && settings.value?.enable_payment_plans === true
}

export function calculateFirstDueDate(
  value: PaymentPlanSettings | null,
  invoiceDate?: string | null,
  dueDate?: string | null,
): string {
  const rule = value?.default_first_due_date_rule ?? 'invoice_due_date'
  const days = Math.max(0, value?.default_first_due_date_days ?? 0)

  if (rule === 'invoice_due_date' && dueDate) return dueDate.slice(0, 10)

  const base = rule === 'days_after_invoice_date' && invoiceDate
    ? new Date(`${invoiceDate.slice(0, 10)}T00:00:00`)
    : new Date()

  if (rule === 'days_after_confirmation' || rule === 'days_after_invoice_date') {
    base.setDate(base.getDate() + days)
  }

  return formatDateInput(base)
}

export function configurePaymentPlanRuntime(
  client: PaymentPlanHttpClient,
  paymentPlanRouter: PaymentPlanRouter,
  notify?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void,
): void {
  httpClient = client
  router = paymentPlanRouter
  notifier = notify ?? null
  companyCurrency.value = null
  currencyRequest = null
}

export function paymentPlanNotify(
  type: 'success' | 'error' | 'warning' | 'info',
  message: string,
): void {
  notifier?.(type, message)
}

export function paymentPlanClient(): PaymentPlanHttpClient {
  if (!httpClient) {
    throw new Error('Payment Plan runtime has not been initialized.')
  }

  return httpClient
}

export function paymentPlanRouter(): PaymentPlanRouter {
  if (!router) {
    throw new Error('Payment Plan router has not been initialized.')
  }

  return router
}

export function paymentPlanRoute(): PaymentPlanRoute {
  return paymentPlanRouter().currentRoute.value
}

export function paymentPlanCurrency(): InvoiceCurrency | null {
  return companyCurrency.value
}

export function resetPaymentPlanCurrency(): void {
  companyCurrency.value = null
  currencyRequest = null
}

export async function loadPaymentPlanCurrency(): Promise<InvoiceCurrency | null> {
  if (companyCurrency.value) {
    return companyCurrency.value
  }

  if (currencyRequest) {
    return currencyRequest
  }

  const request = paymentPlanClient().get<{
    current_company_currency?: InvoiceCurrency | null
  }>('/api/v1/bootstrap')
  const pending = request
    .then((response) => {
      if (currencyRequest === pending) {
        companyCurrency.value = response.data.current_company_currency ?? null
      }

      return response.data.current_company_currency ?? null
    })
    .catch((error: unknown) => {
      if (currencyRequest === pending) {
        currencyRequest = null
      }

      throw error
    })

  currencyRequest = pending

  return pending
}

function getDefaultFirstDueDate(): string {
  const date = new Date()
  date.setMonth(date.getMonth() + 1, 1)

  return formatDateInput(date)
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
