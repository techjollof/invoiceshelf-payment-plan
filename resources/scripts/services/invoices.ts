import { paymentPlanClient } from '../runtime'
import type { Invoice } from '../types'

export const invoiceApi = {
  async list(): Promise<{ data: Invoice[] }> {
    const response = await paymentPlanClient().get<{ data: Invoice[] }>('/api/v1/invoices', {
      params: { limit: 'all' },
    })

    return response.data
  },
}
