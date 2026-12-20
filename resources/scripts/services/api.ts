import type { PaymentPlanHttpClient } from '../runtime'
import { paymentPlanClient } from '../runtime'
import type {
  Invoice,
  PaymentPlan,
  PaymentPlanInvoiceRelationship,
  PaymentPlanInstallment,
  PaymentPlanListParams,
  CreatePaymentPlanData,
  PaymentPlanProgress,
  InstallmentGenerationResult,
  PaymentPlanSettings,
} from '../types';

export interface PaymentPlanAdministrationSettings {
  enabled: boolean
}

const BASE_PATH = '/api/v1/payment-plans';
const byInvoiceCache = new Map<number, Promise<{ data: PaymentPlanInvoiceRelationship[]; meta?: any }>>()
let settingsRequest: Promise<PaymentPlanSettings> | null = null

export const paymentPlanApi = {
  client: null as PaymentPlanHttpClient | null,

  setClient(client: PaymentPlanHttpClient): void {
    this.client = client
    byInvoiceCache.clear()
    settingsRequest = null
  },

  async list(params: PaymentPlanListParams = {}): Promise<{ data: PaymentPlan[]; meta?: any }> {
    const client = this.client ?? paymentPlanClient()
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const response = await client.get<{ data: PaymentPlan[]; meta?: any }>(
      `${BASE_PATH}?${searchParams.toString()}`,
    );
    return response.data;
  },

  async get(id: number): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: PaymentPlan }>(`${BASE_PATH}/${id}`);
    return response.data.data;
  },

  async byInvoice(invoiceId: number): Promise<{ data: PaymentPlanInvoiceRelationship[]; meta?: any }> {
    const cached = byInvoiceCache.get(invoiceId)

    if (cached) {
      return cached
    }

    const client = this.client ?? paymentPlanClient()
    const request = client.get<{ data: PaymentPlanInvoiceRelationship[]; meta?: any }>(
      `${BASE_PATH}/by-invoice/${invoiceId}`,
    ).then((response) => response.data)
      .catch((error: unknown) => {
        byInvoiceCache.delete(invoiceId)
        throw error
      })

    byInvoiceCache.set(invoiceId, request)

    return request
  },

  async listMetadata(invoiceIds: readonly number[]): Promise<Array<{
    reference: string
    original_invoice_id: number
    installments: Array<{ invoice_id: number | null; installment_number: number }>
  }>> {
    if (!invoiceIds.length) return []
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: Array<{
      reference: string
      original_invoice_id: number
      installments: Array<{ invoice_id: number | null; installment_number: number }>
    }> }>(`${BASE_PATH}/by-invoices`, { invoice_ids: invoiceIds })
    return response.data.data
  },

  async searchEligibleInvoices(
    search = '',
    limit = 20,
  ): Promise<{ data: Invoice[] }> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: Invoice[] }>(
      `${BASE_PATH}/eligible-invoices`,
      { params: { search, limit } },
    )

    return response.data
  },

  async getEligibleInvoice(invoiceId: number): Promise<Invoice> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: Invoice }>(
      `${BASE_PATH}/eligible-invoices/${invoiceId}`,
    )

    return response.data.data
  },

  async create(data: CreatePaymentPlanData): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(BASE_PATH, data);
    byInvoiceCache.delete(data.original_invoice_id)
    return response.data.data;
  },

  async update(id: number, data: Partial<CreatePaymentPlanData>): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlan }>(`${BASE_PATH}/${id}`, data);
    return response.data.data;
  },

  async confirm(id: number): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(`${BASE_PATH}/${id}/confirm`);
    return response.data.data;
  },

  async cancel(id: number): Promise<{ message: string }> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ message: string }>(`${BASE_PATH}/${id}/cancel`);
    return response.data;
  },

  async delete(id: number): Promise<{ message: string }> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.delete<{ message: string }>(`${BASE_PATH}/${id}`)
    return response.data
  },

  async getProgress(id: number): Promise<PaymentPlanProgress> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<PaymentPlanProgress>(`${BASE_PATH}/${id}/progress`);
    return response.data;
  },

  async updatePenalty(id: number, data: Record<string, unknown>): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlan }>(`${BASE_PATH}/${id}/penalty`, data)
    return response.data.data
  },

  async bulkUpdatePenalty(planIds: number[], data: Record<string, unknown>): Promise<PaymentPlan[]> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlan[] }>('/api/v1/payment-plans/penalty/bulk', {
      payment_plan_ids: planIds,
      ...data,
    })
    return response.data.data
  },

  async waiveCharge(paymentPlanId: number, chargeId: number, reason: string): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/charges/${chargeId}/waive`,
      { reason },
    )
    return response.data.data
  },

  async updateInstallmentPenalty(
    paymentPlanId: number,
    installmentId: number,
    enabled: boolean | null,
    reason: string,
  ): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/${installmentId}/penalty`,
      { enabled, reason },
    )
    return response.data.data
  },

  async listInstallments(paymentPlanId: number): Promise<PaymentPlanInstallment[]> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{
      data?: PaymentPlanInstallment[]
    } | PaymentPlanInstallment[]>(`${BASE_PATH}/${paymentPlanId}/installments`);
    return Array.isArray(response.data) ? response.data : (response.data.data ?? []);
  },

  async deleteInstallment(paymentPlanId: number, installmentId: number): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.delete<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/${installmentId}`,
    )
    return response.data.data
  },

  async mergeInstallments(
    paymentPlanId: number,
    installmentIds: number[],
    dueDate?: string,
  ): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/merge`,
      {
        installment_ids: installmentIds,
        due_date: dueDate || undefined,
      },
    )
    return response.data.data
  },

  async splitInstallment(
    paymentPlanId: number,
    installmentId: number,
    installments: Array<{ due_date: string; amount: number }>,
  ): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/${installmentId}/split`,
      { installments },
    )
    return response.data.data
  },

  async rescheduleInstallments(
    paymentPlanId: number,
    installments: Array<{ id: number; due_date: string }>,
  ): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/reschedule`,
      { installments },
    )
    return response.data.data
  },

  async recalculateSchedule(paymentPlanId: number): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(
      `${BASE_PATH}/${paymentPlanId}/installments/recalculate`,
    )
    return response.data.data
  },

  async generateInvoice(paymentPlanId: number, installmentId: number): Promise<InstallmentGenerationResult> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{
      message: string
      invoice: InstallmentGenerationResult['invoice']
    }>(
      `${BASE_PATH}/${paymentPlanId}/installments/${installmentId}/generate-invoice`
    );
    return {
      invoice: response.data.invoice,
    };
  },

  async generateBatchInvoices(paymentPlanId: number): Promise<{ results: InstallmentGenerationResult[] }> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ results: InstallmentGenerationResult[] }>(
      `${BASE_PATH}/${paymentPlanId}/installments/generate-batch`,
    );
    return response.data;
  },

  async getSettings(): Promise<PaymentPlanSettings> {
    if (settingsRequest) {
      return settingsRequest
    }

    const client = this.client ?? paymentPlanClient()
    settingsRequest = client.get<{ data: PaymentPlanSettings }>(`${BASE_PATH}/settings`)
      .then((response) => response.data.data)
      .catch((error: unknown) => {
        settingsRequest = null
        throw error
      })

    return settingsRequest
  },

  async updateSettings(settings: PaymentPlanSettings): Promise<PaymentPlanSettings> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlanSettings }>(
      `${BASE_PATH}/settings`,
      settings,
    )
    settingsRequest = Promise.resolve(response.data.data)

    return response.data.data
  },

  async getAdministrationSettings(): Promise<PaymentPlanAdministrationSettings> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: PaymentPlanAdministrationSettings }>(
      `${BASE_PATH}/administration`,
    )

    return response.data.data
  },

  async updateAdministrationSettings(
    settings: PaymentPlanAdministrationSettings,
  ): Promise<PaymentPlanAdministrationSettings> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlanAdministrationSettings }>(
      `${BASE_PATH}/administration`,
      settings,
    )
    settingsRequest = null

    return response.data.data
  },
};
