//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onBeforeUnmount, s = e.defineComponent, c = e.openBlock, l = e.createElementBlock, u = e.createElementVNode, d = e.createVNode, f = e.createTextVNode, p = e.toDisplayString, m = e.normalizeClass, h = e.normalizeStyle, g = e.createCommentVNode, _ = e.resolveComponent;
e.resolveDynamicComponent;
var v = e.withCtx, y = e.createBlock;
e.createSlots;
var b = e.renderList, x = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps, e.withModifiers;
var S = e.withKeys;
e.withDirectives, e.vShow;
var C = e.unref;
e.isRef;
var w = e.markRaw, T = null, E = null, D = null, O = r({
	enabled: !1,
	downPaymentAmount: "0",
	interestType: "none",
	interestRate: "0",
	interestAmount: "0",
	installmentCount: 12,
	frequency: "monthly",
	firstDueDate: I(),
	invoiceGenerationMode: "child"
});
function k() {
	Object.assign(O, {
		enabled: !1,
		downPaymentAmount: "0",
		interestType: "none",
		interestRate: "0",
		interestAmount: "0",
		installmentCount: 12,
		frequency: "monthly",
		firstDueDate: I(),
		invoiceGenerationMode: "child"
	});
}
function A(e, t) {
	T = e, E = t;
}
function j() {
	if (!T) throw Error("Payment Plan runtime has not been initialized.");
	return T;
}
function M() {
	if (!E) throw Error("Payment Plan router has not been initialized.");
	return E;
}
function N() {
	return M().currentRoute.value;
}
function P() {
	return D;
}
async function F() {
	return D = (await j().get("/api/v1/bootstrap")).data.current_company_currency ?? null, D;
}
function I() {
	let e = /* @__PURE__ */ new Date();
	return e.setMonth(e.getMonth() + 1, 1), L(e);
}
function L(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/services/api.ts
var R = "/api/v1/payment-plans", z = {
	client: null,
	setClient(e) {
		this.client = e;
	},
	async list(e = {}) {
		let t = this.client ?? j(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${R}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? j()).get(`${R}/${e}`)).data.data;
	},
	async byInvoice(e) {
		return (await (this.client ?? j()).get(`${R}/by-invoice/${e}`)).data;
	},
	async create(e) {
		return (await (this.client ?? j()).post(R, e)).data.data;
	},
	async update(e, t) {
		return (await (this.client ?? j()).put(`${R}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? j()).post(`${R}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? j()).post(`${R}/${e}/cancel`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? j()).get(`${R}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? j()).get(`${R}/${e}/installments`);
		return t.data.data || t.data;
	},
	async generateInvoice(e, t) {
		return (await (this.client ?? j()).post(`${R}/${e}/installments/${t}/generate-invoice`)).data;
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? j()).post(`${R}/${e}/installments/generate-batch`)).data;
	}
}, B = { async list() {
	return (await j().get("/api/v1/invoices", { params: { limit: "all" } })).data;
} }, V = n([]), H = n(null), U = n(null), W = n(!1), G = n(null), K = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function q() {
	let e = t(() => V.value);
	async function n(e = {}) {
		W.value = !0, G.value = null;
		try {
			let t = await z.list(e);
			V.value = t.data, t.meta && (K.value = t.meta);
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			W.value = !1;
		}
	}
	async function i(e) {
		W.value = !0, G.value = null;
		try {
			let t = await z.get(e);
			return H.value = t, t;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			W.value = !1;
		}
	}
	async function a(e) {
		W.value = !0, G.value = null;
		try {
			let t = await z.create(e);
			return V.value.unshift(t), t;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			W.value = !1;
		}
	}
	async function o(e, t) {
		W.value = !0, G.value = null;
		try {
			let n = await z.update(e, t), r = V.value.findIndex((t) => t.id === e);
			return r !== -1 && (V.value[r] = n), H.value?.id === e && (H.value = n), n;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			W.value = !1;
		}
	}
	async function s(e) {
		W.value = !0, G.value = null;
		try {
			let t = await z.confirm(e), n = V.value.findIndex((t) => t.id === e);
			return n !== -1 && (V.value[n] = t), H.value?.id === e && (H.value = t), t;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			W.value = !1;
		}
	}
	async function c(e) {
		W.value = !0, G.value = null;
		try {
			await z.cancel(e);
			let t = V.value.findIndex((t) => t.id === e);
			t !== -1 && (V.value[t].status = "cancelled"), H.value?.id === e && (H.value.status = "cancelled");
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			W.value = !1;
		}
	}
	async function l(e) {
		W.value = !0, G.value = null;
		try {
			let t = await z.getProgress(e);
			return U.value = t, t;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			W.value = !1;
		}
	}
	async function u(e, t) {
		W.value = !0, G.value = null;
		try {
			let n = await z.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			W.value = !1;
		}
	}
	async function d(e) {
		W.value = !0, G.value = null;
		try {
			let t = await z.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw G.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			W.value = !1;
		}
	}
	function f() {
		H.value = null, U.value = null;
	}
	function p() {
		G.value = null;
	}
	return r({
		plans: V,
		currentPlan: H,
		progress: U,
		loading: W,
		error: G,
		pagination: K,
		filteredPlans: e,
		fetchPlans: n,
		fetchPlan: i,
		createPlan: a,
		updatePlan: o,
		confirmPlan: s,
		cancelPlan: c,
		fetchProgress: l,
		generateInstallmentInvoice: u,
		generateBatchInvoices: d,
		clearCurrentPlan: f,
		clearError: p
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/utils/money.ts
function J(e, t) {
	let n = t?.precision ?? 2, r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = (e / 100).toFixed(n).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var ee = { class: "flex flex-wrap items-center justify-between gap-4" }, te = { class: "text-lg font-medium text-heading" }, ne = {
	class: "flex items-center gap-2",
	"aria-label": "Payment plan steps"
}, re = { class: "space-y-6" }, ie = {
	key: 0,
	class: "space-y-4"
}, ae = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted"
}, oe = {
	key: 1,
	class: "divide-y divide-line-light rounded-lg border border-line-default"
}, se = { class: "mt-1 text-sm text-muted" }, ce = {
	key: 1,
	class: "space-y-4"
}, le = { class: "flex items-center justify-between rounded-lg bg-surface-secondary p-4" }, ue = {
	key: 2,
	class: "space-y-4"
}, de = { class: "space-y-4" }, fe = { class: "flex flex-wrap items-end gap-3" }, pe = { class: "flex flex-wrap items-end gap-3" }, me = { class: "space-y-2 rounded-lg bg-surface-secondary p-4" }, he = { class: "flex justify-between text-sm" }, ge = { class: "flex justify-between text-sm" }, _e = {
	key: 3,
	class: "space-y-4"
}, ve = {
	key: 0,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ye = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, be = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, xe = { class: "overflow-x-auto rounded-lg border border-line-default" }, Se = { class: "min-w-full divide-y divide-line-default" }, Ce = { class: "divide-y divide-line-light" }, we = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Te = { class: "px-4 py-3" }, Ee = { class: "px-4 py-3" }, De = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Oe = { class: "flex justify-between" }, ke = { class: "flex justify-between" }, Ae = {
	key: 0,
	class: "text-alert-error-text"
}, je = {
	key: 1,
	class: "text-alert-warning-text"
}, Me = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, Ne = {
	key: 5,
	class: "space-y-4"
}, Pe = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Fe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ie = { class: "font-medium text-heading" }, Le = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Re = { class: "font-medium text-heading" }, ze = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Be = { class: "font-medium text-heading" }, Ve = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, He = { class: "font-medium text-heading" }, Ue = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, We = { class: "font-medium text-heading" }, Ge = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ke = { class: "font-semibold text-primary-500" }, qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Je = { class: "font-medium text-heading" }, Ye = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Xe = { class: "font-medium capitalize text-heading" }, Ze = { class: "flex flex-wrap items-center justify-between gap-3" }, Qe = { key: 1 }, $e = { class: "flex gap-3" }, Y = 5, X = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = M(), s = t(() => N()), h = q(), S = n(!1), C = n(null), w = n(1), T = r({
			original_invoice_id: null,
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: ct(),
			invoice_generation_mode: "child"
		}), E = n(null), D = n([]), O = n([]), k = n(!1), A = n([]), j = t(() => D.value.map((e) => ({
			id: e.id,
			label: `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${ot(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`
		}))), P = [
			{
				id: "weekly",
				label: "Weekly"
			},
			{
				id: "biweekly",
				label: "Bi-weekly"
			},
			{
				id: "monthly",
				label: "Monthly"
			},
			{
				id: "quarterly",
				label: "Quarterly"
			}
		], F = t(() => T.original_amount / 100), I = t(() => at(T.installment_count)), L = t(() => Q(T.down_payment_amount)), R = t(() => T.original_amount - L.value), V = t(() => T.interest_type === "percentage" ? Math.round(R.value * $(T.interest_rate) / 100) : T.interest_type === "fixed" ? Q(T.interest_amount) : 0), H = t(() => R.value + V.value), U = t(() => A.value.reduce((e, t) => e + Q(t.amount), 0));
		async function W() {
			try {
				let e = await B.list(), t = await z.list({ limit: "all" }), n = /* @__PURE__ */ new Set();
				t.data.forEach((e) => {
					typeof e.original_invoice?.id == "number" && n.add(e.original_invoice.id), e.installments.forEach((e) => {
						typeof e.invoice_id == "number" && n.add(e.invoice_id);
					});
				}), D.value = e.data.filter((e) => e.paid_status === "UNPAID" || e.paid_status === "PARTIALLY_PAID").filter((e) => !n.has(e.id));
				let r = Number(s.value.query.invoice);
				r && D.value.some((e) => e.id === r) && (T.original_invoice_id = r, await G());
			} catch (e) {
				console.error("Failed to load invoices", e);
			}
		}
		async function G() {
			let e = D.value.find((e) => e.id === T.original_invoice_id);
			if (O.value = [], !e) {
				E.value = null;
				return;
			}
			E.value = e, T.original_amount = e.total, T.reference = `${e.invoice_number}-PP-001`, T.down_payment_amount = "0", k.value = !0;
			try {
				O.value = (await z.byInvoice(e.id)).data, T.reference = `${e.invoice_number}-PP-${String(O.value.length + 1).padStart(3, "0")}`;
			} catch (e) {
				console.error("Failed to load linked payment plans", e);
			} finally {
				k.value = !1;
			}
		}
		function K() {
			return T.original_invoice_id !== null;
		}
		function X() {
			let e = Q(T.down_payment_amount);
			return e >= 0 && e <= T.original_amount;
		}
		function Z() {
			if (T.interest_type === "percentage") {
				let e = $(T.interest_rate);
				return e >= 0 && e <= 100;
			}
			return T.interest_type === "fixed" ? Q(T.interest_amount) >= 0 : !0;
		}
		function et() {
			return H.value <= 0 ? !0 : T.schedule_type === "automatic" ? I.value > 0 && !!T.first_due_date : I.value > 0 && A.value.length === I.value && A.value.every((e) => e.due_date && Q(e.amount) > 0) && U.value === H.value;
		}
		function tt() {
			return K() && X() && Z() && et();
		}
		function nt() {
			w.value < Y && w.value++;
		}
		function rt() {
			w.value > 1 && w.value--;
		}
		async function it() {
			if (!tt()) {
				C.value = "Please complete all required fields";
				return;
			}
			S.value = !0, C.value = null;
			try {
				let e = T.schedule_type === "manual" && A.value[0]?.due_date || T.first_due_date, t = {
					original_invoice_id: T.original_invoice_id,
					down_payment_amount: Q(T.down_payment_amount),
					interest_type: T.interest_type,
					interest_rate: T.interest_type === "percentage" ? Math.round($(T.interest_rate) * 100) : 0,
					interest_amount: T.interest_type === "fixed" ? Q(T.interest_amount) : 0,
					schedule_type: T.schedule_type,
					installment_count: I.value,
					frequency: T.frequency,
					first_due_date: e,
					installments: T.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: Q(e.amount)
					})) : void 0,
					invoice_generation_mode: T.invoice_generation_mode
				}, n = await h.createPlan(t);
				o.push(`/admin/payment-plan/${n.id}`);
			} catch (e) {
				C.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				S.value = !1;
			}
		}
		function Q(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function $(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function at(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function ot(e, t) {
			return J(e, t ?? E.value?.currency ?? E.value?.customer?.currency);
		}
		function st(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ct() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), st(e);
		}
		function lt(e) {
			let t = /* @__PURE__ */ new Date(`${T.first_due_date}T00:00:00`);
			return T.frequency === "weekly" && t.setDate(t.getDate() + e * 7), T.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), T.frequency === "monthly" && t.setMonth(t.getMonth() + e), T.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), st(t);
		}
		return a(() => {
			W();
		}), i(() => [T.schedule_type, T.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = at(t);
			for (; A.value.length < n;) A.value.push({
				due_date: lt(A.value.length),
				amount: "0"
			});
			A.value.splice(n);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseSelectInput"), s = _("BaseInputGroup"), h = _("router-link"), D = _("BaseFormatMoney"), M = _("BaseButton"), N = _("BaseInput"), z = _("BaseInputGrid"), B = _("BaseRadio"), W = _("BaseCard"), q = _("BasePage");
			return c(), y(q, { class: "mx-auto max-w-5xl" }, {
				default: v(() => [
					d(i, { title: "Create Payment Plan" }, {
						default: v(() => [d(r, null, {
							default: v(() => [
								d(n, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								d(n, {
									title: "Payment Plans",
									to: "/admin/payment-plan"
								}),
								d(n, {
									title: "Create",
									to: "#",
									active: ""
								})
							]),
							_: 1
						})]),
						_: 1
					}),
					C.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [C.value]
					}, null, 8, ["errors"])) : g("", !0),
					d(W, { class: "mt-5" }, {
						header: v(() => [u("div", ee, [u("h2", te, " Step " + p(w.value) + " of " + p(Y), 1), u("div", ne, [(c(), l(x, null, b(Y, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= w.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < Y ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < w.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", Ze, [w.value > 1 ? (c(), y(M, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: rt
						}, {
							default: v(() => [...t[42] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", Qe)), u("div", $e, [w.value < Y ? (c(), y(M, {
							key: 0,
							variant: "primary",
							disabled: w.value === 1 && !K() || w.value === 2 && !X() || w.value === 3 && !Z() || w.value === 4 && !et() || S.value,
							onClick: nt
						}, {
							default: v(() => [...t[43] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(M, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !tt(),
							onClick: it
						}, {
							default: v(() => [...t[44] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", re, [
							w.value === 1 ? (c(), l("section", ie, [
								t[18] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1),
								d(s, {
									label: "Invoice",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: T.original_invoice_id,
										"onUpdate:modelValue": [t[0] ||= (e) => T.original_invoice_id = e, G],
										options: j.value,
										"value-prop": "id",
										"label-key": "label",
										placeholder: "Select an invoice"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								k.value ? (c(), l("div", ae, " Loading linked payment plans... ")) : O.value.length ? (c(), l("div", oe, [(c(!0), l(x, null, b(O.value, (e) => (c(), l("div", {
									key: e.id,
									class: "flex flex-wrap items-center justify-between gap-3 px-4 py-3"
								}, [u("div", null, [d(h, {
									to: `/admin/payment-plan/${e.id}`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.reference), 1)]),
									_: 2
								}, 1032, ["to"]), u("p", se, [
									f(p(e.status) + " · ", 1),
									d(D, { amount: e.financed_total }, null, 8, ["amount"]),
									t[16] ||= f(" financed ", -1)
								])]), d(M, {
									tag: "a",
									href: `/admin/payment-plan/${e.id}`,
									size: "sm",
									variant: "primary-outline"
								}, {
									default: v(() => [...t[17] ||= [f(" View ", -1)]]),
									_: 1
								}, 8, ["href"])]))), 128))])) : g("", !0)
							])) : g("", !0),
							w.value === 2 ? (c(), l("section", ce, [
								t[20] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure down payment"), u("p", { class: "mt-1 text-sm text-muted" }, "Enter the initial amount paid against the original invoice.")], -1),
								d(z, null, {
									default: v(() => [d(s, { label: "Original amount" }, {
										default: v(() => [d(N, {
											"model-value": ot(T.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}), d(s, {
										label: "Down payment",
										required: ""
									}, {
										default: v(() => [d(N, {
											modelValue: T.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => T.down_payment_amount = e,
											type: "number",
											min: "0",
											max: F.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})]),
									_: 1
								}),
								u("div", le, [t[19] ||= u("span", { class: "text-sm text-body" }, "Financed balance", -1), d(D, {
									amount: R.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])
							])) : g("", !0),
							w.value === 3 ? (c(), l("section", ue, [
								t[23] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Choose how interest applies to the financed balance.")], -1),
								u("div", de, [
									d(B, {
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[2] ||= (e) => T.interest_type = e,
										id: "interest-none",
										name: "interest",
										value: "none",
										label: "None"
									}, null, 8, ["modelValue"]),
									u("div", fe, [d(B, {
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[3] ||= (e) => T.interest_type = e,
										id: "interest-percentage",
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"]), T.interest_type === "percentage" ? (c(), y(s, {
										key: 0,
										label: "Rate (%)"
									}, {
										default: v(() => [d(N, {
											modelValue: T.interest_rate,
											"onUpdate:modelValue": t[4] ||= (e) => T.interest_rate = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01",
											"inline-addon": "%"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0)]),
									u("div", pe, [d(B, {
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => T.interest_type = e,
										id: "interest-fixed",
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"]), T.interest_type === "fixed" ? (c(), y(s, {
										key: 0,
										label: "Interest amount"
									}, {
										default: v(() => [d(N, {
											modelValue: T.interest_amount,
											"onUpdate:modelValue": t[6] ||= (e) => T.interest_amount = e,
											type: "number",
											min: "0",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0)])
								]),
								u("div", me, [u("div", he, [t[21] ||= u("span", { class: "text-body" }, "Interest amount", -1), d(D, {
									amount: V.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", ge, [t[22] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
									amount: H.value,
									class: "font-semibold text-primary-500"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", _e, [
								t[29] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								d(B, {
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => T.schedule_type = e,
									id: "schedule-automatic",
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "automatic" ? (c(), l("div", ve, [d(z, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(N, {
												modelValue: T.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => T.installment_count = e,
												type: "number",
												min: "1",
												max: "1000"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: T.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => T.frequency = e,
												options: P,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(N, {
												modelValue: T.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => T.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", ye, [
									t[24] ||= f(" Approximate installment: ", -1),
									d(D, {
										amount: I.value > 0 ? Math.round(H.value / I.value) : 0,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"]),
									t[25] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								d(B, {
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => T.schedule_type = e,
									id: "schedule-manual",
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "manual" ? (c(), l("div", be, [
									d(s, {
										label: "Installment count",
										class: "max-w-48",
										required: ""
									}, {
										default: v(() => [d(N, {
											modelValue: T.installment_count,
											"onUpdate:modelValue": t[12] ||= (e) => T.installment_count = e,
											type: "number",
											min: "1",
											max: "1000"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(s, {
										label: "Frequency",
										required: "",
										class: "max-w-64"
									}, {
										default: v(() => [d(o, {
											modelValue: T.frequency,
											"onUpdate:modelValue": t[13] ||= (e) => T.frequency = e,
											options: P,
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									u("div", xe, [u("table", Se, [t[26] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Ce, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", we, p(t + 1), 1),
										u("td", Te, [d(N, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Ee, [d(N, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: H.value / 100,
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", De, [
										u("div", Oe, [t[27] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(D, {
											amount: U.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", ke, [t[28] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
											amount: H.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										U.value > H.value ? (c(), l("p", Ae, " Manual schedule total cannot exceed the financed total. ")) : U.value < H.value ? (c(), l("p", je, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", Me, [
								t[30] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								d(B, {
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[14] ||= (e) => T.invoice_generation_mode = e,
									id: "invoice-generation-child",
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"]),
								t[31] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Recommended. Links each generated invoice to the selected parent through the Payment Plan.", -1),
								d(B, {
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => T.invoice_generation_mode = e,
									id: "invoice-generation-independent",
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"]),
								t[32] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Creates a standalone invoice without a parent invoice link.", -1)
							])) : g("", !0),
							w.value === 5 ? (c(), l("section", Ne, [t[41] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Pe, [
								u("div", Fe, [t[33] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Ie, p(E.value?.invoice_number), 1)]),
								u("div", Le, [t[34] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Re, p(E.value?.customer?.name || "Customer"), 1)]),
								u("div", ze, [t[35] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", Be, [d(D, { amount: T.original_amount }, null, 8, ["amount"])])]),
								u("div", Ve, [t[36] ||= u("dt", { class: "text-muted" }, "Down payment", -1), u("dd", He, [d(D, { amount: L.value }, null, 8, ["amount"])])]),
								u("div", Ue, [t[37] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", We, [d(D, { amount: V.value }, null, 8, ["amount"])])]),
								u("div", Ge, [t[38] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ke, [d(D, { amount: H.value }, null, 8, ["amount"])])]),
								u("div", qe, [t[39] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Je, p(I.value), 1)]),
								u("div", Ye, [t[40] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", Xe, p(T.schedule_type) + " (" + p(T.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), Z = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, et = { class: "space-y-5 lg:col-span-2" }, tt = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, nt = { class: "space-y-5" }, rt = { class: "mb-1 flex justify-between text-sm" }, it = { class: "font-medium text-heading" }, Q = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, $ = { class: "mt-1 text-xs text-muted" }, at = { class: "mb-1 flex justify-between text-sm" }, ot = { class: "font-medium text-heading" }, st = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, ct = { class: "mt-1 text-xs text-muted" }, lt = { class: "flex flex-wrap items-center justify-between gap-3" }, ut = {
	key: 1,
	class: "text-muted"
}, dt = {
	key: 0,
	class: "font-medium text-body"
}, ft = {
	key: 1,
	class: "text-muted"
}, pt = {
	key: 1,
	class: "text-sm text-muted"
}, mt = { class: "divide-y divide-line-light" }, ht = { class: "flex justify-between gap-4 py-3 text-sm" }, gt = { class: "flex justify-between gap-4 py-3 text-sm" }, _t = { class: "capitalize text-body" }, vt = { class: "flex justify-between gap-4 py-3 text-sm" }, yt = { class: "text-body" }, bt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, xt = { class: "capitalize text-body" }, St = { class: "flex justify-between gap-4 py-3 text-sm" }, Ct = { class: "text-right text-body" }, wt = { class: "flex justify-between gap-4 py-3 text-sm" }, Tt = { class: "text-muted" }, Et = { class: "text-right" }, Dt = {
	key: 0,
	class: "block text-xs text-muted"
}, Ot = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, kt = { class: "text-body" }, At = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, jt = { class: "text-body" }, Mt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Nt = { class: "text-body" }, Pt = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ft = { class: "text-body" }, It = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Lt = { class: "text-body" }, Rt = {
	key: 1,
	class: "flex justify-center py-12"
}, zt = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let n = q(), r = t(() => Number(N().params.id)), i = t(() => n.currentPlan), o = t(() => n.progress), s = t(() => n.loading), b = t(() => i.value?.installments || []), S = t(() => o.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), w = t(() => o.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), T = [
			{
				key: "installment_number",
				label: "#",
				tdClass: "font-medium text-heading"
			},
			{
				key: "due_date",
				label: "Due date"
			},
			{
				key: "amount",
				label: "Amount"
			},
			{
				key: "financial_status",
				label: "Status"
			},
			{
				key: "paid_amount",
				label: "Paid"
			},
			{
				key: "outstanding_amount",
				label: "Outstanding"
			},
			{
				key: "invoice_number",
				label: "Invoice"
			},
			{
				key: "invoice_reference",
				label: "Reference"
			},
			{
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right"
			}
		];
		function E(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function D(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function O(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text",
				scheduled: "bg-surface-muted text-muted",
				unpaid: "bg-alert-error-bg text-alert-error-text",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				paid: "bg-alert-success-bg text-alert-success-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function k() {
			await n.fetchPlan(r.value), await n.fetchProgress(r.value);
		}
		async function A() {
			await n.confirmPlan(r.value), await k();
		}
		async function j() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await n.cancelPlan(r.value), await k());
		}
		async function M(e) {
			await n.generateInstallmentInvoice(r.value, e.id), await n.fetchProgress(r.value);
		}
		async function P() {
			await n.generateBatchInvoices(r.value), await n.fetchProgress(r.value);
		}
		return a(() => {
			k();
		}), (e, t) => {
			let r = _("BaseBreadcrumbItem"), a = _("BaseBreadcrumb"), o = _("BaseButton"), k = _("router-link"), N = _("BasePageHeader"), F = _("BaseErrorAlert"), I = _("BaseFormatMoney"), L = _("BaseCard"), R = _("BaseTable"), z = _("BaseSpinner"), B = _("BasePage");
			return c(), y(B, null, {
				default: v(() => [i.value ? (c(), l(x, { key: 0 }, [
					d(N, { title: i.value.reference }, {
						actions: v(() => [
							i.value.status === "draft" ? (c(), y(o, {
								key: 0,
								variant: "primary",
								loading: s.value,
								onClick: A
							}, {
								default: v(() => [...t[0] ||= [f(" Confirm Plan ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0),
							i.value.status === "active" ? (c(), y(o, {
								key: 1,
								variant: "primary-outline",
								class: "ml-3",
								loading: s.value,
								onClick: P
							}, {
								default: v(() => [...t[1] ||= [f(" Generate All Invoices ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0),
							i.value.status === "active" || i.value.status === "draft" ? (c(), y(o, {
								key: 2,
								variant: "danger",
								class: "ml-3",
								disabled: s.value,
								onClick: j
							}, {
								default: v(() => [...t[2] ||= [f(" Cancel Plan ", -1)]]),
								_: 1
							}, 8, ["disabled"])) : g("", !0),
							d(k, {
								to: `/admin/payment-plan/${i.value.id}/edit`,
								class: "ml-3"
							}, {
								default: v(() => [d(o, {
									variant: "white",
									disabled: s.value
								}, {
									default: v(() => [...t[3] ||= [f("Edit", -1)]]),
									_: 1
								}, 8, ["disabled"])]),
								_: 1
							}, 8, ["to"])
						]),
						default: v(() => [d(a, null, {
							default: v(() => [
								d(r, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								d(r, {
									title: "Payment Plans",
									to: "/admin/payment-plan"
								}),
								d(r, {
									title: i.value.reference,
									to: "#",
									active: ""
								}, null, 8, ["title"])
							]),
							_: 1
						})]),
						_: 1
					}, 8, ["title"]),
					C(n).error ? (c(), y(F, {
						key: 0,
						class: "mt-5",
						errors: [C(n).error]
					}, null, 8, ["errors"])) : g("", !0),
					u("div", Z, [u("div", et, [
						d(L, null, {
							header: v(() => [...t[4] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
							default: v(() => [u("div", tt, [
								u("div", null, [t[5] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(I, {
									amount: i.value.original_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[6] ||= u("p", { class: "text-sm text-muted" }, "Down payment", -1), d(I, {
									amount: i.value.down_payment_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[7] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(I, {
									amount: i.value.interest_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[8] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(I, {
									amount: i.value.financed_total,
									class: "mt-1 block text-xl font-semibold text-primary-500"
								}, null, 8, ["amount"])])
							])]),
							_: 1
						}),
						d(L, null, {
							header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
							default: v(() => [u("div", nt, [u("div", null, [
								u("div", rt, [t[10] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", it, p(S.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", Q, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, S.value.percentage)}%` })
								}, null, 4)]),
								u("p", $, [
									d(I, { amount: S.value.paid }, null, 8, ["amount"]),
									t[11] ||= f(" / ", -1),
									d(I, { amount: S.value.total }, null, 8, ["amount"]),
									t[12] ||= f(" paid ", -1)
								])
							]), u("div", null, [
								u("div", at, [t[13] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", ot, p(w.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", st, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, w.value.percentage)}%` })
								}, null, 4)]),
								u("p", ct, p(w.value.paid) + " / " + p(w.value.total) + " installments settled ", 1)
							])])]),
							_: 1
						}),
						d(L, { "container-class": "p-0" }, {
							header: v(() => [u("div", lt, [t[15] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), i.value.status === "active" ? (c(), y(o, {
								key: 0,
								size: "sm",
								variant: "primary-outline",
								loading: s.value,
								onClick: P
							}, {
								default: v(() => [...t[14] ||= [f(" Generate All Missing ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0)])]),
							default: v(() => [d(R, {
								data: b.value,
								columns: T,
								loading: s.value,
								"placeholder-count": 5
							}, {
								"cell-due_date": v(({ row: e }) => [f(p(E(e.data.due_date)), 1)]),
								"cell-amount": v(({ row: e }) => [d(I, { amount: e.data.amount }, null, 8, ["amount"])]),
								"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", O(e.data.financial_status)]) }, p(D(e.data.financial_status)), 3)]),
								"cell-paid_amount": v(({ row: e }) => [d(I, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
								"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(I, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
								"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(k, {
									key: 0,
									to: `/admin/invoices/${e.data.invoice_id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.data.invoice_number), 1)]),
									_: 2
								}, 1032, ["to"])) : (c(), l("span", ut, "Not generated"))]),
								"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", dt, p(e.data.invoice_reference), 1)) : (c(), l("span", ft, "-"))]),
								"cell-actions": v(({ row: e }) => [i.value.status === "active" && !e.data.is_generated ? (c(), y(o, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: s.value,
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [...t[16] ||= [f(" Generate ", -1)]]),
									_: 1
								}, 8, ["loading", "onClick"])) : e.data.is_generated ? (c(), l("span", pt, "Generated")) : g("", !0)]),
								_: 1
							}, 8, ["data", "loading"])]),
							_: 1
						})
					]), d(L, { class: "h-fit" }, {
						header: v(() => [...t[17] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
						default: v(() => [u("dl", mt, [
							u("div", ht, [t[18] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", O(i.value.status)]) }, p(D(i.value.status)), 3)])]),
							u("div", gt, [t[19] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", _t, p(i.value.schedule_type), 1)]),
							u("div", vt, [t[20] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", yt, p(i.value.installment_count), 1)]),
							i.value.frequency ? (c(), l("div", bt, [t[21] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", xt, p(i.value.frequency), 1)])) : g("", !0),
							u("div", St, [t[22] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", Ct, p(i.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
							u("div", wt, [u("dt", Tt, p(i.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Et, [d(k, {
								to: `/admin/invoices/${i.value.original_invoice.id}/view`,
								class: "font-medium text-primary-500 hover:text-primary-600"
							}, {
								default: v(() => [f(p(i.value.original_invoice.invoice_number), 1)]),
								_: 1
							}, 8, ["to"]), i.value.original_invoice.reference_number ? (c(), l("span", Dt, p(i.value.original_invoice.reference_number), 1)) : g("", !0)])]),
							i.value.first_due_date ? (c(), l("div", Ot, [t[23] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", kt, p(E(i.value.first_due_date)), 1)])) : g("", !0),
							i.value.last_due_date ? (c(), l("div", At, [t[24] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", jt, p(E(i.value.last_due_date)), 1)])) : g("", !0),
							i.value.confirmed_at ? (c(), l("div", Mt, [t[25] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Nt, p(E(i.value.confirmed_at)), 1)])) : g("", !0),
							i.value.cancelled_at ? (c(), l("div", Pt, [t[26] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", Ft, p(E(i.value.cancelled_at)), 1)])) : g("", !0),
							i.value.interest_type === "none" ? g("", !0) : (c(), l("div", It, [t[27] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Lt, [f(p(i.value.interest_type === "percentage" ? `${i.value.interest_rate / 100}%` : "") + " ", 1), i.value.interest_type === "fixed" ? (c(), y(I, {
								key: 0,
								amount: i.value.interest_amount
							}, null, 8, ["amount"])) : g("", !0)])]))
						])]),
						_: 1
					})])
				], 64)) : s.value ? (c(), l("div", Rt, [d(z, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)]),
				_: 1
			});
		};
	}
}), Bt = { class: "text-base font-semibold text-heading" }, Vt = { class: "font-normal text-muted" }, Ht = { class: "space-y-6" }, Ut = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Wt = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Gt = { class: "flex flex-wrap items-end gap-3" }, Kt = { class: "flex flex-wrap items-end gap-3" }, qt = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, Jt = {
	key: 0,
	class: "ml-7 border-l border-line-light pl-4"
}, Yt = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Xt = { class: "overflow-x-auto rounded-lg border border-line-default" }, Zt = { class: "min-w-full divide-y divide-line-default" }, Qt = { class: "divide-y divide-line-light" }, $t = { class: "px-4 py-3 text-sm text-body" }, en = { class: "px-4 py-3" }, tn = { class: "px-4 py-3" }, nn = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, rn = { class: "flex justify-between" }, an = { class: "flex justify-between" }, on = {
	key: 0,
	class: "text-alert-error-text"
}, sn = {
	key: 1,
	class: "text-alert-warning-text"
}, cn = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, ln = { class: "flex justify-end gap-3" }, un = {
	key: 2,
	class: "flex justify-center py-12"
}, dn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => N()), s = M(), m = q(), h = t(() => Number(o.value.params.id)), S = n(null), C = n(!1), w = n(null), T = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: G(),
			invoice_generation_mode: "child"
		}), E = n([]), D = t(() => T.original_amount / 100), O = t(() => U(T.installment_count)), k = t(() => V(T.down_payment_amount)), A = t(() => T.original_amount - k.value), j = t(() => T.interest_type === "percentage" ? Math.round(A.value * H(T.interest_rate) / 100) : T.interest_type === "fixed" ? V(T.interest_amount) : 0), I = t(() => A.value + j.value), L = t(() => E.value.reduce((e, t) => e + V(t.amount), 0)), R = [
			{
				id: "weekly",
				label: "Weekly"
			},
			{
				id: "biweekly",
				label: "Bi-weekly"
			},
			{
				id: "monthly",
				label: "Monthly"
			},
			{
				id: "quarterly",
				label: "Quarterly"
			}
		];
		async function z() {
			C.value = !0, w.value = null;
			try {
				let e = await m.fetchPlan(h.value);
				S.value = e, e && (T.reference = e.reference, T.original_amount = e.original_amount, T.down_payment_amount = String(e.down_payment_amount / 100), T.interest_type = e.interest_type, T.interest_rate = String(e.interest_rate / 100), T.interest_amount = String(e.interest_amount / 100), T.schedule_type = e.schedule_type, T.installment_count = e.installment_count, T.frequency = e.frequency || "monthly", T.first_due_date = e.first_due_date || G(), T.invoice_generation_mode = e.invoice_generation_mode || "child", E.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: String(e.amount / 100)
				})));
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				C.value = !1;
			}
		}
		function B(e) {
			return J(e, P());
		}
		function V(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function H(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function U(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function W(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function G() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), W(e);
		}
		function K(e) {
			let t = /* @__PURE__ */ new Date(`${T.first_due_date}T00:00:00`);
			return T.frequency === "weekly" && t.setDate(t.getDate() + e * 7), T.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), T.frequency === "monthly" && t.setMonth(t.getMonth() + e), T.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), W(t);
		}
		async function ee() {
			if (S.value) {
				C.value = !0, w.value = null;
				try {
					let e = T.schedule_type === "manual" && E.value[0]?.due_date || T.first_due_date;
					await m.updatePlan(h.value, {
						reference: T.reference,
						down_payment_amount: V(T.down_payment_amount),
						interest_type: T.interest_type,
						interest_rate: T.interest_type === "percentage" ? Math.round(H(T.interest_rate) * 100) : 0,
						interest_amount: T.interest_type === "fixed" ? V(T.interest_amount) : 0,
						schedule_type: T.schedule_type,
						installment_count: O.value,
						frequency: T.frequency,
						first_due_date: e,
						installments: T.schedule_type === "manual" ? E.value.map((e) => ({
							due_date: e.due_date,
							amount: V(e.amount)
						})) : void 0,
						invoice_generation_mode: T.invoice_generation_mode
					}), s.push(`/admin/payment-plan/${h.value}`);
				} catch (e) {
					w.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					C.value = !1;
				}
			}
		}
		return a(() => {
			Promise.all([F(), z()]);
		}), i(() => [T.schedule_type, T.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = U(t);
			for (; E.value.length < n;) E.value.push({
				due_date: K(E.value.length),
				amount: "0"
			});
			E.value.splice(n);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), m = _("BaseInputGrid"), O = _("BaseRadio"), k = _("BaseSelectInput"), A = _("BaseFormatMoney"), j = _("BaseButton"), M = _("router-link"), N = _("BaseCard"), P = _("BaseSpinner"), F = _("BasePage");
			return c(), y(F, { class: "mx-auto max-w-5xl" }, {
				default: v(() => [
					d(i, { title: "Edit Payment Plan" }, {
						default: v(() => [d(r, null, {
							default: v(() => [
								d(n, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								d(n, {
									title: "Payment Plans",
									to: "/admin/payment-plan"
								}),
								d(n, {
									title: "Edit",
									to: "#",
									active: ""
								})
							]),
							_: 1
						})]),
						_: 1
					}),
					w.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [w.value]
					}, null, 8, ["errors"])) : g("", !0),
					S.value ? (c(), y(N, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", Bt, [f(p(S.value.reference) + " ", 1), u("span", Vt, "(" + p(S.value.status) + ")", 1)])]),
						footer: v(() => [u("div", ln, [d(M, { to: `/admin/payment-plan/${h.value}` }, {
							default: v(() => [d(j, { variant: "white" }, {
								default: v(() => [...t[22] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), S.value.status === "draft" ? (c(), y(j, {
							key: 0,
							variant: "primary",
							loading: C.value,
							onClick: ee
						}, {
							default: v(() => [...t[23] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Ht, [
							S.value.status === "draft" ? g("", !0) : (c(), l("div", Ut, " This plan is " + p(S.value.status) + ". Financial fields cannot be modified. ", 1)),
							d(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: T.reference,
									"onUpdate:modelValue": t[0] ||= (e) => T.reference = e,
									disabled: S.value.status !== "draft"
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							S.value.status === "draft" ? (c(), y(m, { key: 1 }, {
								default: v(() => [d(s, { label: "Original amount" }, {
									default: v(() => [d(o, {
										"model-value": B(T.original_amount),
										disabled: ""
									}, null, 8, ["model-value"])]),
									_: 1
								}), d(s, {
									label: "Down payment",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: T.down_payment_amount,
										"onUpdate:modelValue": t[1] ||= (e) => T.down_payment_amount = e,
										type: "number",
										min: "0",
										max: D.value,
										step: "0.01"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0),
							S.value.status === "draft" ? (c(), l("section", Wt, [
								t[16] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								d(O, {
									modelValue: T.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => T.interest_type = e,
									id: "edit-interest-none",
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"]),
								u("div", Gt, [d(O, {
									modelValue: T.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => T.interest_type = e,
									id: "edit-interest-percentage",
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"]), T.interest_type === "percentage" ? (c(), y(s, {
									key: 0,
									label: "Rate (%)"
								}, {
									default: v(() => [d(o, {
										modelValue: T.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => T.interest_rate = e,
										type: "number",
										min: "0",
										max: "100",
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)]),
								u("div", Kt, [d(O, {
									modelValue: T.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => T.interest_type = e,
									id: "edit-interest-fixed",
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"]), T.interest_type === "fixed" ? (c(), y(s, {
									key: 0,
									label: "Interest amount"
								}, {
									default: v(() => [d(o, {
										modelValue: T.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => T.interest_amount = e,
										type: "number",
										min: "0",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							S.value.status === "draft" ? (c(), l("section", qt, [
								t[20] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								d(O, {
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => T.schedule_type = e,
									id: "edit-schedule-automatic",
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "automatic" ? (c(), l("div", Jt, [d(m, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: T.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => T.installment_count = e,
												type: "number",
												min: "1",
												max: "1000"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(k, {
												modelValue: T.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => T.frequency = e,
												options: R,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: T.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => T.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								})])) : g("", !0),
								d(O, {
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => T.schedule_type = e,
									id: "edit-schedule-manual",
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "manual" ? (c(), l("div", Yt, [
									d(s, {
										label: "Installment count",
										class: "max-w-48",
										required: ""
									}, {
										default: v(() => [d(o, {
											modelValue: T.installment_count,
											"onUpdate:modelValue": t[12] ||= (e) => T.installment_count = e,
											type: "number",
											min: "1",
											max: "1000"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(s, {
										label: "Frequency",
										required: "",
										class: "max-w-64"
									}, {
										default: v(() => [d(k, {
											modelValue: T.frequency,
											"onUpdate:modelValue": t[13] ||= (e) => T.frequency = e,
											options: R,
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									u("div", Xt, [u("table", Zt, [t[17] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Qt, [(c(!0), l(x, null, b(E.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", $t, p(t + 1), 1),
										u("td", en, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", tn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: I.value / 100,
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", nn, [
										u("div", rn, [t[18] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(A, {
											amount: L.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", an, [t[19] ||= u("span", { class: "text-body" }, "Financed total", -1), d(A, {
											amount: I.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										L.value > I.value ? (c(), l("p", on, " Manual schedule total cannot exceed the financed total. ")) : L.value < I.value ? (c(), l("p", sn, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							S.value.status === "draft" ? (c(), l("section", cn, [
								t[21] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								d(O, {
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[14] ||= (e) => T.invoice_generation_mode = e,
									id: "edit-invoice-generation-child",
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"]),
								d(O, {
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => T.invoice_generation_mode = e,
									id: "edit-invoice-generation-independent",
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"])
							])) : g("", !0)
						])]),
						_: 1
					})) : C.value ? (c(), l("div", un, [d(P, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), fn = { class: "min-w-32" }, pn = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, mn = { class: "mt-1 text-xs text-subtle" }, hn = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = M(), i = q(), o = n(""), s = n("ALL"), l = n(!1), b = t(() => i.loading), x = [
			{
				id: "ALL",
				label: "All statuses"
			},
			{
				id: "draft",
				label: "Draft"
			},
			{
				id: "active",
				label: "Active"
			},
			{
				id: "completed",
				label: "Completed"
			},
			{
				id: "cancelled",
				label: "Cancelled"
			}
		], C = t(() => {
			let e = o.value.trim().toLowerCase();
			return i.plans.filter((t) => s.value !== "ALL" && t.status !== s.value ? !1 : e ? t.reference.toLowerCase().includes(e) || t.customer.name.toLowerCase().includes(e) || t.original_invoice.invoice_number.toLowerCase().includes(e) : !0).map((e) => ({
				...e,
				paid_amount: e.financial_progress.paid,
				outstanding_amount: e.financial_progress.outstanding,
				customer_name: e.customer.name,
				invoice_number: e.original_invoice.invoice_number
			}));
		}), w = t(() => ({
			currentPage: i.pagination.current_page,
			totalPages: i.pagination.last_page,
			totalCount: i.pagination.total,
			count: i.plans.length,
			limit: i.pagination.per_page
		})), T = [
			{
				key: "reference",
				label: "Reference",
				tdClass: "font-medium text-heading"
			},
			{
				key: "customer_name",
				label: "Customer"
			},
			{
				key: "invoice_number",
				label: "Original invoice"
			},
			{
				key: "financed_total",
				label: "Financed total",
				tdClass: "text-right"
			},
			{
				key: "paid_amount",
				label: "Paid",
				tdClass: "text-right"
			},
			{
				key: "outstanding_amount",
				label: "Outstanding",
				tdClass: "text-right"
			},
			{
				key: "progress",
				label: "Progress",
				sortable: !1
			},
			{
				key: "status_badge",
				label: "Status",
				sortable: !1
			},
			{
				key: "created_at",
				label: "Created",
				tdClass: "text-right",
				sortable: !1
			}
		];
		function E(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function D(e) {
			return e.charAt(0).toUpperCase() + e.slice(1);
		}
		function O(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function k(e = 1) {
			await i.fetchPlans({
				status: s.value === "ALL" ? void 0 : s.value,
				search: o.value.trim() || void 0,
				page: e
			});
		}
		function A() {
			o.value = "", s.value = "ALL", k();
		}
		function j() {
			r.push("/admin/payment-plan/create");
		}
		return a(() => {
			k();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BaseIcon"), a = _("BaseButton"), M = _("BasePageHeader"), N = _("BaseInput"), P = _("BaseInputGroup"), F = _("BaseSelectInput"), I = _("BaseFilterWrapper"), L = _("BaseEmptyPlaceholder"), R = _("router-link"), z = _("BaseFormatMoney"), B = _("BaseTable"), V = _("BaseTablePagination"), H = _("BasePage");
			return c(), y(H, null, {
				default: v(() => [
					d(M, { title: "Payment Plans" }, {
						actions: v(() => [d(a, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => l.value = !l.value
						}, {
							left: v((e) => [d(i, {
								name: l.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(l.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), d(a, {
							variant: "primary",
							class: "ml-3",
							onClick: j
						}, {
							left: v((e) => [d(i, {
								name: "PlusIcon",
								class: m(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[5] ||= f(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						default: v(() => [d(r, null, {
							default: v(() => [d(n, {
								title: "Home",
								to: "/admin/dashboard"
							}), d(n, {
								title: "Payment Plans",
								to: "#",
								active: ""
							})]),
							_: 1
						})]),
						_: 1
					}),
					d(I, {
						show: l.value,
						class: "mt-5",
						onClear: A
					}, {
						default: v(() => [d(P, { label: "Search" }, {
							default: v(() => [d(N, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= S((e) => k(), ["enter"])
							}, {
								left: v((e) => [d(i, {
									name: "MagnifyingGlassIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), d(P, { label: "Status" }, {
							default: v(() => [d(F, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => k()],
								options: x,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					!b.value && !C.value.length ? (c(), y(L, {
						key: 0,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [d(a, {
							variant: "primary-outline",
							onClick: j
						}, {
							left: v((e) => [d(i, {
								name: "PlusIcon",
								class: m(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[6] ||= f(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (c(), y(B, {
						key: 1,
						data: C.value,
						columns: T,
						loading: b.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(R, {
							to: `/admin/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(R, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financed_total": v(({ row: e }) => [d(z, { amount: e.data.financed_total }, null, 8, ["amount"])]),
						"cell-paid_amount": v(({ row: e }) => [d(z, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
						"cell-outstanding_amount": v(({ row: e }) => [d(z, { amount: e.data.outstanding_amount }, null, 8, ["amount"])]),
						"cell-progress": v(({ row: e }) => [u("div", fn, [u("div", pn, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", mn, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", O(e.data.status)]) }, p(D(e.data.status)), 3)]),
						"cell-created_at": v(({ row: e }) => [f(p(E(e.data.created_at)), 1)]),
						_: 1
					}, 8, ["data", "loading"])),
					w.value.totalPages > 1 ? (c(), y(V, {
						key: 2,
						pagination: w.value,
						onPageChange: k
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function gn(e) {
	let t = (e) => ({
		ability: e,
		requiresAuth: !0,
		extensionModule: "payment-plan"
	});
	e.router.addRoute("admin", {
		path: "payment-plan",
		name: "extension.page.payment-plan.payment-plans-list",
		props: !0,
		component: w(hn),
		meta: t("payment-plan:view")
	}), e.router.addRoute("admin", {
		path: "payment-plan/create",
		name: "extension.page.payment-plan.payment-plans-create",
		props: !0,
		component: w(X),
		meta: t("payment-plan:create")
	}), e.router.addRoute("admin", {
		path: "payment-plan/:id",
		name: "extension.page.payment-plan.payment-plans-detail",
		props: !0,
		component: w(zt),
		meta: t("payment-plan:view")
	}), e.router.addRoute("admin", {
		path: "payment-plan/:id/edit",
		name: "extension.page.payment-plan.payment-plans-edit",
		props: !0,
		component: w(dn),
		meta: t("payment-plan:update")
	}), e.router.addRoute("admin", {
		path: "modules/payment-plan/:pathMatch(.*)*",
		redirect: (e) => {
			let t = Array.isArray(e.params.pathMatch) ? e.params.pathMatch.join("/") : String(e.params.pathMatch ?? "");
			return {
				path: `/admin/payment-plan${t ? `/${t}` : ""}`,
				query: e.query,
				hash: e.hash
			};
		}
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var _n = {
	key: 0,
	class: "mx-6 mb-6 border border-line-default bg-surface p-5"
}, vn = { class: "flex flex-wrap items-center justify-between gap-4" }, yn = {
	key: 0,
	class: "mt-5 space-y-5 border-t border-line-light pt-5"
}, bn = { class: "flex justify-between gap-4 text-sm" }, xn = { class: "font-semibold text-heading" }, Sn = { class: "mt-3 space-y-3" }, Cn = { class: "grid gap-3 text-sm md:grid-cols-3" }, wn = { class: "border border-line-light bg-surface-secondary p-3" }, Tn = { class: "font-semibold text-heading" }, En = { class: "border border-line-light bg-surface-secondary p-3" }, Dn = { class: "font-semibold text-heading" }, On = { class: "border border-line-light bg-surface-secondary p-3" }, kn = { class: "font-semibold text-heading" }, An = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlan",
	props: { context: {} },
	setup(e) {
		let n = e, r = O, s = [
			{
				id: "weekly",
				label: "Weekly"
			},
			{
				id: "biweekly",
				label: "Bi-weekly"
			},
			{
				id: "monthly",
				label: "Monthly"
			},
			{
				id: "quarterly",
				label: "Quarterly"
			}
		], f = [
			{
				id: "none",
				label: "None"
			},
			{
				id: "percentage",
				label: "Percentage"
			},
			{
				id: "fixed",
				label: "Fixed amount"
			}
		], m = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create")), h = t(() => Math.max(0, Math.round(n.context.total()))), b = t(() => Math.min(h.value, D(r.downPaymentAmount))), x = t(() => Math.max(0, h.value - b.value)), S = t(() => r.interestType === "percentage" ? Math.round(x.value * A(r.interestRate) / 100) : r.interestType === "fixed" ? D(r.interestAmount) : 0), w = t(() => x.value + S.value), T = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(w.value / e);
		}), E = t(() => n.context.currency());
		function D(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function A(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function j(e) {
			return J(e, E.value);
		}
		return i(m, (e) => {
			e || (r.enabled = !1);
		}), a(k), o(k), (e, t) => {
			let n = _("BaseSwitch"), i = _("BaseInput"), a = _("BaseInputGroup"), o = _("BaseSelectInput"), b = _("BaseInputGrid"), w = _("BaseRadio");
			return m.value ? (c(), l("section", _n, [u("div", vn, [t[10] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Create Payment Plan"), u("p", { class: "mt-1 text-sm text-subtle" }, " Configure a draft plan after this invoice is saved. ")], -1), d(n, {
				modelValue: C(r).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => C(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])]), C(r).enabled ? (c(), l("div", yn, [
				u("div", bn, [t[11] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", xn, p(j(h.value)), 1)]),
				d(b, null, {
					default: v(() => [
						d(a, { label: "Down payment" }, {
							default: v(() => [d(i, {
								modelValue: C(r).downPaymentAmount,
								"onUpdate:modelValue": t[1] ||= (e) => C(r).downPaymentAmount = e,
								type: "number",
								min: "0",
								max: h.value / 100,
								step: "0.01"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						d(a, { label: "Interest" }, {
							default: v(() => [d(o, {
								modelValue: C(r).interestType,
								"onUpdate:modelValue": t[2] ||= (e) => C(r).interestType = e,
								options: f,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						}),
						C(r).interestType === "percentage" ? (c(), y(a, {
							key: 0,
							label: "Interest rate (%)"
						}, {
							default: v(() => [d(i, {
								modelValue: C(r).interestRate,
								"onUpdate:modelValue": t[3] ||= (e) => C(r).interestRate = e,
								type: "number",
								min: "0",
								max: "100",
								step: "0.01",
								"inline-addon": "%"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						C(r).interestType === "fixed" ? (c(), y(a, {
							key: 1,
							label: "Interest amount"
						}, {
							default: v(() => [d(i, {
								modelValue: C(r).interestAmount,
								"onUpdate:modelValue": t[4] ||= (e) => C(r).interestAmount = e,
								type: "number",
								min: "0",
								step: "0.01"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						d(a, { label: "Installments" }, {
							default: v(() => [d(i, {
								modelValue: C(r).installmentCount,
								"onUpdate:modelValue": t[5] ||= (e) => C(r).installmentCount = e,
								type: "number",
								min: "1",
								max: "1000",
								step: "1"
							}, null, 8, ["modelValue"])]),
							_: 1
						}),
						d(a, { label: "Frequency" }, {
							default: v(() => [d(o, {
								modelValue: C(r).frequency,
								"onUpdate:modelValue": t[6] ||= (e) => C(r).frequency = e,
								options: s,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						}),
						d(a, { label: "First due date" }, {
							default: v(() => [d(i, {
								modelValue: C(r).firstDueDate,
								"onUpdate:modelValue": t[7] ||= (e) => C(r).firstDueDate = e,
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					]),
					_: 1
				}),
				u("div", null, [t[12] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Generated invoice relationship", -1), u("div", Sn, [d(w, {
					modelValue: C(r).invoiceGenerationMode,
					"onUpdate:modelValue": t[8] ||= (e) => C(r).invoiceGenerationMode = e,
					id: "invoice-create-generation-child",
					name: "invoice-create-generation-mode",
					value: "child",
					label: "Child invoice of parent"
				}, null, 8, ["modelValue"]), d(w, {
					modelValue: C(r).invoiceGenerationMode,
					"onUpdate:modelValue": t[9] ||= (e) => C(r).invoiceGenerationMode = e,
					id: "invoice-create-generation-independent",
					name: "invoice-create-generation-mode",
					value: "independent",
					label: "Independent invoice"
				}, null, 8, ["modelValue"])])]),
				u("div", Cn, [
					u("div", wn, [t[13] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", Tn, p(j(x.value)), 1)]),
					u("div", En, [t[14] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", Dn, p(j(S.value)), 1)]),
					u("div", On, [t[15] ||= u("div", { class: "text-subtle" }, "Approx. installment", -1), u("div", kn, p(j(T.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), jn = {
	key: 0,
	class: "mb-4 flex justify-end"
}, Mn = { class: "divide-y divide-line-light" }, Nn = { class: "mt-1 text-xs text-muted" }, Pn = { class: "mt-1 text-xs text-body" }, Fn = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, In = {
	key: 1,
	class: "font-medium text-body"
}, Ln = {
	key: 1,
	class: "mt-1 text-xs text-muted"
}, Rn = { class: "font-medium text-body" }, zn = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlans",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = t(() => {
			let e = a.value;
			if (!e || !r.context.can("payment-plan:create")) return !1;
			let t = o.value.some((t) => t.installments.some((t) => t.invoice_id === e.id));
			return e.type !== "CREDIT_NOTE" && e.due_amount > 0 && !t;
		});
		async function m(e) {
			try {
				o.value = (await z.byInvoice(e)).data;
			} catch {
				o.value = [];
			}
		}
		function h(e) {
			return e.installments.find((e) => e.invoice_id === a.value?.id);
		}
		function S() {
			return a.value?.currency ?? a.value?.customer?.currency ?? null;
		}
		return i(() => a.value?.id, (e) => {
			e ? m(e) : o.value = [];
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseButton"), r = _("router-link"), i = _("BaseFormatMoney"), m = _("BaseCard");
			return c(), l(x, null, [a.value && s.value ? (c(), l("div", jn, [d(r, {
				to: `/admin/payment-plan/create?invoice=${a.value.id}`,
				class: "inline-flex rounded-lg"
			}, {
				default: v(() => [d(n, {
					tag: "span",
					variant: "primary-outline"
				}, {
					default: v(() => [...t[0] ||= [f(" Create Payment Plan ", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["to"])])) : g("", !0), a.value && o.value.length ? (c(), y(m, {
				key: 1,
				class: "mb-4"
			}, {
				default: v(() => [t[3] ||= u("h2", { class: "mb-3 text-base font-semibold text-heading" }, "Payment Plans", -1), u("div", Mn, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [
					d(r, {
						to: `/admin/payment-plan/${e.id}`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.reference), 1)]),
						_: 2
					}, 1032, ["to"]),
					u("div", Nn, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1),
					u("div", Pn, p(e.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1),
					e.invoice_generation_mode === "child" ? (c(), l("div", Fn, [t[1] ||= f(" Parent invoice: ", -1), e.original_invoice.id === a.value.id ? (c(), l("span", In, "This invoice")) : (c(), y(r, {
						key: 0,
						to: `/admin/invoices/${e.original_invoice.id}/view`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.original_invoice.invoice_number), 1)]),
						_: 2
					}, 1032, ["to"]))])) : g("", !0),
					h(e) ? (c(), l("div", Ln, [t[2] ||= f(" Installment reference: ", -1), u("span", Rn, p(h(e)?.invoice_reference || "-"), 1)])) : g("", !0)
				]), d(i, {
					amount: e.financed_total,
					currency: S(),
					class: "font-medium text-heading"
				}, null, 8, ["amount", "currency"])]))), 128))])]),
				_: 1
			})) : g("", !0)], 64);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/integrations/invoices.ts
function Bn(e) {
	!e.registerInvoiceCreateSection || !e.registerInvoiceCreateSaveHook || !e.registerInvoiceDetailPanel || (e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: An
	}), e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!O.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create")) return !1;
			try {
				let e = await z.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Vn(O.downPaymentAmount)),
					interest_type: O.interestType,
					interest_rate: O.interestType === "percentage" ? Math.round(Hn(O.interestRate) * 100) : 0,
					interest_amount: O.interestType === "fixed" ? Vn(O.interestAmount) : 0,
					schedule_type: "automatic",
					installment_count: Math.max(1, Math.trunc(Number(O.installmentCount) || 1)),
					frequency: O.frequency,
					first_due_date: O.firstDueDate,
					invoice_generation_mode: O.invoiceGenerationMode
				});
				await M().push(`/admin/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", Un(n)), await M().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: zn
	}));
}
function Vn(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function Hn(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function Un(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	A(n.client, t), z.setClient(n.client), gn(n), Bn(n);
});
//#endregion
