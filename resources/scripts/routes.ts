import type { InvoiceShelfExtensionApi } from '@invoiceshelf/modules/frontend'
import { markRaw } from './runtime/vue-shim'

export type { InvoiceShelfExtensionApi } from '@invoiceshelf/modules/frontend'

import PaymentPlanCreate from './pages/PaymentPlanCreate.vue'
import PaymentPlanDetail from './pages/PaymentPlanDetail.vue'
import PaymentPlanEdit from './pages/PaymentPlanEdit.vue'
import PaymentPlansList from './pages/PaymentPlansList.vue'
import PaymentPlanAdministration from './pages/PaymentPlanAdministration.vue'
import PaymentPlanSettings from './pages/PaymentPlanSettings.vue'

export function registerPaymentPlanPages(extensions: InvoiceShelfExtensionApi): void {
  extensions.registerCompanySettingsPage({
    id: 'payment-plan-settings',
    path: 'payment-plan',
    title: 'Payment Plans',
    icon: 'DocumentTextIcon',
    priority: 35,
    component: markRaw(PaymentPlanSettings),
    meta: { isOwner: true },
  })

  extensions.registerAdminSettingsPage({
    id: 'payment-plan-administration',
    path: 'payment-plan',
    title: 'Payment Plan',
    icon: 'DocumentTextIcon',
    priority: 85,
    component: markRaw(PaymentPlanAdministration),
    meta: { isSuperAdmin: true },
  })

  extensions.registerPage({
    id: 'payment-plans-list',
    module: 'payment-plan',
    path: '',
    component: markRaw(PaymentPlansList),
    meta: { ability: 'payment-plan:view' },
  })

  extensions.registerPage({
    id: 'payment-plans-create',
    module: 'payment-plan',
    path: 'create',
    component: markRaw(PaymentPlanCreate),
    meta: { ability: 'payment-plan:create' },
  })

  extensions.registerPage({
    id: 'payment-plans-detail',
    module: 'payment-plan',
    path: ':id',
    component: markRaw(PaymentPlanDetail),
    meta: { ability: 'payment-plan:view' },
  })

  extensions.registerPage({
    id: 'payment-plans-edit',
    module: 'payment-plan',
    path: ':id/edit',
    component: markRaw(PaymentPlanEdit),
    meta: { ability: 'payment-plan:update' },
  })
}
