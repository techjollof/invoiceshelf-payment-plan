import type { PaymentPlanRouter } from './runtime'
import type { InvoiceCurrency } from './types'

export interface InvoiceCreateContext {
  isEdit: () => boolean
  isRecurring: () => boolean
  can: (ability: string) => boolean
  total: () => number | null
  currencyCode: () => string | null
  date: () => string | null
  dueDate: () => string | null
}

export interface InvoiceEntityRecord {
  id: number
  number: string | null
  status: string | null
  paid_status: string | null
  type: string | null
  customer_id: number | null
  total: number | null
  due_amount: number | null
  currency_code: string | null
  related_invoice_id: number | null
}

export interface InvoiceEntityContext {
  entity: 'invoice'
  placement: 'list' | 'detail'
  record: () => InvoiceEntityRecord | null
  can: (ability: string | string[]) => boolean
  refresh: () => void | Promise<void>
}

export interface InvoiceListRowContext extends InvoiceEntityContext {
  metadata(): Readonly<Record<string, unknown>>
}

export interface InvoiceFormContext extends InvoiceCreateContext {
  entity: 'invoice'
  record: () => InvoiceEntityRecord | null
}

export interface PaymentPlanExtensionApi {
  readonly client: import('./runtime').PaymentPlanHttpClient
  readonly router: PaymentPlanRouter & {
    addRoute(parentName: string, route: {
      path: string
      name?: string
      props?: boolean
      component?: unknown
      redirect?: (to: {
        params: Record<string, unknown>
        query: Record<string, unknown>
        hash: string
      }) => unknown
      meta?: Record<string, unknown>
    }): () => void
  }
  registerPage(contribution: {
    id: string
    module: string
    path: string
    component: unknown
    meta?: Record<string, unknown>
  }): () => void
  registerCompanySettingsPage?: (contribution: {
    id: string
    path: string
    title: string
    icon: string
    priority?: number
    component: unknown
    meta?: Record<string, unknown>
  }) => () => void
  registerAdminSettingsPage?: (contribution: {
    id: string
    path: string
    title: string
    icon: string
    priority?: number
    component: unknown
    meta?: Record<string, unknown>
  }) => () => void
  registerCreateAction?: (contribution: {
    id: string
    label: string
    icon: string
    to: string
    ability?: string
    visible?: () => boolean
  }) => () => void
  registerEntityAction: (
    entity: 'invoice',
    placement: 'list' | 'detail' | 'form',
    contribution: {
      id: string
      priority?: number
      component: unknown
      visible?: () => boolean
      props?: Record<string, unknown>
    },
  ) => () => void
  registerEntityFormSection: (entity: 'invoice', contribution: {
    id: string
    priority?: number
    component: unknown
    props?: Record<string, unknown>
    visible?: () => boolean
  }) => () => void
  registerEntitySaveHook: (entity: 'invoice', contribution: {
    id: string
    priority?: number
    visible?: () => boolean
    handle(savedInvoice: InvoiceEntityRecord, context: InvoiceFormContext): boolean | void | Promise<boolean | void>
  }) => () => void
  registerEntityPanel: (entity: 'invoice', contribution: {
    id: string
    priority?: number
    component: unknown
    props?: Record<string, unknown>
    visible?: () => boolean
  }) => () => void
  registerEntityListView?: (contribution: {
    id: string
    entity: 'invoice'
    label: string
    icon: string
    component: unknown
    priority?: number
    visible?: () => boolean
  }) => () => void
  registerEntityListRow?: (entity: 'invoice', contribution: {
    id: string
    priority?: number
    component: unknown
    props?: Record<string, unknown>
    visible?: () => boolean
  }) => () => void
  registerEntityListMetadata?: (contribution: {
    id: string
    entity: 'invoice'
    priority?: number
    visible?: () => boolean
    load(records: readonly InvoiceEntityRecord[]): Promise<Record<number, Record<string, unknown>>>
  }) => () => void
  on?: (
    event: 'company:changing',
    listener: (payload: { previousCompanyId: number | null; companyId: number | null }) => void,
  ) => () => void
  notify(
    type: 'success' | 'error' | 'warning' | 'info',
    message: string,
  ): void
}

export function invoiceFromEntityRecord(record: InvoiceEntityRecord | null) {
  if (!record) return null

  return {
    id: record.id,
    invoice_number: record.number ?? '',
    total: record.total ?? 0,
    due_amount: record.due_amount ?? 0,
    paid_status: record.paid_status ?? '',
    type: record.type ?? '',
    related_invoice_id: record.related_invoice_id,
  }
}

export function invoiceCurrencyFromCode(currencyCode: string | null): InvoiceCurrency | null {
  if (!currencyCode) return null

  try {
    const formatter = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
    })
    const parts = formatter.formatToParts(12345.6)
    const part = (type: Intl.NumberFormatPartTypes) =>
      parts.find((value) => value.type === type)?.value

    return {
      precision: formatter.resolvedOptions().maximumFractionDigits ?? 2,
      symbol: part('currency') ?? currencyCode,
      thousand_separator: part('group') ?? ',',
      decimal_separator: part('decimal') ?? '.',
    }
  } catch {
    return null
  }
}
