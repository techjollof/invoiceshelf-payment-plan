import { reactive } from 'vue'
import type { InvoiceCurrency } from './types'

export interface PaymentPlanHttpClient {
  get<T = unknown>(
    url: string,
    config?: { params?: Record<string, unknown> },
  ): Promise<{ data: T }>
  post<T = unknown>(url: string, data?: unknown): Promise<{ data: T }>
  put<T = unknown>(url: string, data?: unknown): Promise<{ data: T }>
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
let companyCurrency: InvoiceCurrency | null = null

export type PaymentPlanFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly'
export type PaymentPlanInterestType = 'none' | 'percentage' | 'fixed'
export type PaymentPlanInvoiceGenerationMode = 'child' | 'independent'
export type PaymentPlanScheduleType = 'automatic' | 'manual'

export const invoiceCreatePaymentPlanState = reactive({
  enabled: false,
  downPaymentAmount: '0',
  interestType: 'none' as PaymentPlanInterestType,
  interestRate: '0',
  interestAmount: '0',
  scheduleType: 'automatic' as PaymentPlanScheduleType,
  installmentCount: 12,
  frequency: 'monthly' as PaymentPlanFrequency,
  firstDueDate: getDefaultFirstDueDate(),
  invoiceGenerationMode: 'child' as PaymentPlanInvoiceGenerationMode,
  manualInstallments: [] as Array<{ dueDate: string; amount: string }>,
})

export function resetInvoiceCreatePaymentPlanState(): void {
  Object.assign(invoiceCreatePaymentPlanState, {
    enabled: false,
    downPaymentAmount: '0',
    interestType: 'none',
    interestRate: '0',
    interestAmount: '0',
    scheduleType: 'automatic',
    installmentCount: 12,
    frequency: 'monthly',
    firstDueDate: getDefaultFirstDueDate(),
    invoiceGenerationMode: 'child',
    manualInstallments: [],
  })
}

export function configurePaymentPlanRuntime(
  client: PaymentPlanHttpClient,
  paymentPlanRouter: PaymentPlanRouter,
): void {
  httpClient = client
  router = paymentPlanRouter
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
  return companyCurrency
}

export async function loadPaymentPlanCurrency(): Promise<InvoiceCurrency | null> {
  const response = await paymentPlanClient().get<{
    current_company_currency?: InvoiceCurrency | null
  }>('/api/v1/bootstrap')

  companyCurrency = response.data.current_company_currency ?? null

  return companyCurrency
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
