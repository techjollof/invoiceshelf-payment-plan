import {
  configurePaymentPlanRuntime,
  resetPaymentPlanCurrency,
  setPaymentPlanSettings,
  type PaymentPlanRouter,
} from './runtime'
import { paymentPlanApi } from './services/api'
import { registerPaymentPlanPages, type PaymentPlanExtensionApi } from './routes'
import { registerPaymentPlanInvoiceExtensions } from './integrations/invoices'

const invoiceShelf = (window as unknown as {
  InvoiceShelf: {
    booting(callback: (app: unknown, router: PaymentPlanRouter, extensions: PaymentPlanExtensionApi) => void): void
  }
}).InvoiceShelf

invoiceShelf.booting((_app, router, extensions) => {
  configurePaymentPlanRuntime(extensions.client, router, extensions.notify)
  paymentPlanApi.setClient(extensions.client)
  extensions.on?.('company:changing', () => {
    resetPaymentPlanCurrency()
  })
  registerPaymentPlanPages(extensions)
  registerPaymentPlanInvoiceExtensions(extensions)
  void paymentPlanApi.getSettings()
    .then(setPaymentPlanSettings)
    .catch(() => undefined)
})
