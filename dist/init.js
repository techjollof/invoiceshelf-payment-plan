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
	scheduleType: "automatic",
	installmentCount: 12,
	frequency: "monthly",
	firstDueDate: I(),
	invoiceGenerationMode: "child",
	manualInstallments: []
});
function k() {
	Object.assign(O, {
		enabled: !1,
		downPaymentAmount: "0",
		interestType: "none",
		interestRate: "0",
		interestAmount: "0",
		scheduleType: "automatic",
		installmentCount: 12,
		frequency: "monthly",
		firstDueDate: I(),
		invoiceGenerationMode: "child",
		manualInstallments: []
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
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? j()).post(`${R}/${e}/installments/${t}/generate-invoice`)).data.invoice };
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
var Y = { class: "flex flex-wrap items-center justify-between gap-4" }, ee = { class: "text-lg font-medium text-heading" }, te = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, ne = { class: "space-y-6" }, re = {
	key: 0,
	class: "space-y-4"
}, ie = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted"
}, ae = {
	key: 1,
	class: "divide-y divide-line-light rounded-lg border border-line-default"
}, oe = { class: "mt-1 text-sm text-muted" }, se = {
	key: 1,
	class: "space-y-4"
}, ce = { class: "flex items-center justify-between rounded-lg bg-surface-secondary p-4" }, le = {
	key: 2,
	class: "space-y-4"
}, ue = { class: "space-y-4" }, de = { class: "flex flex-wrap items-end gap-3" }, fe = { class: "flex flex-wrap items-end gap-3" }, pe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4" }, me = { class: "flex justify-between text-sm" }, he = { class: "flex justify-between text-sm" }, ge = {
	key: 3,
	class: "space-y-4"
}, _e = {
	key: 0,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ve = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, ye = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, be = { class: "overflow-x-auto rounded-lg border border-line-default" }, xe = { class: "min-w-full divide-y divide-line-default" }, Se = { class: "divide-y divide-line-light" }, Ce = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, we = { class: "px-4 py-3" }, Te = { class: "px-4 py-3" }, Ee = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, De = { class: "flex justify-between" }, Oe = { class: "flex justify-between" }, ke = { class: "flex justify-between" }, Ae = {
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
}, Pe = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Fe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ie = { class: "font-medium text-heading" }, Le = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Re = { class: "font-medium text-heading" }, ze = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Be = { class: "font-medium text-heading" }, Ve = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, He = { class: "font-medium text-heading" }, Ue = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, We = { class: "font-medium text-heading" }, Ge = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ke = { class: "font-semibold text-primary-500" }, qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Je = { class: "font-medium text-heading" }, Ye = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Xe = { class: "font-medium capitalize text-heading" }, Ze = { class: "flex flex-wrap items-center justify-between gap-3" }, Qe = { key: 1 }, $e = { class: "flex gap-3" }, X = 5, et = /* @__PURE__ */ s({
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
			first_due_date: ut(),
			invoice_generation_mode: "child"
		}), E = n(null), D = n([]), O = n([]), k = n(!1), A = n([]), j = t(() => D.value.map((e) => ({
			id: e.id,
			label: `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${lt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`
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
		], F = t(() => T.original_amount / 100), I = t(() => ct(T.installment_count)), L = t(() => Z(T.down_payment_amount)), R = t(() => T.original_amount - L.value), V = t(() => T.interest_type === "percentage" ? Math.round(R.value * Q(T.interest_rate) / 100) : T.interest_type === "fixed" ? Z(T.interest_amount) : 0), H = t(() => R.value + V.value), U = t(() => A.value.reduce((e, t) => e + Z(t.amount), 0)), W = t(() => H.value - U.value);
		async function G() {
			try {
				let e = await B.list(), t = await z.list({ limit: "all" }), n = /* @__PURE__ */ new Set();
				t.data.forEach((e) => {
					typeof e.original_invoice?.id == "number" && n.add(e.original_invoice.id), e.installments.forEach((e) => {
						typeof e.invoice_id == "number" && n.add(e.invoice_id);
					});
				}), D.value = e.data.filter((e) => e.type === "INVOICE" && e.due_amount > 0 && (e.paid_status === "UNPAID" || e.paid_status === "PARTIALLY_PAID")).filter((e) => !n.has(e.id)).filter((e) => e.related_invoice_id == null);
				let r = Number(s.value.query.invoice);
				r && D.value.some((e) => e.id === r) && (T.original_invoice_id = r, await K());
			} catch (e) {
				console.error("Failed to load invoices", e);
			}
		}
		async function K() {
			let e = D.value.find((e) => e.id === T.original_invoice_id);
			if (O.value = [], !e) {
				E.value = null;
				return;
			}
			E.value = e, T.original_amount = e.total, T.reference = `PP-${e.invoice_number}-001`, T.down_payment_amount = "0", k.value = !0;
			try {
				O.value = (await z.byInvoice(e.id)).data, T.reference = `PP-${e.invoice_number}-${String(O.value.length + 1).padStart(3, "0")}`;
			} catch (e) {
				console.error("Failed to load linked payment plans", e);
			} finally {
				k.value = !1;
			}
		}
		function et() {
			return T.original_invoice_id !== null;
		}
		function tt() {
			let e = Z(T.down_payment_amount);
			return e >= 0 && e <= T.original_amount;
		}
		function nt() {
			if (T.interest_type === "percentage") {
				let e = Q(T.interest_rate);
				return e >= 0 && e <= 100;
			}
			return T.interest_type === "fixed" ? Z(T.interest_amount) >= 0 : !0;
		}
		function rt() {
			return H.value <= 0 ? !0 : T.schedule_type === "automatic" ? I.value > 0 && !!T.first_due_date : I.value > 0 && A.value.length === I.value && A.value.every((e) => e.due_date && Z(e.amount) > 0) && U.value === H.value;
		}
		function it() {
			return et() && tt() && nt() && rt();
		}
		function at() {
			w.value < X && w.value++;
		}
		function ot() {
			w.value > 1 && w.value--;
		}
		async function st() {
			if (!it()) {
				C.value = "Please complete all required fields";
				return;
			}
			S.value = !0, C.value = null;
			try {
				let e = T.schedule_type === "manual" && A.value[0]?.due_date || T.first_due_date, t = {
					original_invoice_id: T.original_invoice_id,
					down_payment_amount: Z(T.down_payment_amount),
					interest_type: T.interest_type,
					interest_rate: T.interest_type === "percentage" ? Math.round(Q(T.interest_rate) * 100) : 0,
					interest_amount: T.interest_type === "fixed" ? Z(T.interest_amount) : 0,
					schedule_type: T.schedule_type,
					installment_count: I.value,
					frequency: T.frequency,
					first_due_date: e,
					installments: T.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: Z(e.amount)
					})) : void 0,
					invoice_generation_mode: T.invoice_generation_mode
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				C.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				S.value = !1;
			}
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function Q(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function ct(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function lt(e, t) {
			return J(e, t ?? E.value?.currency ?? E.value?.customer?.currency);
		}
		function $(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ut() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), $(e);
		}
		function dt(e) {
			let t = /* @__PURE__ */ new Date(`${T.first_due_date}T00:00:00`);
			return T.frequency === "weekly" && t.setDate(t.getDate() + e * 7), T.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), T.frequency === "monthly" && t.setMonth(t.getMonth() + e), T.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), $(t);
		}
		function ft(e) {
			let t = Z(A.value[e]?.amount || 0), n = U.value - t;
			return Math.max(0, H.value - n) / 100;
		}
		return a(() => {
			G();
		}), i(() => [T.schedule_type, T.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = ct(t);
			for (; A.value.length < n;) A.value.push({
				due_date: dt(A.value.length),
				amount: "0"
			});
			A.value.splice(n);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseSelectInput"), s = _("BaseInputGroup"), h = _("router-link"), D = _("BaseFormatMoney"), M = _("BaseButton"), N = _("BaseInput"), z = _("BaseInputGrid"), B = _("BaseRadio"), G = _("BaseCard"), q = _("BasePage");
			return c(), y(q, { class: "mx-auto max-w-7xl" }, {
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
									to: "/admin/modules/payment-plan"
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
					d(G, { class: "mt-5 w-full" }, {
						header: v(() => [u("div", Y, [u("h2", ee, " Step " + p(w.value) + " of " + p(X), 1), u("div", te, [(c(), l(x, null, b(X, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= w.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < X ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < w.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", Ze, [w.value > 1 ? (c(), y(M, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: ot
						}, {
							default: v(() => [...t[44] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", Qe)), u("div", $e, [w.value < X ? (c(), y(M, {
							key: 0,
							variant: "primary",
							disabled: w.value === 1 && !et() || w.value === 2 && !tt() || w.value === 3 && !nt() || w.value === 4 && !rt() || S.value,
							onClick: at
						}, {
							default: v(() => [...t[45] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(M, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !it(),
							onClick: st
						}, {
							default: v(() => [...t[46] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", ne, [
							w.value === 1 ? (c(), l("section", re, [
								t[19] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1),
								d(s, {
									label: "Invoice",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: T.original_invoice_id,
										"onUpdate:modelValue": [t[0] ||= (e) => T.original_invoice_id = e, K],
										options: j.value,
										"value-prop": "id",
										"label-key": "label",
										placeholder: "Select an invoice"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								k.value ? (c(), l("div", ie, " Loading linked payment plans... ")) : O.value.length ? (c(), l("div", ae, [(c(!0), l(x, null, b(O.value, (e) => (c(), l("div", {
									key: e.id,
									class: "flex flex-wrap items-center justify-between gap-3 px-4 py-3"
								}, [u("div", null, [d(h, {
									to: `/admin/modules/payment-plan/${e.id}`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.reference), 1)]),
									_: 2
								}, 1032, ["to"]), u("p", oe, [
									f(p(e.status) + " · ", 1),
									d(D, { amount: e.financed_total }, null, 8, ["amount"]),
									t[17] ||= f(" financed ", -1)
								])]), d(M, {
									tag: "a",
									href: `/admin/modules/payment-plan/${e.id}`,
									size: "sm",
									variant: "primary-outline"
								}, {
									default: v(() => [...t[18] ||= [f(" View ", -1)]]),
									_: 1
								}, 8, ["href"])]))), 128))])) : g("", !0)
							])) : g("", !0),
							w.value === 2 ? (c(), l("section", se, [
								t[21] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure down payment"), u("p", { class: "mt-1 text-sm text-muted" }, "Enter the initial amount paid against the original invoice.")], -1),
								d(z, null, {
									default: v(() => [d(s, { label: "Original amount" }, {
										default: v(() => [d(N, {
											"model-value": lt(T.original_amount),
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
								u("div", ce, [t[20] ||= u("span", { class: "text-sm text-body" }, "Financed balance", -1), d(D, {
									amount: R.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])
							])) : g("", !0),
							w.value === 3 ? (c(), l("section", le, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Choose how interest applies to the financed balance.")], -1),
								u("div", ue, [
									d(B, {
										id: "interest-none",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[2] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "none",
										label: "None"
									}, null, 8, ["modelValue"]),
									u("div", de, [d(B, {
										id: "interest-percentage",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[3] ||= (e) => T.interest_type = e,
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
									u("div", fe, [d(B, {
										id: "interest-fixed",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => T.interest_type = e,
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
								u("div", pe, [u("div", me, [t[22] ||= u("span", { class: "text-body" }, "Interest amount", -1), d(D, {
									amount: V.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", he, [t[23] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
									amount: H.value,
									class: "font-semibold text-primary-500"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", ge, [
								t[31] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								d(B, {
									id: "schedule-automatic",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "automatic" ? (c(), l("div", _e, [d(z, null, {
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
								}), u("div", ve, [
									t[25] ||= f(" Approximate installment: ", -1),
									d(D, {
										amount: I.value > 0 ? Math.round(H.value / I.value) : 0,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"]),
									t[26] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								d(B, {
									id: "schedule-manual",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"]),
								T.schedule_type === "manual" ? (c(), l("div", ye, [
									d(z, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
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
												required: ""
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
											d(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [d(N, {
													modelValue: T.first_due_date,
													"onUpdate:modelValue": t[14] ||= (e) => T.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", be, [u("table", xe, [t[27] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Se, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Ce, p(t + 1), 1),
										u("td", we, [d(N, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Te, [d(N, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: ft(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Ee, [
										u("div", De, [t[28] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(D, {
											amount: U.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Oe, [t[29] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
											amount: H.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", ke, [t[30] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(D, {
											amount: Math.max(0, W.value),
											class: m(["font-semibold", W.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										U.value > H.value ? (c(), l("p", Ae, " Manual schedule total cannot exceed the financed total. ")) : U.value < H.value ? (c(), l("p", je, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", Me, [
								t[32] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								d(B, {
									id: "invoice-generation-child",
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => T.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"]),
								t[33] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Recommended. Links each generated invoice to the selected parent through the Payment Plan.", -1),
								d(B, {
									id: "invoice-generation-independent",
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[16] ||= (e) => T.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"]),
								t[34] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Creates a standalone invoice without a parent invoice link.", -1)
							])) : g("", !0),
							w.value === 5 ? (c(), l("section", Ne, [t[43] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Pe, [
								u("div", Fe, [t[35] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Ie, p(E.value?.invoice_number), 1)]),
								u("div", Le, [t[36] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Re, p(E.value?.customer?.name || "Customer"), 1)]),
								u("div", ze, [t[37] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", Be, [d(D, { amount: T.original_amount }, null, 8, ["amount"])])]),
								u("div", Ve, [t[38] ||= u("dt", { class: "text-muted" }, "Down payment", -1), u("dd", He, [d(D, { amount: L.value }, null, 8, ["amount"])])]),
								u("div", Ue, [t[39] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", We, [d(D, { amount: V.value }, null, 8, ["amount"])])]),
								u("div", Ge, [t[40] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ke, [d(D, { amount: H.value }, null, 8, ["amount"])])]),
								u("div", qe, [t[41] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Je, p(I.value), 1)]),
								u("div", Ye, [t[42] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", Xe, p(T.schedule_type) + " (" + p(T.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), tt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, nt = { class: "space-y-5 lg:col-span-2" }, rt = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, it = { class: "space-y-5" }, at = { class: "mb-1 flex justify-between text-sm" }, ot = { class: "font-medium text-heading" }, st = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Z = { class: "mt-1 text-xs text-muted" }, Q = { class: "mb-1 flex justify-between text-sm" }, ct = { class: "font-medium text-heading" }, lt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, $ = { class: "mt-1 text-xs text-muted" }, ut = { class: "flex flex-wrap items-center justify-between gap-3" }, dt = {
	key: 1,
	class: "text-muted"
}, ft = {
	key: 0,
	class: "font-medium text-body"
}, pt = {
	key: 1,
	class: "text-muted"
}, mt = {
	key: 2,
	class: "text-sm text-muted"
}, ht = { class: "divide-y divide-line-light" }, gt = { class: "flex justify-between gap-4 py-3 text-sm" }, _t = { class: "flex justify-between gap-4 py-3 text-sm" }, vt = { class: "capitalize text-body" }, yt = { class: "flex justify-between gap-4 py-3 text-sm" }, bt = { class: "text-body" }, xt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, St = { class: "capitalize text-body" }, Ct = { class: "flex justify-between gap-4 py-3 text-sm" }, wt = { class: "text-right text-body" }, Tt = { class: "flex justify-between gap-4 py-3 text-sm" }, Et = { class: "text-muted" }, Dt = { class: "text-right" }, Ot = {
	key: 0,
	class: "block text-xs text-muted"
}, kt = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, At = { class: "text-body" }, jt = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Mt = { class: "text-body" }, Nt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Pt = { class: "text-body" }, Ft = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, It = { class: "text-body" }, Lt = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Rt = { class: "text-body" }, zt = {
	key: 1,
	class: "flex justify-center py-12"
}, Bt = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let n = q(), r = t(() => Number(N().params.id)), i = t(() => n.currentPlan), o = t(() => n.progress), s = t(() => n.loading), b = t(() => i.value?.installments || []), S = t(() => i.value?.actions), w = t(() => o.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), T = t(() => o.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), E = [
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
		function D(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function O(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function k(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				expired: "bg-alert-error-bg text-alert-error-text",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text",
				scheduled: "bg-surface-muted text-muted",
				unpaid: "bg-alert-error-bg text-alert-error-text",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				paid: "bg-alert-success-bg text-alert-success-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function A() {
			await n.fetchPlan(r.value), await n.fetchProgress(r.value);
		}
		async function j() {
			await n.confirmPlan(r.value), await A();
		}
		async function M() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await n.cancelPlan(r.value), await A());
		}
		async function P(e) {
			await n.generateInstallmentInvoice(r.value, e.id), await n.fetchProgress(r.value), await n.fetchPlan(r.value);
		}
		async function F() {
			await n.generateBatchInvoices(r.value), await n.fetchProgress(r.value);
		}
		return a(() => {
			A();
		}), (e, t) => {
			let r = _("BaseBreadcrumbItem"), a = _("BaseBreadcrumb"), o = _("BaseButton"), A = _("router-link"), N = _("BasePageHeader"), I = _("BaseErrorAlert"), L = _("BaseFormatMoney"), R = _("BaseCard"), z = _("BaseTable"), B = _("BaseSpinner"), V = _("BasePage");
			return c(), y(V, null, {
				default: v(() => [i.value ? (c(), l(x, { key: 0 }, [
					d(N, { title: i.value.reference }, {
						actions: v(() => [
							S.value?.confirm ? (c(), y(o, {
								key: 0,
								variant: "primary",
								loading: s.value,
								onClick: j
							}, {
								default: v(() => [...t[0] ||= [f(" Confirm Plan ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0),
							S.value?.generate_invoice ? (c(), y(o, {
								key: 1,
								variant: "primary-outline",
								class: "ml-3",
								loading: s.value,
								onClick: F
							}, {
								default: v(() => [...t[1] ||= [f(" Generate All Invoices ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0),
							S.value?.cancel ? (c(), y(o, {
								key: 2,
								variant: "danger",
								class: "ml-3",
								disabled: s.value,
								onClick: M
							}, {
								default: v(() => [...t[2] ||= [f(" Cancel Plan ", -1)]]),
								_: 1
							}, 8, ["disabled"])) : g("", !0),
							S.value?.edit ? (c(), y(A, {
								key: 3,
								to: `/admin/modules/payment-plan/${i.value.id}/edit`,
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
							}, 8, ["to"])) : g("", !0)
						]),
						default: v(() => [d(a, null, {
							default: v(() => [
								d(r, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								d(r, {
									title: "Payment Plans",
									to: "/admin/modules/payment-plan"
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
					C(n).error ? (c(), y(I, {
						key: 0,
						class: "mt-5",
						errors: [C(n).error]
					}, null, 8, ["errors"])) : g("", !0),
					u("div", tt, [u("div", nt, [
						d(R, null, {
							header: v(() => [...t[4] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
							default: v(() => [u("div", rt, [
								u("div", null, [t[5] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(L, {
									amount: i.value.original_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[6] ||= u("p", { class: "text-sm text-muted" }, "Down payment", -1), d(L, {
									amount: i.value.down_payment_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[7] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(L, {
									amount: i.value.interest_amount,
									class: "mt-1 block text-xl font-semibold text-heading"
								}, null, 8, ["amount"])]),
								u("div", null, [t[8] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(L, {
									amount: i.value.financed_total,
									class: "mt-1 block text-xl font-semibold text-primary-500"
								}, null, 8, ["amount"])])
							])]),
							_: 1
						}),
						d(R, null, {
							header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
							default: v(() => [u("div", it, [u("div", null, [
								u("div", at, [t[10] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", ot, p(w.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", st, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, w.value.percentage)}%` })
								}, null, 4)]),
								u("p", Z, [
									d(L, { amount: w.value.paid }, null, 8, ["amount"]),
									t[11] ||= f(" / ", -1),
									d(L, { amount: w.value.total }, null, 8, ["amount"]),
									t[12] ||= f(" paid ", -1)
								])
							]), u("div", null, [
								u("div", Q, [t[13] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", ct, p(T.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", lt, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, T.value.percentage)}%` })
								}, null, 4)]),
								u("p", $, p(T.value.paid) + " / " + p(T.value.total) + " installments settled ", 1)
							])])]),
							_: 1
						}),
						d(R, { "container-class": "p-0" }, {
							header: v(() => [u("div", ut, [t[15] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), S.value?.generate_invoice ? (c(), y(o, {
								key: 0,
								size: "sm",
								variant: "primary-outline",
								loading: s.value,
								onClick: F
							}, {
								default: v(() => [...t[14] ||= [f(" Generate All Missing ", -1)]]),
								_: 1
							}, 8, ["loading"])) : g("", !0)])]),
							default: v(() => [d(z, {
								data: b.value,
								columns: E,
								loading: s.value,
								"placeholder-count": 5
							}, {
								"cell-due_date": v(({ row: e }) => [f(p(D(e.data.due_date)), 1)]),
								"cell-amount": v(({ row: e }) => [d(L, { amount: e.data.amount }, null, 8, ["amount"])]),
								"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.financial_status)]) }, p(O(e.data.financial_status)), 3)]),
								"cell-paid_amount": v(({ row: e }) => [d(L, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
								"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(L, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
								"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(A, {
									key: 0,
									to: `/admin/invoices/${e.data.invoice_id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.data.invoice_number), 1)]),
									_: 2
								}, 1032, ["to"])) : (c(), l("span", dt, "Not generated"))]),
								"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", ft, p(e.data.invoice_reference), 1)) : (c(), l("span", pt, "-"))]),
								"cell-actions": v(({ row: e }) => [S.value?.generate_invoice && !e.data.is_generated ? (c(), y(o, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: s.value,
									onClick: (t) => P(e.data)
								}, {
									default: v(() => [...t[16] ||= [f(" Generate ", -1)]]),
									_: 1
								}, 8, ["loading", "onClick"])) : S.value?.record_payment && e.data.is_generated && e.data.outstanding_amount > 0 ? (c(), y(A, {
									key: 1,
									to: `/admin/payments/${e.data.invoice_id}/create`,
									class: "text-sm font-medium text-primary-600 hover:text-primary-700"
								}, {
									default: v(() => [...t[17] ||= [f(" Record payment ", -1)]]),
									_: 1
								}, 8, ["to"])) : e.data.is_generated ? (c(), l("span", mt, "Generated")) : g("", !0)]),
								_: 1
							}, 8, ["data", "loading"])]),
							_: 1
						})
					]), d(R, { class: "h-fit" }, {
						header: v(() => [...t[18] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
						default: v(() => [u("dl", ht, [
							u("div", gt, [t[19] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(i.value.state)]) }, p(O(i.value.state)), 3)])]),
							u("div", _t, [t[20] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", vt, p(i.value.schedule_type), 1)]),
							u("div", yt, [t[21] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", bt, p(i.value.installment_count), 1)]),
							i.value.frequency ? (c(), l("div", xt, [t[22] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", St, p(i.value.frequency), 1)])) : g("", !0),
							u("div", Ct, [t[23] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", wt, p(i.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
							u("div", Tt, [u("dt", Et, p(i.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Dt, [d(A, {
								to: `/admin/invoices/${i.value.original_invoice.id}/view`,
								class: "font-medium text-primary-500 hover:text-primary-600"
							}, {
								default: v(() => [f(p(i.value.original_invoice.invoice_number), 1)]),
								_: 1
							}, 8, ["to"]), i.value.original_invoice.reference_number ? (c(), l("span", Ot, p(i.value.original_invoice.reference_number), 1)) : g("", !0)])]),
							i.value.first_due_date ? (c(), l("div", kt, [t[24] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", At, p(D(i.value.first_due_date)), 1)])) : g("", !0),
							i.value.last_due_date ? (c(), l("div", jt, [t[25] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", Mt, p(D(i.value.last_due_date)), 1)])) : g("", !0),
							i.value.confirmed_at ? (c(), l("div", Nt, [t[26] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Pt, p(D(i.value.confirmed_at)), 1)])) : g("", !0),
							i.value.cancelled_at ? (c(), l("div", Ft, [t[27] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", It, p(D(i.value.cancelled_at)), 1)])) : g("", !0),
							i.value.interest_type === "none" ? g("", !0) : (c(), l("div", Lt, [t[28] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Rt, [f(p(i.value.interest_type === "percentage" ? `${i.value.interest_rate / 100}%` : "") + " ", 1), i.value.interest_type === "fixed" ? (c(), y(L, {
								key: 0,
								amount: i.value.interest_amount
							}, null, 8, ["amount"])) : g("", !0)])]))
						])]),
						_: 1
					})])
				], 64)) : s.value ? (c(), l("div", zt, [d(B, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)]),
				_: 1
			});
		};
	}
}), Vt = { class: "text-base font-semibold text-heading" }, Ht = { class: "font-normal text-muted" }, Ut = { class: "space-y-6" }, Wt = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Gt = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Kt = { class: "flex flex-wrap items-end gap-3" }, qt = { class: "flex flex-wrap items-end gap-3" }, Jt = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, Yt = {
	key: 0,
	class: "ml-7 border-l border-line-light pl-4"
}, Xt = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Zt = { class: "overflow-x-auto rounded-lg border border-line-default" }, Qt = { class: "min-w-full divide-y divide-line-default" }, $t = { class: "divide-y divide-line-light" }, en = { class: "px-4 py-3 text-sm text-body" }, tn = { class: "px-4 py-3" }, nn = { class: "px-4 py-3" }, rn = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, an = { class: "flex justify-between" }, on = { class: "flex justify-between" }, sn = { class: "flex justify-between" }, cn = {
	key: 0,
	class: "text-alert-error-text"
}, ln = {
	key: 1,
	class: "text-alert-warning-text"
}, un = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, dn = { class: "flex justify-end gap-3" }, fn = {
	key: 2,
	class: "flex justify-center py-12"
}, pn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => N()), s = M(), h = q(), S = t(() => Number(o.value.params.id)), C = n(null), w = n(!1), T = n(null), E = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: Y(),
			invoice_generation_mode: "child"
		}), D = n([]), O = t(() => E.original_amount / 100), k = t(() => G(E.installment_count)), A = t(() => U(E.down_payment_amount)), j = t(() => E.original_amount - A.value), I = t(() => E.interest_type === "percentage" ? Math.round(j.value * W(E.interest_rate) / 100) : E.interest_type === "fixed" ? U(E.interest_amount) : 0), L = t(() => j.value + I.value), R = t(() => D.value.reduce((e, t) => e + U(t.amount), 0)), z = t(() => L.value - R.value), B = [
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
		async function V() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (E.reference = e.reference, E.original_amount = e.original_amount, E.down_payment_amount = String(e.down_payment_amount / 100), E.interest_type = e.interest_type, E.interest_rate = String(e.interest_rate / 100), E.interest_amount = String(e.interest_amount / 100), E.schedule_type = e.schedule_type, E.installment_count = e.installment_count, E.frequency = e.frequency || "monthly", E.first_due_date = e.first_due_date || Y(), E.invoice_generation_mode = e.invoice_generation_mode || "child", D.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: String(e.amount / 100)
				})));
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				w.value = !1;
			}
		}
		function H(e) {
			return J(e, P());
		}
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function W(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function G(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function K(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function Y() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), K(e);
		}
		function ee(e) {
			let t = /* @__PURE__ */ new Date(`${E.first_due_date}T00:00:00`);
			return E.frequency === "weekly" && t.setDate(t.getDate() + e * 7), E.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), E.frequency === "monthly" && t.setMonth(t.getMonth() + e), E.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), K(t);
		}
		function te(e) {
			let t = U(D.value[e]?.amount || 0), n = R.value - t;
			return Math.max(0, L.value - n) / 100;
		}
		async function ne() {
			if (C.value) {
				w.value = !0, T.value = null;
				try {
					let e = E.schedule_type === "manual" && D.value[0]?.due_date || E.first_due_date;
					await h.updatePlan(S.value, {
						reference: E.reference,
						down_payment_amount: U(E.down_payment_amount),
						interest_type: E.interest_type,
						interest_rate: E.interest_type === "percentage" ? Math.round(W(E.interest_rate) * 100) : 0,
						interest_amount: E.interest_type === "fixed" ? U(E.interest_amount) : 0,
						schedule_type: E.schedule_type,
						installment_count: k.value,
						frequency: E.frequency,
						first_due_date: e,
						installments: E.schedule_type === "manual" ? D.value.map((e) => ({
							due_date: e.due_date,
							amount: U(e.amount)
						})) : void 0,
						invoice_generation_mode: E.invoice_generation_mode
					}), s.push(`/admin/modules/payment-plan/${S.value}`);
				} catch (e) {
					T.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					w.value = !1;
				}
			}
		}
		return a(() => {
			Promise.all([F(), V()]);
		}), i(() => [E.schedule_type, E.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = G(t);
			for (; D.value.length < n;) D.value.push({
				due_date: ee(D.value.length),
				amount: "0"
			});
			D.value.splice(n);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), k = _("BaseRadio"), A = _("BaseSelectInput"), j = _("BaseFormatMoney"), M = _("BaseButton"), N = _("router-link"), P = _("BaseCard"), F = _("BaseSpinner"), I = _("BasePage");
			return c(), y(I, { class: "mx-auto max-w-7xl" }, {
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
									to: "/admin/modules/payment-plan"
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
					T.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [T.value]
					}, null, 8, ["errors"])) : g("", !0),
					C.value ? (c(), y(P, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", Vt, [f(p(C.value.reference) + " ", 1), u("span", Ht, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", dn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[24] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: ne
						}, {
							default: v(() => [...t[25] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Ut, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", Wt, " This plan cannot be modified because its state or financial history is locked. ")),
							d(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: E.reference,
									"onUpdate:modelValue": t[0] ||= (e) => E.reference = e,
									disabled: !C.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							C.value.actions.edit ? (c(), y(h, { key: 1 }, {
								default: v(() => [d(s, { label: "Original amount" }, {
									default: v(() => [d(o, {
										"model-value": H(E.original_amount),
										disabled: ""
									}, null, 8, ["model-value"])]),
									_: 1
								}), d(s, {
									label: "Down payment",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: E.down_payment_amount,
										"onUpdate:modelValue": t[1] ||= (e) => E.down_payment_amount = e,
										type: "number",
										min: "0",
										max: O.value,
										step: "0.01"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0),
							C.value.actions.edit ? (c(), l("section", Gt, [
								t[17] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								d(k, {
									id: "edit-interest-none",
									modelValue: E.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => E.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"]),
								u("div", Kt, [d(k, {
									id: "edit-interest-percentage",
									modelValue: E.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => E.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"]), E.interest_type === "percentage" ? (c(), y(s, {
									key: 0,
									label: "Rate (%)"
								}, {
									default: v(() => [d(o, {
										modelValue: E.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => E.interest_rate = e,
										type: "number",
										min: "0",
										max: "100",
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)]),
								u("div", qt, [d(k, {
									id: "edit-interest-fixed",
									modelValue: E.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => E.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"]), E.interest_type === "fixed" ? (c(), y(s, {
									key: 0,
									label: "Interest amount"
								}, {
									default: v(() => [d(o, {
										modelValue: E.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => E.interest_amount = e,
										type: "number",
										min: "0",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", Jt, [
								t[22] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								d(k, {
									id: "edit-schedule-automatic",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"]),
								E.schedule_type === "automatic" ? (c(), l("div", Yt, [d(h, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: E.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => E.installment_count = e,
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
											default: v(() => [d(A, {
												modelValue: E.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => E.frequency = e,
												options: B,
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
												modelValue: E.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => E.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								})])) : g("", !0),
								d(k, {
									id: "edit-schedule-manual",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"]),
								E.schedule_type === "manual" ? (c(), l("div", Xt, [
									d(h, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: E.installment_count,
													"onUpdate:modelValue": t[12] ||= (e) => E.installment_count = e,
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
												default: v(() => [d(A, {
													modelValue: E.frequency,
													"onUpdate:modelValue": t[13] ||= (e) => E.frequency = e,
													options: B,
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
													modelValue: E.first_due_date,
													"onUpdate:modelValue": t[14] ||= (e) => E.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Zt, [u("table", Qt, [t[18] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", $t, [(c(!0), l(x, null, b(D.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", en, p(t + 1), 1),
										u("td", tn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", nn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: te(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", rn, [
										u("div", an, [t[19] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: R.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", on, [t[20] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: L.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", sn, [t[21] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, z.value),
											class: m(["font-semibold", z.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										R.value > L.value ? (c(), l("p", cn, " Manual schedule total cannot exceed the financed total. ")) : R.value < L.value ? (c(), l("p", ln, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", un, [
								t[23] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								d(k, {
									id: "edit-invoice-generation-child",
									modelValue: E.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => E.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"]),
								d(k, {
									id: "edit-invoice-generation-independent",
									modelValue: E.invoice_generation_mode,
									"onUpdate:modelValue": t[16] ||= (e) => E.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"])
							])) : g("", !0)
						])]),
						_: 1
					})) : w.value ? (c(), l("div", fn, [d(F, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), mn = { class: "min-w-32" }, hn = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, gn = { class: "mt-1 text-xs text-subtle" }, _n = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, vn = /* @__PURE__ */ s({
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
		], w = t(() => {
			let e = o.value.trim().toLowerCase();
			return i.plans.filter((t) => s.value !== "ALL" && t.status !== s.value && t.state !== s.value ? !1 : e ? t.reference.toLowerCase().includes(e) || t.customer.name.toLowerCase().includes(e) || t.original_invoice.invoice_number.toLowerCase().includes(e) : !0).map((e) => ({
				...e,
				paid_amount: e.financial_progress.paid,
				outstanding_amount: e.financial_progress.outstanding,
				customer_name: e.customer.name,
				invoice_number: e.original_invoice.invoice_number
			}));
		}), T = t(() => ({
			currentPage: i.pagination.current_page,
			totalPages: i.pagination.last_page,
			totalCount: i.pagination.total,
			count: i.plans.length,
			limit: i.pagination.per_page
		})), E = [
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
			},
			{
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right ps-0"
			}
		];
		function D(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function O(e) {
			return e.charAt(0).toUpperCase() + e.slice(1);
		}
		function k(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				expired: "bg-alert-error-bg text-alert-error-text",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function A(e = 1) {
			await i.fetchPlans({
				status: s.value === "ALL" ? void 0 : s.value,
				search: o.value.trim() || void 0,
				page: e
			});
		}
		async function j(e) {
			await i.confirmPlan(e.id), await A(i.pagination.current_page);
		}
		async function N(e) {
			await i.generateBatchInvoices(e.id), await A(i.pagination.current_page);
		}
		async function P(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await A(i.pagination.current_page));
		}
		function F() {
			o.value = "", s.value = "ALL", A();
		}
		function I() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			A();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), M = _("BaseButton"), L = _("BasePageHeader"), R = _("BaseInput"), z = _("BaseInputGroup"), B = _("BaseSelectInput"), V = _("BaseFilterWrapper"), H = _("BaseErrorAlert"), U = _("BaseEmptyPlaceholder"), W = _("router-link"), G = _("BaseFormatMoney"), K = _("BaseDropdownItem"), q = _("BaseDropdown"), J = _("BaseTable"), Y = _("BaseTablePagination"), ee = _("BasePage");
			return c(), y(ee, null, {
				default: v(() => [
					d(L, { title: "Payment Plans" }, {
						actions: v(() => [d(M, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => l.value = !l.value
						}, {
							left: v((e) => [d(a, {
								name: l.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(l.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), d(M, {
							variant: "primary",
							class: "ml-3",
							onClick: I
						}, {
							left: v((e) => [d(a, {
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
					d(V, {
						show: l.value,
						class: "mt-5",
						onClear: F
					}, {
						default: v(() => [d(z, { label: "Search" }, {
							default: v(() => [d(R, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= S((e) => A(), ["enter"])
							}, {
								left: v((e) => [d(a, {
									name: "MagnifyingGlassIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), d(z, { label: "Status" }, {
							default: v(() => [d(B, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => A()],
								options: x,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					C(i).error ? (c(), y(H, {
						key: 0,
						class: "mt-5",
						errors: [C(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!b.value && !w.value.length ? (c(), y(U, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [d(M, {
							variant: "primary-outline",
							onClick: I
						}, {
							left: v((e) => [d(a, {
								name: "PlusIcon",
								class: m(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[6] ||= f(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (c(), y(J, {
						key: 2,
						data: w.value,
						columns: E,
						loading: b.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(W, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(W, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financed_total": v(({ row: e }) => [d(G, { amount: e.data.financed_total }, null, 8, ["amount"])]),
						"cell-paid_amount": v(({ row: e }) => [d(G, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
						"cell-outstanding_amount": v(({ row: e }) => [d(G, { amount: e.data.outstanding_amount }, null, 8, ["amount"])]),
						"cell-progress": v(({ row: e }) => [u("div", mn, [u("div", hn, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", gn, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)]) }, p(O(e.data.state)), 3)]),
						"cell-created_at": v(({ row: e }) => [f(p(D(e.data.created_at)), 1)]),
						"cell-actions": v(({ row: e }) => [d(q, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", _n, [d(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								d(K, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [d(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[7] ||= f(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (c(), y(K, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [d(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[8] ||= f(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (c(), y(K, {
									key: 1,
									onClick: (t) => j(e.data)
								}, {
									default: v(() => [d(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[9] ||= f(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.generate_invoice ? (c(), y(K, {
									key: 2,
									onClick: (t) => N(e.data)
								}, {
									default: v(() => [d(a, {
										name: "DocumentPlusIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[10] ||= f(" Generate Invoices ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(K, {
									key: 3,
									onClick: (t) => P(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[11] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					T.value.totalPages > 1 ? (c(), y(Y, {
						key: 3,
						pagination: T.value,
						onPageChange: A
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function yn(e) {
	e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: w(vn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: w(et),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: w(Bt),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: w(pn),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var bn = {
	key: 0,
	class: "mx-6 mt-5 rounded-xl border border-line-default bg-surface p-5"
}, xn = { class: "flex flex-wrap items-start justify-between gap-4" }, Sn = { class: "text-base font-semibold text-heading" }, Cn = { class: "mt-1 text-sm text-subtle" }, wn = {
	key: 1,
	class: "text-right text-sm"
}, Tn = { class: "font-semibold text-heading" }, En = {
	key: 0,
	class: "mt-5 space-y-5 border-t border-line-light pt-5"
}, Dn = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, On = { class: "font-semibold text-heading" }, kn = { class: "mt-3 space-y-4" }, An = {
	key: 0,
	class: "ml-7 border-l border-line-light pl-4"
}, jn = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Mn = { class: "overflow-x-auto rounded-lg border border-line-default" }, Nn = { class: "min-w-full divide-y divide-line-light text-sm" }, Pn = { class: "divide-y divide-line-light" }, Fn = { class: "px-4 py-3 text-body" }, In = { class: "min-w-48 px-4 py-3" }, Ln = { class: "min-w-48 px-4 py-3" }, Rn = { class: "grid gap-3 text-sm md:grid-cols-2" }, zn = { class: "border border-line-light bg-surface-secondary p-3" }, Bn = { class: "font-semibold text-heading" }, Vn = { class: "border border-line-light bg-surface-secondary p-3" }, Hn = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Un = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Wn = { class: "mt-3 space-y-3" }, Gn = { class: "grid gap-3 text-sm md:grid-cols-3" }, Kn = { class: "border border-line-light bg-surface-secondary p-3" }, qn = { class: "font-semibold text-heading" }, Jn = { class: "border border-line-light bg-surface-secondary p-3" }, Yn = { class: "font-semibold text-heading" }, Xn = { class: "border border-line-light bg-surface-secondary p-3" }, Zn = { class: "text-subtle" }, Qn = { class: "font-semibold text-heading" }, $n = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlan",
	props: {
		context: {},
		showToggle: { type: Boolean }
	},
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
		], h = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create")), S = t(() => Math.max(0, Math.round(n.context.total()))), w = t(() => Math.min(S.value, P(r.downPaymentAmount))), T = t(() => Math.max(0, S.value - w.value)), E = t(() => r.interestType === "percentage" ? Math.round(T.value * F(r.interestRate) / 100) : r.interestType === "fixed" ? P(r.interestAmount) : 0), D = t(() => T.value + E.value), A = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(D.value / e);
		}), j = t(() => r.manualInstallments.reduce((e, t) => e + P(t.amount), 0)), M = t(() => D.value - j.value), N = t(() => n.context.currency());
		function P(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function F(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function I(e) {
			return J(e, N.value);
		}
		function L() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function R(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function z(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), R(t));
		}
		function B() {
			let e = L(), t = Math.floor(D.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? D.value - n : t;
				r.amount = String(Math.max(0, a) / 100), n += a;
			});
		}
		function V(e = !1, t = !0) {
			let n = L();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: z(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = z(t);
			}), t && B();
		}
		function H(e) {
			let t = P(r.manualInstallments[e]?.amount ?? 0), n = j.value - t;
			return Math.max(0, D.value - n) / 100;
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && V();
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && V(!0, !1);
		}), i(D, () => {
			r.scheduleType === "manual" && V();
		}), a(k), o(k), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), w = _("BaseSelectInput"), D = _("BaseInputGrid"), O = _("BaseRadio");
			return h.value && (e.showToggle || C(r).enabled) ? (c(), l("section", bn, [u("div", xn, [u("div", null, [u("h2", Sn, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", Cn, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: C(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => C(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", wn, [n[15] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", Tn, p(I(S.value)), 1)]))]), C(r).enabled ? (c(), l("div", En, [
				e.showToggle ? (c(), l("div", Dn, [n[16] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", On, p(I(S.value)), 1)])) : g("", !0),
				d(D, null, {
					default: v(() => [
						d(o, { label: "Down payment" }, {
							default: v(() => [d(a, {
								modelValue: C(r).downPaymentAmount,
								"onUpdate:modelValue": n[1] ||= (e) => C(r).downPaymentAmount = e,
								type: "number",
								min: "0",
								max: S.value / 100,
								step: "0.01"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						d(o, { label: "Interest" }, {
							default: v(() => [d(w, {
								modelValue: C(r).interestType,
								"onUpdate:modelValue": n[2] ||= (e) => C(r).interestType = e,
								options: f,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						}),
						C(r).interestType === "percentage" ? (c(), y(o, {
							key: 0,
							label: "Interest rate (%)"
						}, {
							default: v(() => [d(a, {
								modelValue: C(r).interestRate,
								"onUpdate:modelValue": n[3] ||= (e) => C(r).interestRate = e,
								type: "number",
								min: "0",
								max: "100",
								step: "0.01",
								"inline-addon": "%"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						C(r).interestType === "fixed" ? (c(), y(o, {
							key: 1,
							label: "Interest amount"
						}, {
							default: v(() => [d(a, {
								modelValue: C(r).interestAmount,
								"onUpdate:modelValue": n[4] ||= (e) => C(r).interestAmount = e,
								type: "number",
								min: "0",
								step: "0.01"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0)
					]),
					_: 1
				}),
				u("div", null, [
					n[20] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule", -1),
					n[21] ||= u("p", { class: "mt-1 text-sm text-muted" }, " Choose automatic installments or enter each installment manually. ", -1),
					u("div", kn, [
						d(O, {
							id: "invoice-create-schedule-automatic",
							modelValue: C(r).scheduleType,
							"onUpdate:modelValue": n[5] ||= (e) => C(r).scheduleType = e,
							name: "invoice-create-schedule-type",
							value: "automatic",
							label: "Automatic"
						}, null, 8, ["modelValue"]),
						C(r).scheduleType === "automatic" ? (c(), l("div", An, [d(D, null, {
							default: v(() => [
								d(o, { label: "Installments" }, {
									default: v(() => [d(a, {
										modelValue: C(r).installmentCount,
										"onUpdate:modelValue": n[6] ||= (e) => C(r).installmentCount = e,
										type: "number",
										min: "1",
										max: "1000",
										step: "1"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d(o, { label: "Frequency" }, {
									default: v(() => [d(w, {
										modelValue: C(r).frequency,
										"onUpdate:modelValue": n[7] ||= (e) => C(r).frequency = e,
										options: s,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d(o, { label: "First due date" }, {
									default: v(() => [d(a, {
										modelValue: C(r).firstDueDate,
										"onUpdate:modelValue": n[8] ||= (e) => C(r).firstDueDate = e,
										type: "date"
									}, null, 8, ["modelValue"])]),
									_: 1
								})
							]),
							_: 1
						})])) : g("", !0),
						d(O, {
							id: "invoice-create-schedule-manual",
							modelValue: C(r).scheduleType,
							"onUpdate:modelValue": n[9] ||= (e) => C(r).scheduleType = e,
							name: "invoice-create-schedule-type",
							value: "manual",
							label: "Manual"
						}, null, 8, ["modelValue"]),
						C(r).scheduleType === "manual" ? (c(), l("div", jn, [
							d(D, null, {
								default: v(() => [
									d(o, { label: "Installments" }, {
										default: v(() => [d(a, {
											modelValue: C(r).installmentCount,
											"onUpdate:modelValue": n[10] ||= (e) => C(r).installmentCount = e,
											type: "number",
											min: "1",
											max: "1000",
											step: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(o, { label: "Frequency" }, {
										default: v(() => [d(w, {
											modelValue: C(r).frequency,
											"onUpdate:modelValue": n[11] ||= (e) => C(r).frequency = e,
											options: s,
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(o, { label: "First due date" }, {
										default: v(() => [d(a, {
											modelValue: C(r).firstDueDate,
											"onUpdate:modelValue": n[12] ||= (e) => C(r).firstDueDate = e,
											type: "date"
										}, null, 8, ["modelValue"])]),
										_: 1
									})
								]),
								_: 1
							}),
							u("div", Mn, [u("table", Nn, [n[17] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
								u("th", { class: "px-4 py-3 font-medium" }, "Installment"),
								u("th", { class: "px-4 py-3 font-medium" }, "Date"),
								u("th", { class: "px-4 py-3 font-medium" }, "Amount")
							])], -1), u("tbody", Pn, [(c(!0), l(x, null, b(C(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
								u("td", Fn, p(t + 1), 1),
								u("td", In, [d(a, {
									modelValue: e.dueDate,
									"onUpdate:modelValue": (t) => e.dueDate = t,
									type: "date"
								}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
								u("td", Ln, [d(a, {
									modelValue: e.amount,
									"onUpdate:modelValue": (t) => e.amount = t,
									type: "number",
									min: "0.01",
									max: H(t),
									step: "0.01"
								}, null, 8, [
									"modelValue",
									"onUpdate:modelValue",
									"max"
								])])
							]))), 128))])])]),
							u("div", Rn, [u("div", zn, [n[18] ||= u("div", { class: "text-subtle" }, "Allocated total", -1), u("div", Bn, p(I(j.value)), 1)]), u("div", Vn, [n[19] ||= u("div", { class: "text-subtle" }, "Remaining balance", -1), u("div", { class: m(["font-semibold", M.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(I(Math.abs(M.value))), 3)])]),
							M.value > 0 ? (c(), l("p", Hn, " Manual installment amounts must allocate the full financed total. ")) : M.value < 0 ? (c(), l("p", Un, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
						])) : g("", !0)
					])
				]),
				u("div", null, [n[22] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Generated invoice relationship", -1), u("div", Wn, [d(O, {
					id: "invoice-create-generation-child",
					modelValue: C(r).invoiceGenerationMode,
					"onUpdate:modelValue": n[13] ||= (e) => C(r).invoiceGenerationMode = e,
					name: "invoice-create-generation-mode",
					value: "child",
					label: "Child invoice of parent"
				}, null, 8, ["modelValue"]), d(O, {
					id: "invoice-create-generation-independent",
					modelValue: C(r).invoiceGenerationMode,
					"onUpdate:modelValue": n[14] ||= (e) => C(r).invoiceGenerationMode = e,
					name: "invoice-create-generation-mode",
					value: "independent",
					label: "Independent invoice"
				}, null, 8, ["modelValue"])])]),
				u("div", Gn, [
					u("div", Kn, [n[23] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", qn, p(I(T.value)), 1)]),
					u("div", Jn, [n[24] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", Yn, p(I(E.value)), 1)]),
					u("div", Xn, [u("div", Zn, p(C(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", Qn, p(I(C(r).scheduleType === "automatic" ? A.value : j.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), er = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, tr = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create"));
		return i(r, (e) => {
			e || (O.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", er, [d(n, {
				modelValue: C(O).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => C(O).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), nr = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), l = t(() => {
			let e = a.value;
			return s.value && o.value.length === 0 && e !== null && r.context.can("payment-plan:create") && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function u(e) {
			s.value = !1;
			try {
				o.value = (await z.byInvoice(e)).data;
			} catch {
				o.value = [];
			} finally {
				s.value = !0;
			}
		}
		return i(() => a.value?.id, (e) => {
			e ? u(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseIcon"), r = _("BaseButton"), i = _("router-link");
			return l.value ? (c(), y(i, {
				key: 0,
				to: `/admin/modules/payment-plan/create?invoice=${a.value?.id}`,
				class: "inline-flex rounded-lg"
			}, {
				default: v(() => [d(r, {
					tag: "span",
					variant: "primary-outline"
				}, {
					left: v((e) => [d(n, {
						name: "CalendarDaysIcon",
						class: m(e.class)
					}, null, 8, ["class"])]),
					default: v(() => [t[0] ||= f(" Create Payment Plan ", -1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["to"])) : g("", !0);
		};
	}
}), rr = { class: "flex flex-wrap items-center justify-between gap-3" }, ir = { class: "divide-y divide-line-light" }, ar = { class: "mt-1 text-xs text-muted" }, or = { class: "mt-1 text-xs text-body" }, sr = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, cr = {
	key: 1,
	class: "font-medium text-body"
}, lr = {
	key: 1,
	class: "mt-1 text-xs text-muted"
}, ur = { class: "font-medium text-body" }, dr = { class: "flex items-center gap-2" }, fr = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), m = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create")) return !1;
			let t = o.value.some((t) => t.installments.some((t) => t.invoice_id === e.id)), n = o.value.some((t) => t.original_invoice.id === e.id);
			return e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null && !t && !n;
		});
		async function h(e) {
			try {
				o.value = (await z.byInvoice(e)).data, s.value = !0;
			} catch {
				o.value = [];
			}
		}
		function S(e) {
			return e.installments.find((e) => e.invoice_id === a.value?.id);
		}
		function C() {
			return a.value?.currency ?? a.value?.customer?.currency ?? null;
		}
		return i(() => a.value?.id, (e) => {
			e ? h(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseButton"), r = _("router-link"), i = _("BaseFormatMoney"), s = _("BaseCard");
			return a.value && (m.value || o.value.length) ? (c(), y(s, { key: 0 }, {
				header: v(() => [u("div", rr, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
					key: 0,
					to: `/admin/modules/payment-plan/create?invoice=${a.value.id}`,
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
				}, 8, ["to"])) : g("", !0)])]),
				default: v(() => [u("div", ir, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [
					d(r, {
						to: `/admin/modules/payment-plan/${e.id}`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.reference), 1)]),
						_: 2
					}, 1032, ["to"]),
					u("div", ar, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1),
					u("div", or, p(e.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1),
					e.invoice_generation_mode === "child" ? (c(), l("div", sr, [t[2] ||= f(" Parent invoice: ", -1), e.original_invoice.id === a.value.id ? (c(), l("span", cr, "This invoice")) : (c(), y(r, {
						key: 0,
						to: `/admin/invoices/${e.original_invoice.id}/view`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.original_invoice.invoice_number), 1)]),
						_: 2
					}, 1032, ["to"]))])) : g("", !0),
					S(e) ? (c(), l("div", lr, [t[3] ||= f(" Installment reference: ", -1), u("span", ur, p(S(e)?.invoice_reference || "-"), 1)])) : g("", !0)
				]), u("div", dr, [d(i, {
					amount: e.financed_total,
					currency: C(),
					class: "font-medium text-heading"
				}, null, 8, ["amount", "currency"]), e.actions.edit ? (c(), y(r, {
					key: 0,
					to: `/admin/modules/payment-plan/${e.id}/edit`,
					class: "text-sm font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [...t[4] ||= [f(" Edit ", -1)]]),
					_: 1
				}, 8, ["to"])) : g("", !0)])]))), 128))])]),
				_: 1
			})) : g("", !0);
		};
	}
}), pr = /* @__PURE__ */ s({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n(!0), o = n(!1), s = n([]), u = t(() => r.context.invoice()), p = t(() => s.value[0] ?? null), m = t(() => {
			let e = u.value;
			return !i.value && o.value && p.value === null && e !== null && r.context.can("payment-plan:create") && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function h() {
			let e = u.value;
			if (!e || !r.context.can("payment-plan:view")) {
				i.value = !1;
				return;
			}
			try {
				s.value = (await z.byInvoice(e.id)).data, o.value = !0;
			} catch {
				s.value = [];
			} finally {
				i.value = !1;
			}
		}
		return a(() => {
			h();
		}), (e, t) => {
			let n = _("BaseIcon"), r = _("BaseDropdownItem");
			return c(), l(x, null, [p.value?.actions.view ? (c(), y(r, {
				key: 0,
				to: `/admin/modules/payment-plan/${p.value.id}`
			}, {
				default: v(() => [d(n, {
					name: "EyeIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[0] ||= f(" View Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : g("", !0), p.value?.actions.edit ? (c(), y(r, {
				key: 1,
				to: `/admin/modules/payment-plan/${p.value.id}/edit`
			}, {
				default: v(() => [d(n, {
					name: "PencilIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[1] ||= f(" Edit Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : m.value ? (c(), y(r, {
				key: 2,
				to: `/admin/modules/payment-plan/create?invoice=${u.value?.id}`
			}, {
				default: v(() => [d(n, {
					name: "CalendarDaysIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[2] ||= f(" Create Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : g("", !0)], 64);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/integrations/invoices.ts
function mr(e) {
	e.registerCreateAction?.({
		id: "payment-plan.create",
		label: "New Payment Plan",
		icon: "DocumentTextIcon",
		to: "/admin/modules/payment-plan/create",
		ability: "payment-plan:create"
	}), e.registerInvoiceAction?.({
		id: "payment-plan.invoice-action",
		priority: 80,
		component: pr
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: nr
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: tr
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: $n,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!O.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create")) return !1;
			try {
				let e = await z.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), hr(O.downPaymentAmount)),
					interest_type: O.interestType,
					interest_rate: O.interestType === "percentage" ? Math.round(gr(O.interestRate) * 100) : 0,
					interest_amount: O.interestType === "fixed" ? hr(O.interestAmount) : 0,
					schedule_type: O.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(O.installmentCount) || 1)),
					frequency: O.frequency,
					first_due_date: O.scheduleType === "manual" ? O.manualInstallments[0]?.dueDate ?? O.firstDueDate : O.firstDueDate,
					invoice_generation_mode: O.invoiceGenerationMode,
					installments: O.scheduleType === "manual" ? O.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: hr(e.amount)
					})) : void 0
				});
				await M().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", _r(n)), await M().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: fr,
		props: { showCreateAction: !e.registerInvoiceDetailAction }
	});
}
function hr(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function gr(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function _r(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	A(n.client, t), z.setClient(n.client), yn(n), mr(n);
});
//#endregion
