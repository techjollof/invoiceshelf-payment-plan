import type { PaymentPlanHttpClient } from '../runtime'
import { paymentPlanClient } from '../runtime'
import type {
  PaymentPlan,
  PaymentPlanInstallment,
  PaymentPlanListParams,
  CreatePaymentPlanData,
  PaymentPlanProgress,
  InstallmentGenerationResult,
  PaymentPlanSettings,
} from '../types';

const BASE_PATH = '/api/v1/payment-plans';

export const paymentPlanApi = {
  client: null as PaymentPlanHttpClient | null,

  setClient(client: PaymentPlanHttpClient): void {
    this.client = client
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

  async byInvoice(invoiceId: number): Promise<{ data: PaymentPlan[]; meta?: any }> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: PaymentPlan[]; meta?: any }>(
      `${BASE_PATH}/by-invoice/${invoiceId}`,
    );
    return response.data;
  },

  async create(data: CreatePaymentPlanData): Promise<PaymentPlan> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.post<{ data: PaymentPlan }>(BASE_PATH, data);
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

  async getProgress(id: number): Promise<PaymentPlanProgress> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<PaymentPlanProgress>(`${BASE_PATH}/${id}/progress`);
    return response.data;
  },

  async listInstallments(paymentPlanId: number): Promise<PaymentPlanInstallment[]> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{
      data?: PaymentPlanInstallment[]
    } | PaymentPlanInstallment[]>(`${BASE_PATH}/${paymentPlanId}/installments`);
    return Array.isArray(response.data) ? response.data : (response.data.data ?? []);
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
    const client = this.client ?? paymentPlanClient()
    const response = await client.get<{ data: PaymentPlanSettings }>(`${BASE_PATH}/settings`)
    return response.data.data
  },

  async updateSettings(settings: PaymentPlanSettings): Promise<PaymentPlanSettings> {
    const client = this.client ?? paymentPlanClient()
    const response = await client.put<{ data: PaymentPlanSettings }>(
      `${BASE_PATH}/settings`,
      settings,
    )
    return response.data.data
  },
};
