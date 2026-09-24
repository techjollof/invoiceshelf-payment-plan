import type { PaymentPlanRouter } from './runtime'

export interface InvoiceCreateContext {
  isEdit: () => boolean
  isRecurring: () => boolean
  can: (ability: string) => boolean
  total: () => number
  currency: () => unknown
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
  registerInvoiceCreateSection?: (contribution: {
    id: string
    priority?: number
    component: unknown
  }) => () => void
  registerInvoiceCreateSaveHook?: (
    contribution: InvoiceCreateSaveHookContribution,
  ) => () => void
  registerInvoiceDetailPanel?: (contribution: {
    id: string
    priority?: number
    component: unknown
  }) => () => void
  notify(
    type: 'success' | 'error' | 'warning' | 'info',
    message: string,
  ): void
}
