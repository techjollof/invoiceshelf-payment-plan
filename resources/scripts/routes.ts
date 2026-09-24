import type { PaymentPlanExtensionApi } from './host'

export type { PaymentPlanExtensionApi } from './host'

import PaymentPlanCreate from './pages/PaymentPlanCreate.vue'
import PaymentPlanDetail from './pages/PaymentPlanDetail.vue'
import PaymentPlanEdit from './pages/PaymentPlanEdit.vue'
import PaymentPlansList from './pages/PaymentPlansList.vue'

export function registerPaymentPlanPages(extensions: PaymentPlanExtensionApi): void {
  extensions.registerPage({
    id: 'payment-plans-list',
    module: 'payment-plan',
    path: '',
    component: PaymentPlansList,
    meta: { ability: 'payment-plan:view' },
  })

  extensions.registerPage({
    id: 'payment-plans-create',
    module: 'payment-plan',
    path: 'create',
    component: PaymentPlanCreate,
    meta: { ability: 'payment-plan:create' },
  })

  extensions.registerPage({
    id: 'payment-plans-detail',
    module: 'payment-plan',
    path: ':id',
    component: PaymentPlanDetail,
    meta: { ability: 'payment-plan:view' },
  })

  extensions.registerPage({
    id: 'payment-plans-edit',
    module: 'payment-plan',
    path: ':id/edit',
    component: PaymentPlanEdit,
    meta: { ability: 'payment-plan:update' },
  })
}
