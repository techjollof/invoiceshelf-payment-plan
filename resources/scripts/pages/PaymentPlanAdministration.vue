<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { paymentPlanApi } from '../services/api'

const loading = ref(true)
const saving = ref(false)
const saved = ref(false)
const error = ref<string | null>(null)

const form = reactive({
  enabled: true,
})

async function load(): Promise<void> {
  loading.value = true
  error.value = null

  try {
    Object.assign(form, await paymentPlanApi.getAdministrationSettings())
  } catch {
    error.value = 'Unable to load Payment Plan administration settings.'
  } finally {
    loading.value = false
  }
}

async function save(): Promise<void> {
  saving.value = true
  saved.value = false
  error.value = null

  try {
    Object.assign(form, await paymentPlanApi.updateAdministrationSettings({ ...form }))
    saved.value = true
  } catch (saveError: unknown) {
    error.value = (saveError as { response?: { data?: { message?: string } } })
      .response?.data?.message ?? 'Unable to save Payment Plan administration settings.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold text-heading">Payment Plan Administration</h2>
      <p class="mt-1 text-sm text-muted">
        Control instance-wide Payment Plan availability. Company settings still control tenant-level access.
      </p>
    </div>

    <BaseErrorAlert v-if="error" :errors="[error]" />
    <div v-if="saved" class="rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text">
      Payment Plan administration settings were updated.
    </div>
    <div v-if="loading" class="rounded-lg bg-surface-secondary p-5 text-sm text-muted">
      Loading settings...
    </div>

    <form v-else class="space-y-6" @submit.prevent="save">
      <BaseCard>
        <template #header>
          <h3 class="font-semibold text-heading">Global availability</h3>
        </template>

        <div class="space-y-4">
          <div class="flex items-center justify-between gap-4 rounded-lg border border-line-light p-4">
            <div>
              <div class="font-medium text-heading">Enable Payment Plan module actions</div>
              <div class="text-sm text-muted">
                When disabled, companies can still view existing plans, but no Payment Plan write actions, automatic invoice generation, reminders, or penalties run.
              </div>
            </div>
            <BaseSwitch v-model="form.enabled" />
          </div>

          <div v-if="!form.enabled" class="rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text">
            Payment Plans are globally disabled. Company users cannot override this from company settings.
          </div>
        </div>
      </BaseCard>

      <div class="flex justify-end">
        <BaseButton type="submit" variant="primary" :loading="saving" :disabled="saving">
          Save administration settings
        </BaseButton>
      </div>
    </form>
  </div>
</template>
