import { computed, reactive, ref } from 'vue'
import { paymentPlanApi } from '../services/api';
import type { PaymentPlan, PaymentPlanListParams, CreatePaymentPlanData, PaymentPlanProgress } from '../types';

const plans = ref<PaymentPlan[]>([])
const currentPlan = ref<PaymentPlan | null>(null)
const progress = ref<PaymentPlanProgress | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const pagination = ref({
  current_page: 1,
  last_page: 1,
  per_page: 15,
  total: 0,
})

export function usePaymentPlanStore() {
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

  async function deletePlan(id: number) {
    loading.value = true
    error.value = null
    try {
      await paymentPlanApi.delete(id)
      plans.value = plans.value.filter((plan) => plan.id !== id)
      if (currentPlan.value?.id === id) {
        currentPlan.value = null
      }
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to delete payment plan'
      throw e
    } finally {
      loading.value = false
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

  async function updatePenalty(id: number, data: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.updatePenalty(id, data))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to update penalty settings'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateInstallmentPenalty(
    paymentPlanId: number,
    installmentId: number,
    enabled: boolean | null,
    reason: string,
  ) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.updateInstallmentPenalty(paymentPlanId, installmentId, enabled, reason))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to update installment penalty settings'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function bulkUpdatePenalty(planIds: number[], data: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const updated = await paymentPlanApi.bulkUpdatePenalty(planIds, data)
      updated.forEach(replacePlan)
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to update penalty settings'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function waiveCharge(paymentPlanId: number, chargeId: number, reason: string) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.waiveCharge(paymentPlanId, chargeId, reason))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to waive penalty charge'
      throw e
    } finally {
      loading.value = false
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

  function replacePlan(plan: PaymentPlan): void {
    const index = plans.value.findIndex(p => p.id === plan.id)
    if (index !== -1) {
      plans.value[index] = plan
    }
    currentPlan.value = plan
  }

  async function deleteInstallment(paymentPlanId: number, installmentId: number) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.deleteInstallment(paymentPlanId, installmentId))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to delete installment'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function mergeInstallments(paymentPlanId: number, installmentIds: number[], dueDate?: string) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.mergeInstallments(paymentPlanId, installmentIds, dueDate))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to merge installments'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function splitInstallment(
    paymentPlanId: number,
    installmentId: number,
    installments: Array<{ due_date: string; amount: number }>,
  ) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.splitInstallment(paymentPlanId, installmentId, installments))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to split installment'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function rescheduleInstallments(
    paymentPlanId: number,
    installments: Array<{ id: number; due_date: string }>,
  ) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.rescheduleInstallments(paymentPlanId, installments))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to reschedule installments'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function recalculateSchedule(paymentPlanId: number) {
    loading.value = true
    error.value = null
    try {
      replacePlan(await paymentPlanApi.recalculateSchedule(paymentPlanId))
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to recalculate schedule'
      throw e
    } finally {
      loading.value = false
    }
  }

  function clearCurrentPlan() {
    currentPlan.value = null;
    progress.value = null;
  }

  function clearError() {
    error.value = null;
  }

  return reactive({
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
    deletePlan,
    fetchProgress,
    updatePenalty,
    updateInstallmentPenalty,
    bulkUpdatePenalty,
    waiveCharge,
    generateInstallmentInvoice,
    generateBatchInvoices,
    deleteInstallment,
    mergeInstallments,
    splitInstallment,
    rescheduleInstallments,
    recalculateSchedule,
    clearCurrentPlan,
    clearError,
  })
}
