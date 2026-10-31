import type { PaymentPlanRouter } from './runtime'

export interface InvoiceCreateContext {
  isEdit: () => boolean
  isRecurring: () => boolean
  can: (ability: string) => boolean
  total: () => number
  currency: () => unknown
  invoiceDate?: () => string | null
  dueDate?: () => string | null
}

export interface InvoiceCreateSaveHookContribution {
  id: string
  priority?: number
  visible?: () => boolean
  handle(
    savedInvoice: { id: number },
    context: InvoiceCreateContext,
  ): boolean | void | Promise<boolean | void>
}

export interface InvoiceDetailContext {
  invoice: () => Record<string, unknown> | null
  can: (ability: string) => boolean
}

export interface InvoiceActionContext {
  invoice: () => Record<string, unknown> | null
  isDetailView: () => boolean
  can: (ability: string) => boolean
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
  registerInvoiceAction?: (contribution: {
    id: string
    priority?: number
    component: unknown
    visible?: () => boolean
    props?: Record<string, unknown>
  }) => () => void
  registerInvoiceDetailAction?: (contribution: {
    id: string
    priority?: number
    component: unknown
    visible?: () => boolean
    props?: Record<string, unknown>
  }) => () => void
  registerInvoiceCreateAction?: (contribution: {
    id: string
    priority?: number
    component: unknown
    visible?: () => boolean
    props?: Record<string, unknown>
  }) => () => void
  registerInvoiceCreateSection?: (contribution: {
    id: string
    priority?: number
    component: unknown
    props?: Record<string, unknown>
    visible?: () => boolean
  }) => () => void
  registerInvoiceCreateSaveHook?: (
    contribution: InvoiceCreateSaveHookContribution,
  ) => () => void
  registerInvoiceDetailPanel?: (contribution: {
    id: string
    priority?: number
    component: unknown
    props?: Record<string, unknown>
    visible?: () => boolean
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
