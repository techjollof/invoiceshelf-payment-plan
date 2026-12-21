import {
  configurePaymentPlanRuntime,
  resetPaymentPlanCurrency,
  setPaymentPlanSettings,
  type PaymentPlanRouter,
} from './runtime'
import { paymentPlanApi } from './services/api'
import { registerPaymentPlanPages } from './routes'
import { registerPaymentPlanInvoiceExtensions } from './integrations/invoices'
import type { InvoiceShelfExtensionApi } from '@invoiceshelf/modules/frontend'

const invoiceShelf = window.InvoiceShelf

invoiceShelf.booting((_app, router: PaymentPlanRouter, extensions: InvoiceShelfExtensionApi) => {
  configurePaymentPlanRuntime(extensions.client, router, extensions.notify)
  paymentPlanApi.setClient(extensions.client)
  extensions.on('company:changing', () => {
    resetPaymentPlanCurrency()
  })
  registerPaymentPlanPages(extensions)
  registerPaymentPlanInvoiceExtensions(extensions)
  void paymentPlanApi.getSettings()
    .then(setPaymentPlanSettings)
    .catch(() => undefined)
})
