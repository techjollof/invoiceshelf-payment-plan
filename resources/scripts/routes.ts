import type { PaymentPlanExtensionApi } from './host'
import { markRaw } from './runtime/vue-shim'

export type { PaymentPlanExtensionApi } from './host'

import PaymentPlanCreate from './pages/PaymentPlanCreate.vue'
import PaymentPlanDetail from './pages/PaymentPlanDetail.vue'
import PaymentPlanEdit from './pages/PaymentPlanEdit.vue'
import PaymentPlansList from './pages/PaymentPlansList.vue'

export function registerPaymentPlanPages(extensions: PaymentPlanExtensionApi): void {
  const meta = (ability: string) => ({
    ability,
    requiresAuth: true,
    extensionModule: 'payment-plan',
  })

  extensions.router.addRoute('admin', {
    path: 'payment-plan',
    name: 'extension.page.payment-plan.payment-plans-list',
    props: true,
    component: markRaw(PaymentPlansList),
    meta: meta('payment-plan:view'),
  })

  extensions.router.addRoute('admin', {
    path: 'payment-plan/create',
    name: 'extension.page.payment-plan.payment-plans-create',
    props: true,
    component: markRaw(PaymentPlanCreate),
    meta: meta('payment-plan:create'),
  })

  extensions.router.addRoute('admin', {
    path: 'payment-plan/:id',
    name: 'extension.page.payment-plan.payment-plans-detail',
    props: true,
    component: markRaw(PaymentPlanDetail),
    meta: meta('payment-plan:view'),
  })

  extensions.router.addRoute('admin', {
    path: 'payment-plan/:id/edit',
    name: 'extension.page.payment-plan.payment-plans-edit',
    props: true,
    component: markRaw(PaymentPlanEdit),
    meta: meta('payment-plan:update'),
  })

  extensions.router.addRoute('admin', {
    path: 'modules/payment-plan/:pathMatch(.*)*',
    redirect: (to) => {
      const suffix = Array.isArray(to.params.pathMatch)
        ? to.params.pathMatch.join('/')
        : String(to.params.pathMatch ?? '')

      return {
        path: `/admin/payment-plan${suffix ? `/${suffix}` : ''}`,
        query: to.query,
        hash: to.hash,
      }
    },
  })
}
