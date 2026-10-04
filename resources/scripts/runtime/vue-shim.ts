type VueRuntime = Record<string, any>

const runtime = (globalThis as typeof globalThis & {
  __invoiceshelf_vue?: VueRuntime
}).__invoiceshelf_vue

if (!runtime) {
  throw new Error('InvoiceShelf Vue runtime is not available.')
}

export const computed = runtime.computed
export const ref = runtime.ref
export const reactive = runtime.reactive
export const watch = runtime.watch
export const onMounted = runtime.onMounted
export const onActivated = runtime.onActivated
export const onBeforeUnmount = runtime.onBeforeUnmount
export const defineComponent = runtime.defineComponent
export const openBlock = runtime.openBlock
export const createElementBlock = runtime.createElementBlock
export const createElementVNode = runtime.createElementVNode
export const createVNode = runtime.createVNode
export const createTextVNode = runtime.createTextVNode
export const toDisplayString = runtime.toDisplayString
export const normalizeClass = runtime.normalizeClass
export const normalizeStyle = runtime.normalizeStyle
export const createCommentVNode = runtime.createCommentVNode
export const resolveComponent = runtime.resolveComponent
export const resolveDynamicComponent = runtime.resolveDynamicComponent
export const withCtx = runtime.withCtx
export const createBlock = runtime.createBlock
export const createSlots = runtime.createSlots
export const renderList = runtime.renderList
export const Fragment = runtime.Fragment
export const createBaseVNode = runtime.createBaseVNode
export const createStaticVNode = runtime.createStaticVNode
export const mergeProps = runtime.mergeProps
export const withModifiers = runtime.withModifiers
export const withKeys = runtime.withKeys
export const withDirectives = runtime.withDirectives
export const vShow = runtime.vShow
export const unref = runtime.unref
export const isRef = runtime.isRef
export const markRaw = runtime.markRaw
