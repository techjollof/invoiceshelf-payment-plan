<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePaymentPlanStore } from '../stores/payment-plan'
import type { PaymentPlan } from '../types'

const route = useRoute()
const router = useRouter()
const store = usePaymentPlanStore()

const planId = computed(() => Number(route.params.id))
const plan = ref<PaymentPlan | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const form = reactive({
  reference: '',
  original_amount: 0,
  down_payment_amount: 0,
  interest_type: 'none' as 'none' | 'percentage' | 'fixed',
  interest_rate: 0,
  interest_amount: 0,
  schedule_type: 'automatic' as 'automatic' | 'manual',
  installment_count: 12,
  frequency: 'monthly' as 'weekly' | 'biweekly' | 'monthly' | 'quarterly',
  first_due_date: '',
})

const manualInstallments = ref<Array<{ due_date: string; amount: number }>>([])
const financedBalance = computed(() => form.original_amount - form.down_payment_amount)
const interestAmount = computed(() => {
  if (form.interest_type === 'percentage') {
    return Math.round((financedBalance.value * form.interest_rate) / 10000)
  }

  return form.interest_type === 'fixed' ? form.interest_amount : 0
})
const financedTotal = computed(() => financedBalance.value + interestAmount.value)
const manualScheduleTotal = computed(() =>
  manualInstallments.value.reduce((total, installment) => total + Number(installment.amount || 0), 0),
)

const frequencyOptions = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Bi-weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
]

async function loadPlan(): Promise<void> {
  loading.value = true
  error.value = null

  try {
    const currentPlan = await store.fetchPlan(planId.value)
    plan.value = currentPlan

    if (currentPlan) {
      form.reference = currentPlan.reference
      form.original_amount = currentPlan.original_amount
      form.down_payment_amount = currentPlan.down_payment_amount
      form.interest_type = currentPlan.interest_type
      form.interest_rate = currentPlan.interest_rate
      form.interest_amount = currentPlan.interest_amount
      form.schedule_type = currentPlan.schedule_type
      form.installment_count = currentPlan.installment_count
      form.frequency = (currentPlan.frequency as typeof form.frequency) || 'monthly'
      form.first_due_date = currentPlan.first_due_date || ''
      manualInstallments.value = (currentPlan.installments || []).map((installment) => ({
        due_date: installment.due_date,
        amount: installment.amount,
      }))
    }
  } catch (loadError: any) {
    error.value = loadError.response?.data?.message || 'Failed to load payment plan'
  } finally {
    loading.value = false
  }
}

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount / 100)
}

async function submit(): Promise<void> {
  if (!plan.value) return

  loading.value = true
  error.value = null

  try {
    await store.updatePlan(planId.value, {
      reference: form.reference,
      down_payment_amount: form.down_payment_amount,
      interest_type: form.interest_type,
      interest_rate: form.interest_type === 'percentage' ? form.interest_rate : 0,
      interest_amount: form.interest_type === 'fixed' ? form.interest_amount : 0,
      schedule_type: form.schedule_type,
      installment_count: form.installment_count,
      frequency: form.schedule_type === 'automatic' ? form.frequency : undefined,
      first_due_date: form.schedule_type === 'automatic' ? form.first_due_date : undefined,
      installments: form.schedule_type === 'manual' ? manualInstallments.value : undefined,
    })
    router.push(`/admin/modules/payment-plan/${planId.value}`)
  } catch (submitError: any) {
    error.value = submitError.response?.data?.message || 'Failed to update payment plan'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void loadPlan()
})

watch(
  () => form.installment_count,
  (count) => {
    const next = Math.max(0, Number(count || 0))

    while (manualInstallments.value.length < next) {
      manualInstallments.value.push({ due_date: '', amount: 0 })
    }

    manualInstallments.value.splice(next)
  },
)
</script>

<template>
  <BasePage class="mx-auto max-w-5xl">
    <BasePageHeader title="Edit Payment Plan">
      <BaseBreadcrumb>
        <BaseBreadcrumbItem title="Home" to="/admin/dashboard" />
        <BaseBreadcrumbItem title="Payment Plans" to="/admin/modules/payment-plan" />
        <BaseBreadcrumbItem title="Edit" to="#" active />
      </BaseBreadcrumb>
    </BasePageHeader>

    <BaseErrorAlert v-if="error" class="mt-5" :errors="[error]" />

    <BaseCard v-if="plan" class="mt-5">
      <template #header>
        <h2 class="text-base font-semibold text-heading">
          {{ plan.reference }}
          <span class="font-normal text-muted">({{ plan.status }})</span>
        </h2>
      </template>

      <div class="space-y-6">
        <div
          v-if="plan.status !== 'draft'"
          class="rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
        >
          This plan is {{ plan.status }}. Financial fields cannot be modified.
        </div>

        <BaseInputGroup label="Reference" required>
          <BaseInput v-model="form.reference" :disabled="plan.status !== 'draft'" />
        </BaseInputGroup>

        <BaseInputGrid v-if="plan.status === 'draft'">
          <BaseInputGroup label="Original amount">
            <BaseInput :model-value="formatMoney(form.original_amount)" disabled />
          </BaseInputGroup>
          <BaseInputGroup label="Down payment" required>
            <BaseInput
              v-model.number="form.down_payment_amount"
              type="number"
              min="0"
              :max="form.original_amount"
              step="1"
            />
          </BaseInputGroup>
        </BaseInputGrid>

        <section v-if="plan.status === 'draft'" class="space-y-4 border-t border-line-default pt-6">
          <h3 class="text-base font-semibold text-heading">Interest</h3>
          <BaseRadio v-model="form.interest_type" id="edit-interest-none" name="interest" value="none" label="None" />
          <div class="flex flex-wrap items-end gap-3">
            <BaseRadio
              v-model="form.interest_type"
              id="edit-interest-percentage"
              name="interest"
              value="percentage"
              label="Percentage"
            />
            <BaseInputGroup v-if="form.interest_type === 'percentage'" label="Rate (basis points)">
              <BaseInput v-model.number="form.interest_rate" type="number" min="0" max="10000" step="1" />
            </BaseInputGroup>
          </div>
          <div class="flex flex-wrap items-end gap-3">
            <BaseRadio
              v-model="form.interest_type"
              id="edit-interest-fixed"
              name="interest"
              value="fixed"
              label="Fixed amount"
            />
            <BaseInputGroup v-if="form.interest_type === 'fixed'" label="Interest amount">
              <BaseInput v-model.number="form.interest_amount" type="number" min="0" step="1" />
            </BaseInputGroup>
          </div>
        </section>

        <section v-if="plan.status === 'draft'" class="space-y-4 border-t border-line-default pt-6">
          <h3 class="text-base font-semibold text-heading">Schedule</h3>
          <BaseRadio
            v-model="form.schedule_type"
            id="edit-schedule-automatic"
            name="schedule"
            value="automatic"
            label="Automatic"
          />

          <div v-if="form.schedule_type === 'automatic'" class="ml-7 border-l border-line-light pl-4">
            <BaseInputGrid>
              <BaseInputGroup label="Installment count" required>
                <BaseInput v-model.number="form.installment_count" type="number" min="1" max="1000" />
              </BaseInputGroup>
              <BaseInputGroup label="Frequency" required>
                <BaseSelectInput
                  v-model="form.frequency"
                  :options="frequencyOptions"
                  value-prop="id"
                  label-key="label"
                />
              </BaseInputGroup>
              <BaseInputGroup label="First due date" required>
                <BaseInput v-model="form.first_due_date" type="date" />
              </BaseInputGroup>
            </BaseInputGrid>
          </div>

          <BaseRadio
            v-model="form.schedule_type"
            id="edit-schedule-manual"
            name="schedule"
            value="manual"
            label="Manual"
          />

          <div v-if="form.schedule_type === 'manual'" class="ml-7 space-y-4 border-l border-line-light pl-4">
            <BaseInputGroup label="Installment count" class="max-w-48" required>
              <BaseInput v-model.number="form.installment_count" type="number" min="1" max="1000" />
            </BaseInputGroup>

            <div class="overflow-x-auto rounded-lg border border-line-default">
              <table class="min-w-full divide-y divide-line-default">
                <thead class="bg-surface-secondary">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">#</th>
                    <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Due date</th>
                    <th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted">Amount</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-line-light">
                  <tr v-for="(installment, index) in manualInstallments" :key="index">
                    <td class="px-4 py-3 text-sm text-body">{{ index + 1 }}</td>
                    <td class="px-4 py-3">
                      <BaseInput v-model="installment.due_date" type="date" />
                    </td>
                    <td class="px-4 py-3">
                      <BaseInput v-model.number="installment.amount" type="number" min="1" step="1" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="space-y-2 rounded-lg bg-surface-secondary p-4 text-sm">
              <div class="flex justify-between">
                <span class="text-body">Manual schedule total</span>
                <BaseFormatMoney :amount="manualScheduleTotal" class="font-semibold text-heading" />
              </div>
              <div class="flex justify-between">
                <span class="text-body">Financed total</span>
                <BaseFormatMoney :amount="financedTotal" class="font-semibold text-heading" />
              </div>
            </div>
          </div>
        </section>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3">
          <router-link :to="`/admin/modules/payment-plan/${planId}`">
            <BaseButton variant="white">Cancel</BaseButton>
          </router-link>
          <BaseButton
            v-if="plan.status === 'draft'"
            variant="primary"
            :loading="loading"
            @click="submit"
          >
            Save Changes
          </BaseButton>
        </div>
      </template>
    </BaseCard>

    <div v-else-if="loading" class="flex justify-center py-12">
      <BaseSpinner class="h-8 w-8 text-primary-500" />
    </div>
  </BasePage>
</template>
