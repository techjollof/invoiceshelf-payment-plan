import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { paymentPlanApi } from '../services/api';
import type { PaymentPlan, PaymentPlanListParams, CreatePaymentPlanData, PaymentPlanProgress } from '../types';

export const usePaymentPlanStore = defineStore('paymentPlan', () => {
  const plans = ref<PaymentPlan[]>([]);
  const currentPlan = ref<PaymentPlan | null>(null);
  const progress = ref<PaymentPlanProgress | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const pagination = ref({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  const filteredPlans = computed(() => plans.value);

  async function fetchPlans(params: PaymentPlanListParams = {}) {
    loading.value = true;
    error.value = null;
    try {
      const response = await paymentPlanApi.list(params);
      plans.value = response.data;
      if (response.meta) {
        pagination.value = response.meta;
      }
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to fetch payment plans';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchPlan(id: number) {
    loading.value = true;
    error.value = null;
    try {
      const plan = await paymentPlanApi.get(id);
      currentPlan.value = plan;
      return plan;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to fetch payment plan';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function createPlan(data: CreatePaymentPlanData) {
    loading.value = true;
    error.value = null;
    try {
      const plan = await paymentPlanApi.create(data);
      plans.value.unshift(plan);
      return plan;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to create payment plan';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function updatePlan(id: number, data: Partial<CreatePaymentPlanData>) {
    loading.value = true;
    error.value = null;
    try {
      const plan = await paymentPlanApi.update(id, data);
      const index = plans.value.findIndex(p => p.id === id);
      if (index !== -1) {
        plans.value[index] = plan;
      }
      if (currentPlan.value?.id === id) {
        currentPlan.value = plan;
      }
      return plan;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to update payment plan';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function confirmPlan(id: number) {
    loading.value = true;
    error.value = null;
    try {
      const plan = await paymentPlanApi.confirm(id);
      const index = plans.value.findIndex(p => p.id === id);
      if (index !== -1) {
        plans.value[index] = plan;
      }
      if (currentPlan.value?.id === id) {
        currentPlan.value = plan;
      }
      return plan;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to confirm payment plan';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function cancelPlan(id: number) {
    loading.value = true;
    error.value = null;
    try {
      await paymentPlanApi.cancel(id);
      const index = plans.value.findIndex(p => p.id === id);
      if (index !== -1) {
        plans.value[index].status = 'cancelled';
      }
      if (currentPlan.value?.id === id) {
        currentPlan.value.status = 'cancelled';
      }
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to cancel payment plan';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProgress(id: number) {
    loading.value = true;
    error.value = null;
    try {
      const prog = await paymentPlanApi.getProgress(id);
      progress.value = prog;
      return prog;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to fetch progress';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function generateInstallmentInvoice(paymentPlanId: number, installmentId: number) {
    loading.value = true;
    error.value = null;
    try {
      const result = await paymentPlanApi.generateInvoice(paymentPlanId, installmentId);
      // Refresh current plan to get updated installment data
      await fetchPlan(paymentPlanId);
      return result;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to generate installment invoice';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function generateBatchInvoices(paymentPlanId: number) {
    loading.value = true;
    error.value = null;
    try {
      const result = await paymentPlanApi.generateBatchInvoices(paymentPlanId);
      await fetchPlan(paymentPlanId);
      return result;
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to generate batch invoices';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function clearCurrentPlan() {
    currentPlan.value = null;
    progress.value = null;
  }

  function clearError() {
    error.value = null;
  }

  return {
    plans,
    currentPlan,
    progress,
    loading,
    error,
    pagination,
    filteredPlans,
    fetchPlans,
    fetchPlan,
    createPlan,
    updatePlan,
    confirmPlan,
    cancelPlan,
    fetchProgress,
    generateInstallmentInvoice,
    generateBatchInvoices,
    clearCurrentPlan,
    clearError,
  };
});
