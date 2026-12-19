//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onActivated, s = e.onBeforeUnmount, c = e.defineComponent, l = e.openBlock, u = e.createElementBlock, d = e.createElementVNode, f = e.createVNode, p = e.createTextVNode, m = e.toDisplayString, h = e.normalizeClass, ee = e.normalizeStyle, g = e.createCommentVNode, _ = e.resolveComponent;
e.resolveDynamicComponent;
var v = e.withCtx, y = e.createBlock;
e.createSlots;
var b = e.renderList, x = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps;
var S = e.withModifiers, C = e.withKeys;
e.withDirectives, e.vShow;
var w = e.unref;
e.isRef;
var T = e.markRaw, E = null, D = null, O = n(null), k = null, A = n(null), j = r({
	enabled: !1,
	downPaymentAmount: "0",
	interestType: "none",
	interestRate: "0",
	interestAmount: "0",
	scheduleType: "automatic",
	invoiceGenerationMode: "child",
	installmentCount: 12,
	frequency: "monthly",
	frequencyIntervalDays: 30,
	firstDueDate: H(),
	firstDueDateTouched: !1,
	manualInstallments: []
});
function M(e, t) {
	let n = I(A.value, e, t);
	Object.assign(j, {
		enabled: !1,
		downPaymentAmount: "0",
		interestType: A.value?.default_interest_type ?? "none",
		interestRate: "0",
		interestAmount: "0",
		scheduleType: A.value?.default_schedule_mode ?? "automatic",
		invoiceGenerationMode: A.value?.default_invoice_relationship ?? "child",
		installmentCount: A.value?.default_installment_count ?? 12,
		frequency: A.value?.default_frequency ?? "monthly",
		frequencyIntervalDays: A.value?.default_frequency_interval_days ?? 30,
		firstDueDate: n,
		firstDueDateTouched: !1,
		manualInstallments: []
	});
}
function N(e) {
	A.value = e;
}
function P() {
	return A.value;
}
function F() {
	return A.value?.global_enabled === !0 && A.value?.enable_payment_plans === !0;
}
function I(e, t, n) {
	let r = e?.default_first_due_date_rule ?? "invoice_due_date", i = Math.max(0, e?.default_first_due_date_days ?? 0);
	if (r === "invoice_due_date" && n) return n.slice(0, 10);
	let a = r === "days_after_invoice_date" && t ? /* @__PURE__ */ new Date(`${t.slice(0, 10)}T00:00:00`) : /* @__PURE__ */ new Date();
	return (r === "days_after_confirmation" || r === "days_after_invoice_date") && a.setDate(a.getDate() + i), U(a);
}
function te(e, t) {
	E = e, D = t, O.value = null, k = null;
}
function L() {
	if (!E) throw Error("Payment Plan runtime has not been initialized.");
	return E;
}
function R() {
	if (!D) throw Error("Payment Plan router has not been initialized.");
	return D;
}
function ne() {
	return R().currentRoute.value;
}
function z() {
	return O.value;
}
function B() {
	O.value = null, k = null;
}
async function V() {
	if (O.value) return O.value;
	if (k) return k;
	let e = L().get("/api/v1/bootstrap").then((t) => (k === e && (O.value = t.data.current_company_currency ?? null), t.data.current_company_currency ?? null)).catch((t) => {
		throw k === e && (k = null), t;
	});
	return k = e, e;
}
function H() {
	let e = /* @__PURE__ */ new Date();
	return e.setMonth(e.getMonth() + 1, 1), U(e);
}
function U(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/services/api.ts
var W = "/api/v1/payment-plans", G = /* @__PURE__ */ new Map(), K = null, q = {
	client: null,
	setClient(e) {
		this.client = e, G.clear(), K = null;
	},
	async list(e = {}) {
		let t = this.client ?? L(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${W}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? L()).get(`${W}/${e}`)).data.data;
	},
	async byInvoice(e) {
		let t = G.get(e);
		if (t) return t;
		let n = (this.client ?? L()).get(`${W}/by-invoice/${e}`).then((e) => e.data).catch((t) => {
			throw G.delete(e), t;
		});
		return G.set(e, n), n;
	},
	async searchEligibleInvoices(e = "", t = 20) {
		return (await (this.client ?? L()).get(`${W}/eligible-invoices`, { params: {
			search: e,
			limit: t
		} })).data;
	},
	async getEligibleInvoice(e) {
		return (await (this.client ?? L()).get(`${W}/eligible-invoices/${e}`)).data.data;
	},
	async create(e) {
		let t = await (this.client ?? L()).post(W, e);
		return G.delete(e.original_invoice_id), t.data.data;
	},
	async update(e, t) {
		return (await (this.client ?? L()).put(`${W}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? L()).post(`${W}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? L()).post(`${W}/${e}/cancel`)).data;
	},
	async delete(e) {
		return (await (this.client ?? L()).delete(`${W}/${e}`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? L()).get(`${W}/${e}/progress`)).data;
	},
	async updatePenalty(e, t) {
		return (await (this.client ?? L()).put(`${W}/${e}/penalty`, t)).data.data;
	},
	async bulkUpdatePenalty(e, t) {
		return (await (this.client ?? L()).put("/api/v1/payment-plans/penalty/bulk", {
			payment_plan_ids: e,
			...t
		})).data.data;
	},
	async waiveCharge(e, t, n) {
		return (await (this.client ?? L()).post(`${W}/${e}/charges/${t}/waive`, { reason: n })).data.data;
	},
	async updateInstallmentPenalty(e, t, n, r) {
		return (await (this.client ?? L()).put(`${W}/${e}/installments/${t}/penalty`, {
			enabled: n,
			reason: r
		})).data.data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? L()).get(`${W}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async deleteInstallment(e, t) {
		return (await (this.client ?? L()).delete(`${W}/${e}/installments/${t}`)).data.data;
	},
	async mergeInstallments(e, t, n) {
		return (await (this.client ?? L()).post(`${W}/${e}/installments/merge`, {
			installment_ids: t,
			due_date: n || void 0
		})).data.data;
	},
	async splitInstallment(e, t, n) {
		return (await (this.client ?? L()).post(`${W}/${e}/installments/${t}/split`, { installments: n })).data.data;
	},
	async rescheduleInstallments(e, t) {
		return (await (this.client ?? L()).put(`${W}/${e}/installments/reschedule`, { installments: t })).data.data;
	},
	async recalculateSchedule(e) {
		return (await (this.client ?? L()).post(`${W}/${e}/installments/recalculate`)).data.data;
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? L()).post(`${W}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? L()).post(`${W}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return K || (K = (this.client ?? L()).get(`${W}/settings`).then((e) => e.data.data).catch((e) => {
			throw K = null, e;
		}), K);
	},
	async updateSettings(e) {
		let t = await (this.client ?? L()).put(`${W}/settings`, e);
		return K = Promise.resolve(t.data.data), t.data.data;
	},
	async getAdministrationSettings() {
		return (await (this.client ?? L()).get(`${W}/administration`)).data.data;
	},
	async updateAdministrationSettings(e) {
		let t = await (this.client ?? L()).put(`${W}/administration`, e);
		return K = null, t.data.data;
	}
}, J = n([]), Y = n(null), X = n(null), Z = n(!1), Q = n(null), re = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ie() {
	let e = t(() => J.value);
	async function n(e = {}) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.list(e);
			J.value = t.data, t.meta && (re.value = t.meta);
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			Z.value = !1;
		}
	}
	async function i(e) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.get(e);
			return Y.value = t, t;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function a(e) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.create(e);
			return J.value.unshift(t), t;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function o(e, t) {
		Z.value = !0, Q.value = null;
		try {
			let n = await q.update(e, t), r = J.value.findIndex((t) => t.id === e);
			return r !== -1 && (J.value[r] = n), Y.value?.id === e && (Y.value = n), n;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function s(e) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.confirm(e), n = J.value.findIndex((t) => t.id === e);
			return n !== -1 && (J.value[n] = t), Y.value?.id === e && (Y.value = t), t;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function c(e) {
		Z.value = !0, Q.value = null;
		try {
			await q.cancel(e);
			let t = J.value.findIndex((t) => t.id === e);
			t !== -1 && (J.value[t].status = "cancelled"), Y.value?.id === e && (Y.value.status = "cancelled");
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function l(e) {
		Z.value = !0, Q.value = null;
		try {
			await q.delete(e), J.value = J.value.filter((t) => t.id !== e), Y.value?.id === e && (Y.value = null);
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			Z.value = !1;
		}
	}
	async function u(e) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.getProgress(e);
			return X.value = t, t;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			Z.value = !1;
		}
	}
	async function d(e, t) {
		Z.value = !0;
		try {
			g(await q.updatePenalty(e, t));
		} finally {
			Z.value = !1;
		}
	}
	async function f(e, t, n, r) {
		Z.value = !0;
		try {
			g(await q.updateInstallmentPenalty(e, t, n, r));
		} finally {
			Z.value = !1;
		}
	}
	async function p(e, t) {
		Z.value = !0;
		try {
			(await q.bulkUpdatePenalty(e, t)).forEach(g);
		} finally {
			Z.value = !1;
		}
	}
	async function m(e, t, n) {
		Z.value = !0;
		try {
			g(await q.waiveCharge(e, t, n));
		} finally {
			Z.value = !1;
		}
	}
	async function h(e, t) {
		Z.value = !0, Q.value = null;
		try {
			let n = await q.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			Z.value = !1;
		}
	}
	async function ee(e) {
		Z.value = !0, Q.value = null;
		try {
			let t = await q.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			Z.value = !1;
		}
	}
	function g(e) {
		let t = J.value.findIndex((t) => t.id === e.id);
		t !== -1 && (J.value[t] = e), Y.value = e;
	}
	async function _(e, t) {
		Z.value = !0, Q.value = null;
		try {
			g(await q.deleteInstallment(e, t));
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			Z.value = !1;
		}
	}
	async function v(e, t, n) {
		Z.value = !0, Q.value = null;
		try {
			g(await q.mergeInstallments(e, t, n));
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			Z.value = !1;
		}
	}
	async function y(e, t, n) {
		Z.value = !0, Q.value = null;
		try {
			g(await q.splitInstallment(e, t, n));
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			Z.value = !1;
		}
	}
	async function b(e, t) {
		Z.value = !0, Q.value = null;
		try {
			g(await q.rescheduleInstallments(e, t));
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			Z.value = !1;
		}
	}
	async function x(e) {
		Z.value = !0, Q.value = null;
		try {
			g(await q.recalculateSchedule(e));
		} catch (e) {
			throw Q.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			Z.value = !1;
		}
	}
	function S() {
		Y.value = null, X.value = null;
	}
	function C() {
		Q.value = null;
	}
	return r({
		plans: J,
		currentPlan: Y,
		progress: X,
		loading: Z,
		error: Q,
		pagination: re,
		filteredPlans: e,
		fetchPlans: n,
		fetchPlan: i,
		createPlan: a,
		updatePlan: o,
		confirmPlan: s,
		cancelPlan: c,
		deletePlan: l,
		fetchProgress: u,
		updatePenalty: d,
		updateInstallmentPenalty: f,
		bulkUpdatePenalty: p,
		waiveCharge: m,
		generateInstallmentInvoice: h,
		generateBatchInvoices: ee,
		deleteInstallment: _,
		mergeInstallments: v,
		splitInstallment: y,
		rescheduleInstallments: b,
		recalculateSchedule: x,
		clearCurrentPlan: S,
		clearError: C
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/utils/money.ts
function ae(e) {
	return Math.max(0, Math.trunc(e?.precision ?? 2));
}
function oe(e) {
	return 10 ** ae(e);
}
function $(e, t) {
	let n = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(n) ? Math.round(n * oe(t)) : 0;
}
function se(e, t) {
	return (e / oe(t)).toFixed(ae(t));
}
function ce(e) {
	let t = ae(e);
	return t === 0 ? "1" : `0.${"0".repeat(t - 1)}1`;
}
function le(e, t) {
	let n = ae(t), r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = se(e, t).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "flex flex-wrap items-center justify-between gap-4" }, de = { class: "text-lg font-medium text-heading" }, fe = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, pe = { class: "space-y-6" }, me = {
	key: 0,
	class: "space-y-4"
}, he = {
	key: 1,
	class: "space-y-4"
}, ge = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, _e = { class: "flex items-center justify-between gap-3" }, ve = { class: "flex items-center justify-between gap-3" }, ye = { class: "flex items-center justify-between gap-3" }, be = {
	key: 2,
	class: "space-y-4"
}, xe = { class: "space-y-3" }, Se = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Ce = { class: "flex justify-between" }, we = { class: "flex justify-between" }, Te = { class: "flex justify-between border-t border-line-default pt-2" }, Ee = {
	key: 3,
	class: "space-y-4"
}, De = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Oe = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, ke = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Ae = { class: "overflow-x-auto rounded-lg border border-line-default" }, je = { class: "min-w-full divide-y divide-line-default" }, Me = { class: "divide-y divide-line-light" }, Ne = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Pe = { class: "px-4 py-3" }, Fe = { class: "px-4 py-3" }, Ie = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Le = { class: "flex justify-between" }, Re = { class: "flex justify-between" }, ze = { class: "flex justify-between" }, Be = {
	key: 0,
	class: "text-alert-error-text"
}, Ve = {
	key: 1,
	class: "text-alert-warning-text"
}, He = {
	key: 4,
	class: "space-y-4"
}, Ue = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, We = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ge = { class: "font-medium text-heading" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ye = { class: "font-medium text-heading" }, Xe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ze = { class: "font-medium text-heading" }, Qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, $e = { class: "font-medium text-heading" }, et = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, tt = { class: "font-medium text-heading" }, nt = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, rt = { class: "font-medium text-heading" }, it = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, at = { class: "font-semibold text-primary-500" }, ot = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, st = { class: "font-medium text-heading" }, ct = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, lt = { class: "font-medium capitalize text-heading" }, ut = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, dt = { class: "font-medium text-heading" }, ft = { class: "flex flex-wrap items-center justify-between gap-3" }, pt = { key: 1 }, mt = { class: "flex gap-3" }, ht = 5, gt = /* @__PURE__ */ c({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = R(), s = t(() => ne()), c = ie(), ee = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), S = n(!1), C = n(null), T = n(1), E = r({
			original_invoice_id: null,
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			invoice_generation_mode: "child",
			installment_count: 12,
			frequency: "monthly",
			frequency_interval_days: 30,
			first_due_date: Dt()
		}), D = n(null), O = n(null), k = n([]), A = n(null), j = [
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
			},
			{
				id: "days",
				label: "Every N days"
			}
		], M = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], P = t(() => {
			let e = A.value?.allowed_frequencies;
			return e?.length ? j.filter((t) => e.includes(t.id)) : j;
		}), F = t(() => {
			let e = A.value?.allowed_invoice_relationship_modes;
			return e?.length ? M.filter((t) => e.includes(t.id)) : M;
		}), te = t(() => A.value?.allowed_schedule_modes ?? ["automatic", "manual"]), L = t(() => A.value?.maximum_installment_count ?? 36), z = t(() => A.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), B = t(() => A.value?.maximum_interest_percentage ?? 100), V = t(() => {
			let e = A.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(E.original_amount * e.minimum_down_payment_value / 100) : $(e.minimum_down_payment_value, K.value) : 0;
		}), H = t(() => wt(E.installment_count)), U = t(() => $(E.down_payment_amount, K.value)), W = t(() => Math.max(0, E.original_amount - (D.value?.due_amount ?? 0))), G = t(() => W.value > 0), K = t(() => D.value?.currency ?? D.value?.customer?.currency ?? null), J = t(() => Math.max(0, (D.value?.due_amount ?? 0) - U.value)), Y = t(() => E.interest_type === "percentage" ? Math.round(J.value * Number(E.interest_rate || 0) / 100) : E.interest_type === "fixed" && J.value > 0 ? $(E.interest_amount, K.value) : 0), X = t(() => J.value + Y.value), Z = t(() => k.value.reduce((e, t) => e + $(t.amount, K.value), 0)), Q = t(() => X.value - Z.value);
		function re(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${Tt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function ae(e) {
			let t = (await q.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: re(e)
			}));
			return D.value && !t.some((e) => e.id === D.value?.id) && t.unshift({
				...D.value,
				label: re(D.value)
			}), t;
		}
		async function oe(e) {
			if (!e) {
				E.original_invoice_id = null, D.value = null, O.value = null;
				return;
			}
			E.original_invoice_id = e.id, D.value = e, O.value = {
				...e,
				label: re(e)
			}, E.original_amount = e.total, E.reference = "", E.down_payment_amount = se((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) > 0 ? 0 : V.value, K.value), E.first_due_date = I(A.value, e.invoice_date, e.due_date), E.schedule_type === "manual" && At(A.value?.auto_distribute_manual_installments === !0);
		}
		function gt() {
			return E.original_invoice_id !== null;
		}
		function _t() {
			let e = $(E.down_payment_amount, K.value);
			return W.value + e >= V.value && e >= 0 && e <= (D.value?.due_amount ?? 0);
		}
		function vt() {
			return z.value.includes(E.interest_type) ? E.interest_type === "percentage" ? Number(E.interest_rate) >= 0 && Number(E.interest_rate) <= B.value : E.interest_type !== "fixed" || $(E.interest_amount, K.value) >= 0 : !1;
		}
		function yt() {
			return X.value <= 0 ? !0 : E.schedule_type === "automatic" ? H.value > 0 && H.value <= L.value && !!E.first_due_date && (E.frequency !== "days" || Number.isInteger(Number(E.frequency_interval_days)) && Number(E.frequency_interval_days) >= 1 && Number(E.frequency_interval_days) <= 3650) : H.value > 0 && H.value <= L.value && (E.frequency !== "days" || Number.isInteger(Number(E.frequency_interval_days)) && Number(E.frequency_interval_days) >= 1 && Number(E.frequency_interval_days) <= 3650) && k.value.length === H.value && k.value.every((e) => e.due_date && $(e.amount, K.value) > 0) && Z.value === X.value;
		}
		function bt() {
			return gt() && _t() && vt() && yt();
		}
		function xt() {
			T.value < ht && T.value++;
		}
		function St() {
			T.value > 1 && T.value--;
		}
		async function Ct() {
			if (!bt()) {
				C.value = "Please complete all required fields";
				return;
			}
			S.value = !0, C.value = null;
			try {
				let e = E.schedule_type === "manual" && k.value[0]?.due_date || E.first_due_date, t = {
					original_invoice_id: E.original_invoice_id,
					down_payment_amount: $(E.down_payment_amount, K.value),
					interest_type: E.interest_type,
					interest_rate: E.interest_type === "percentage" ? Math.round(Number(E.interest_rate || 0) * 100) : 0,
					interest_amount: E.interest_type === "fixed" ? $(E.interest_amount, K.value) : 0,
					schedule_type: E.schedule_type,
					invoice_generation_mode: E.invoice_generation_mode,
					installment_count: H.value,
					frequency: E.frequency,
					frequency_interval_days: E.frequency === "days" ? Math.max(1, Math.trunc(Number(E.frequency_interval_days) || 0)) : void 0,
					first_due_date: e,
					installments: E.schedule_type === "manual" ? k.value.map((e) => ({
						due_date: e.due_date,
						amount: $(e.amount, K.value)
					})) : void 0
				}, n = await c.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				C.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				S.value = !1;
			}
		}
		function wt(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function Tt(e, t) {
			return le(e, t ?? D.value?.currency ?? D.value?.customer?.currency);
		}
		function Et(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function Dt() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), Et(e);
		}
		function Ot(e) {
			let t = /* @__PURE__ */ new Date(`${E.first_due_date}T00:00:00`);
			return E.frequency === "weekly" && t.setDate(t.getDate() + e * 7), E.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), E.frequency === "monthly" && t.setMonth(t.getMonth() + e), E.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), E.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(E.frequency_interval_days) || 1)), Et(t);
		}
		function kt() {
			let e = H.value;
			if (e === 0) return;
			let t = Math.floor(X.value / e), n = 0;
			k.value.forEach((r, i) => {
				let a = i === e - 1 ? X.value - n : t;
				r.amount = se(a, K.value), n += a;
			});
		}
		function At(e = !1) {
			let t = H.value;
			for (; k.value.length < t;) k.value.push({
				due_date: Ot(k.value.length),
				amount: "0"
			});
			k.value.splice(t), e && kt();
		}
		async function jt(e, t) {
			await oe(t);
		}
		function Mt(e) {
			let t = $(k.value[e]?.amount || 0, K.value), n = Z.value - t;
			return se(Math.max(0, X.value - n), K.value);
		}
		return a(async () => {
			let e = q.getSettings(), t = ee.value === null ? null : q.getEligibleInvoice(ee.value);
			try {
				A.value = await e, N(A.value), E.schedule_type = A.value.default_schedule_mode, E.invoice_generation_mode = A.value.default_invoice_relationship, E.frequency = A.value.default_frequency, E.frequency_interval_days = A.value.default_frequency_interval_days, E.interest_type = A.value.default_interest_type, E.installment_count = Math.min(A.value.default_installment_count, A.value.maximum_installment_count), E.first_due_date = I(A.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await oe(await t);
			} catch (e) {
				C.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => E.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || At(A.value?.auto_distribute_manual_installments === !0);
		}), i(() => E.frequency, (e) => {
			e === "days" && (!E.frequency_interval_days || E.frequency_interval_days < 1) && (E.frequency_interval_days = A.value?.default_frequency_interval_days ?? 30), E.schedule_type === "manual" && At(A.value?.auto_distribute_manual_installments === !0);
		}), i(() => E.frequency_interval_days, () => {
			E.schedule_type === "manual" && E.frequency === "days" && At(A.value?.auto_distribute_manual_installments === !0);
		}), i(() => E.installment_count, () => {
			E.schedule_type === "manual" && At(A.value?.auto_distribute_manual_installments === !0);
		}), i(X, () => {
			E.schedule_type === "manual" && At(A.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), c = _("BaseInput"), A = _("BaseInputGrid"), j = _("BaseFormatMoney"), M = _("BaseRadio"), N = _("BaseSelectInput"), I = _("BaseButton"), R = _("BaseCard"), ne = _("BasePage");
			return l(), y(ne, null, {
				default: v(() => [
					f(i, { title: "Create Payment Plan" }, {
						default: v(() => [f(r, null, {
							default: v(() => [
								f(n, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								f(n, {
									title: "Payment Plans",
									to: "/admin/modules/payment-plan"
								}),
								f(n, {
									title: "Create",
									to: "#",
									active: ""
								})
							]),
							_: 1
						})]),
						_: 1
					}),
					C.value ? (l(), y(a, {
						key: 0,
						errors: [C.value]
					}, null, 8, ["errors"])) : g("", !0),
					f(R, null, {
						header: v(() => [d("div", ue, [d("h2", de, " Step " + m(T.value) + " of " + m(ht), 1), d("div", fe, [(l(), u(x, null, b(ht, (e) => (l(), u(x, { key: e }, [d("span", { class: h(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= T.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, m(e), 3), e < ht ? (l(), u("span", {
							key: 0,
							class: h(["h-1 w-8", e < T.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [d("div", ft, [T.value > 1 ? (l(), y(I, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: St
						}, {
							default: v(() => [...t[48] ||= [p(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), u("span", pt)), d("div", mt, [T.value < ht ? (l(), y(I, {
							key: 0,
							variant: "primary",
							disabled: T.value === 1 && !gt() || T.value === 2 && !_t() || T.value === 3 && !vt() || T.value === 4 && !yt() || S.value,
							onClick: xt
						}, {
							default: v(() => [...t[49] ||= [p(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), y(I, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !bt(),
							onClick: Ct
						}, {
							default: v(() => [...t[50] ||= [p(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [d("div", pe, [
							T.value === 1 ? (l(), u("section", me, [t[20] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), d("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), f(s, {
								label: "Invoice",
								required: ""
							}, {
								default: v(() => [f(o, {
									modelValue: O.value,
									"onUpdate:modelValue": t[0] ||= (e) => O.value = e,
									"value-prop": "id",
									"track-by": "label",
									label: "label",
									object: "",
									"filter-results": !1,
									delay: 300,
									"resolve-on-load": ee.value === null,
									searchable: "",
									options: ae,
									placeholder: "Select an invoice",
									onSelect: jt,
									onDeselect: t[1] ||= (e) => oe(null),
									onClear: t[2] ||= (e) => oe(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							T.value === 2 ? (l(), u("section", he, [
								t[24] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), d("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								f(A, null, {
									default: v(() => [
										f(s, { label: "Original amount" }, {
											default: v(() => [f(c, {
												"model-value": Tt(E.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, { label: "Already paid on source invoice" }, {
											default: v(() => [f(c, {
												"model-value": Tt(W.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, {
											label: "Additional down payment",
											required: !G.value || V.value > W.value
										}, {
											default: v(() => [f(c, {
												modelValue: E.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => E.down_payment_amount = e,
												type: "number",
												min: "0",
												max: w(se)(D.value?.due_amount ?? 0, K.value),
												step: w(ce)(K.value)
											}, null, 8, [
												"modelValue",
												"max",
												"step"
											])]),
											_: 1
										}, 8, ["required"])
									]),
									_: 1
								}),
								d("div", ge, [
									d("div", _e, [t[21] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(j, {
										amount: W.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ve, [t[22] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(j, {
										amount: U.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ye, [t[23] ||= d("span", { class: "text-body" }, "Outstanding to finance", -1), f(j, {
										amount: J.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 3 ? (l(), u("section", be, [
								t[28] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Interest"), d("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								d("div", xe, [
									z.value.includes("none") ? (l(), y(M, {
										key: 0,
										id: "interest-none",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : g("", !0),
									z.value.includes("percentage") ? (l(), y(M, {
										key: 1,
										id: "interest-percentage",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0),
									E.interest_type === "percentage" ? (l(), y(s, {
										key: 2,
										label: "Interest rate (%)"
									}, {
										default: v(() => [f(c, {
											modelValue: E.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => E.interest_rate = e,
											type: "number",
											min: "0",
											max: B.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0),
									z.value.includes("fixed") ? (l(), y(M, {
										key: 3,
										id: "interest-fixed",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0),
									E.interest_type === "fixed" ? (l(), y(s, {
										key: 4,
										label: "Interest amount"
									}, {
										default: v(() => [f(c, {
											modelValue: E.interest_amount,
											"onUpdate:modelValue": t[8] ||= (e) => E.interest_amount = e,
											type: "number",
											min: "0",
											step: w(ce)(K.value)
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})) : g("", !0)
								]),
								d("div", Se, [
									d("div", Ce, [t[25] ||= d("span", { class: "text-body" }, "Principal", -1), f(j, {
										amount: J.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", we, [t[26] ||= d("span", { class: "text-body" }, "Interest", -1), f(j, {
										amount: Y.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", Te, [t[27] ||= d("span", { class: "font-medium text-heading" }, "Plan total", -1), f(j, {
										amount: X.value,
										currency: K.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 4 ? (l(), u("section", Ee, [
								t[35] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), d("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								f(s, { label: "Invoice relationship" }, {
									default: v(() => [f(N, {
										modelValue: E.invoice_generation_mode,
										"onUpdate:modelValue": t[9] ||= (e) => E.invoice_generation_mode = e,
										options: F.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								te.value.includes("automatic") ? (l(), y(M, {
									key: 0,
									id: "schedule-automatic",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[10] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "automatic" ? (l(), u("div", De, [f(A, null, {
									default: v(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [f(c, {
												modelValue: E.installment_count,
												"onUpdate:modelValue": t[11] ||= (e) => E.installment_count = e,
												type: "number",
												min: "1",
												max: L.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										f(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [f(N, {
												modelValue: E.frequency,
												"onUpdate:modelValue": t[12] ||= (e) => E.frequency = e,
												options: P.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										E.frequency === "days" ? (l(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [f(c, {
												modelValue: E.frequency_interval_days,
												"onUpdate:modelValue": t[13] ||= (e) => E.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : g("", !0),
										f(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [f(c, {
												modelValue: E.first_due_date,
												"onUpdate:modelValue": t[14] ||= (e) => E.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", Oe, [
									t[29] ||= p(" Approximate installment: ", -1),
									f(j, {
										amount: H.value > 0 ? Math.round(X.value / H.value) : 0,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[30] ||= d("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								te.value.includes("manual") ? (l(), y(M, {
									key: 2,
									id: "schedule-manual",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[15] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "manual" ? (l(), u("div", ke, [
									f(A, null, {
										default: v(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [f(c, {
													modelValue: E.installment_count,
													"onUpdate:modelValue": t[16] ||= (e) => E.installment_count = e,
													type: "number",
													min: "1",
													max: L.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											f(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [f(N, {
													modelValue: E.frequency,
													"onUpdate:modelValue": t[17] ||= (e) => E.frequency = e,
													options: P.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											E.frequency === "days" ? (l(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [f(c, {
													modelValue: E.frequency_interval_days,
													"onUpdate:modelValue": t[18] ||= (e) => E.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : g("", !0),
											f(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [f(c, {
													modelValue: E.first_due_date,
													"onUpdate:modelValue": t[19] ||= (e) => E.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									d("div", Ae, [d("table", je, [t[31] ||= d("thead", { class: "bg-surface-secondary" }, [d("tr", null, [
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										d("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), d("tbody", Me, [(l(!0), u(x, null, b(k.value, (e, t) => (l(), u("tr", { key: t }, [
										d("td", Ne, m(t + 1), 1),
										d("td", Pe, [f(c, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										d("td", Fe, [f(c, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: w(ce)(K.value),
											max: Mt(t),
											step: w(ce)(K.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", Ie, [
										d("div", Le, [t[32] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(j, {
											amount: Z.value,
											currency: K.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Re, [t[33] ||= d("span", { class: "text-body" }, "Financed total", -1), f(j, {
											amount: X.value,
											currency: K.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", ze, [t[34] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(j, {
											amount: Math.max(0, Q.value),
											currency: K.value,
											class: h(["font-semibold", Q.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										Z.value > X.value ? (l(), u("p", Be, " Manual schedule total cannot exceed the financed total. ")) : Z.value < X.value ? (l(), u("p", Ve, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							T.value === 5 ? (l(), u("section", He, [t[47] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), d("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), d("dl", Ue, [
								d("div", We, [t[36] ||= d("dt", { class: "text-muted" }, "Invoice", -1), d("dd", Ge, m(D.value?.invoice_number), 1)]),
								d("div", Ke, [t[37] ||= d("dt", { class: "text-muted" }, "Customer", -1), d("dd", qe, m(D.value?.customer?.name || "Customer"), 1)]),
								d("div", Je, [t[38] ||= d("dt", { class: "text-muted" }, "Original amount", -1), d("dd", Ye, [f(j, {
									amount: E.original_amount,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Xe, [t[39] ||= d("dt", { class: "text-muted" }, "Already paid on source invoice", -1), d("dd", Ze, [f(j, {
									amount: W.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Qe, [t[40] ||= d("dt", { class: "text-muted" }, "Additional down payment", -1), d("dd", $e, [f(j, {
									amount: U.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", et, [t[41] ||= d("dt", { class: "text-muted" }, "Outstanding to finance", -1), d("dd", tt, [f(j, {
									amount: J.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", nt, [t[42] ||= d("dt", { class: "text-muted" }, "Interest", -1), d("dd", rt, [f(j, {
									amount: Y.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", it, [t[43] ||= d("dt", { class: "font-medium text-body" }, "Financed total", -1), d("dd", at, [f(j, {
									amount: X.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", ot, [t[44] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", st, m(H.value), 1)]),
								d("div", ct, [t[45] ||= d("dt", { class: "text-muted" }, "Schedule", -1), d("dd", lt, m(E.schedule_type) + " (" + m(E.frequency === "days" ? `Every ${E.frequency_interval_days} days` : E.frequency) + ") ", 1)]),
								d("div", ut, [t[46] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", dt, m(E.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), _t = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, vt = { class: "space-y-5 lg:col-span-2" }, yt = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, bt = { class: "flex items-center justify-between gap-3" }, xt = { class: "mt-2 text-xs text-muted" }, St = { class: "mt-4 grid grid-cols-1 gap-3 md:grid-cols-3" }, Ct = { class: "space-y-5" }, wt = { class: "mb-1 flex justify-between text-sm" }, Tt = { class: "font-medium text-heading" }, Et = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Dt = { class: "mt-1 text-xs text-muted" }, Ot = { class: "mb-1 flex justify-between text-sm" }, kt = { class: "font-medium text-heading" }, At = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, jt = { class: "mt-1 text-xs text-muted" }, Mt = { class: "flex flex-wrap items-center justify-between gap-3" }, Nt = [
	"aria-label",
	"checked",
	"onChange"
], Pt = {
	key: 1,
	class: "text-muted"
}, Ft = {
	key: 0,
	class: "font-medium text-body"
}, It = {
	key: 1,
	class: "text-muted"
}, Lt = {
	key: 0,
	class: "space-y-1"
}, Rt = { key: 0 }, zt = { key: 1 }, Bt = { key: 2 }, Vt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Ht = {
	key: 1,
	class: "text-muted"
}, Ut = {
	key: 1,
	class: "text-muted"
}, Wt = {
	key: 1,
	class: "flex justify-end gap-2"
}, Gt = {
	key: 2,
	class: "flex flex-wrap items-center justify-end gap-2"
}, Kt = {
	key: 2,
	class: "text-sm font-medium text-alert-success-text"
}, qt = {
	key: 3,
	class: "text-sm text-muted"
}, Jt = {
	key: 4,
	class: "basis-full text-right text-xs text-muted"
}, Yt = {
	key: 1,
	class: "rounded-lg bg-surface-secondary p-3 text-sm text-body"
}, Xt = { class: "text-muted" }, Zt = { class: "space-y-3" }, Qt = { key: 0 }, $t = { key: 1 }, en = { key: 2 }, tn = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, nn = { class: "space-y-5" }, rn = { class: "divide-y divide-line-light" }, an = { class: "flex justify-between gap-4 py-3 text-sm" }, on = { class: "flex justify-between gap-4 py-3 text-sm" }, sn = { class: "capitalize text-body" }, cn = { class: "flex justify-between gap-4 py-3 text-sm" }, ln = { class: "text-body" }, un = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, dn = { class: "text-body" }, fn = { class: "flex justify-between gap-4 py-3 text-sm" }, pn = { class: "text-right text-body" }, mn = { class: "flex justify-between gap-4 py-3 text-sm" }, hn = { class: "text-muted" }, gn = { class: "text-right" }, _n = {
	key: 0,
	class: "block text-xs text-muted"
}, vn = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, yn = { class: "text-body" }, bn = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, xn = { class: "text-body" }, Sn = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Cn = { class: "text-body" }, wn = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Tn = { class: "text-body" }, En = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Dn = { class: "text-body" }, On = { class: "space-y-3" }, kn = { class: "font-medium text-heading" }, An = { class: "text-xs text-muted" }, jn = { class: "text-body" }, Mn = { class: "text-xs text-muted" }, Nn = { key: 1 }, Pn = { class: "text-xs text-muted" }, Fn = { key: 0 }, In = {
	key: 0,
	class: "text-sm text-muted"
}, Ln = { class: "space-y-4 p-4 md:p-6" }, Rn = { class: "text-sm text-muted" }, zn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Bn = { class: "space-y-4 p-4 md:p-6" }, Vn = { class: "flex items-center text-sm font-medium text-heading" }, Hn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Un = { class: "space-y-4 p-4 md:p-6" }, Wn = {
	key: 1,
	class: "text-sm text-muted"
}, Gn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, Kn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, qn = {
	key: 1,
	class: "flex justify-center py-12"
}, Jn = /* @__PURE__ */ c({
	__name: "PaymentPlanDetail",
	setup(e) {
		let i = ie(), s = t(() => Number(ne().params.id)), c = t(() => i.currentPlan), C = t(() => c.value?.original_invoice?.currency ?? z()), T = t(() => i.progress), E = t(() => i.loading), D = t(() => c.value?.installments || []), O = t(() => c.value?.charges || []), k = t(() => c.value?.payment_history || []), A = t(() => O.value.filter((e) => e.installment_id === null)), j = t(() => c.value?.pending_penalty_drafts ?? {
			count: 0,
			amount: 0
		}), M = t(() => c.value?.actions), N = n([]), P = n(!1), F = n(!1), I = n(!1), te = n(""), L = n([]), B = n(null), H = n([]), U = n(null), W = n(!1), G = r({
			enabled: !1,
			type: "percentage",
			rate: 0,
			amount: 0,
			max_amount: 0,
			scope: "per_installment",
			basis: "installment_total",
			grace_period_days: 0
		}), K = [
			{
				id: "percentage",
				label: "Percentage"
			},
			{
				id: "fixed",
				label: "Fixed amount"
			},
			{
				id: "none",
				label: "None"
			}
		], q = [{
			id: "per_installment",
			label: "Each installment"
		}, {
			id: "remaining_balance",
			label: "Remaining balance"
		}], J = [{
			id: "installment_total",
			label: "Outstanding installment total"
		}, {
			id: "principal_only",
			label: "Outstanding principal"
		}], Y = t(() => T.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), X = t(() => T.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), Z = t(() => D.value.filter((e) => N.value.includes(e.id) && !e.is_generated)), Q = t(() => H.value.reduce((e, t) => e + $(t.amount, C.value), 0)), re = t(() => B.value !== null && H.value.length >= 2 && H.value.every((e) => e.dueDate && $(e.amount, C.value) > 0) && Q.value === B.value.amount), ae = [
			{
				key: "select",
				label: "",
				sortable: !1
			},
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
				key: "charges",
				label: "Charges"
			},
			{
				key: "penalty",
				label: "Penalty"
			},
			{
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right"
			}
		];
		function oe(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function le(e) {
			return e ? new Date(e).toLocaleString() : "-";
		}
		function ue(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function de() {
			return c.value?.frequency ? c.value.frequency === "days" ? `Every ${c.value.frequency_interval_days ?? 30} days` : ue(c.value.frequency) : "-";
		}
		function fe(e) {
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
		function pe(e) {
			return e.outstanding_amount > 0 ? "text-alert-error-text" : "text-alert-success-text";
		}
		function me(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function he(e, t) {
			N.value = t ? [...N.value, e] : N.value.filter((t) => t !== e);
		}
		function ge(e) {
			return M.value?.merge_installments === !0 && !e.is_generated;
		}
		function _e(e) {
			return e.target.checked;
		}
		function ve(e) {
			return e.slice(0, 10);
		}
		function ye(e) {
			return se(e, C.value);
		}
		function be() {
			P.value = !1, F.value = !1, I.value = !1, te.value = "", L.value = [], B.value = null, H.value = [], U.value = null;
		}
		async function xe() {
			await i.fetchPlan(s.value), i.currentPlan?.penalty_settings && Object.assign(G, i.currentPlan.penalty_settings), await i.fetchProgress(s.value), W.value = !0, N.value = [], be();
		}
		async function Se() {
			await i.confirmPlan(s.value), await xe();
		}
		async function Ce() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await i.cancelPlan(s.value), await xe());
		}
		async function we() {
			if (!c.value?.penalty_settings.company_enabled) return;
			let e = window.prompt("Reason for changing plan penalty settings:");
			e?.trim() && await i.updatePenalty(s.value, {
				...G,
				enabled: !c.value.penalty_settings.enabled,
				reason: e
			});
		}
		async function Te(e) {
			if (!c.value?.penalty_settings.company_enabled) return;
			let t = e.penalty_override === null ? !e.penalty_enabled : null, n = window.prompt("Reason for changing installment penalty settings:");
			n?.trim() && await i.updateInstallmentPenalty(s.value, e.id, t, n);
		}
		async function Ee() {
			let e = window.prompt("Reason for changing plan penalty settings:");
			e?.trim() && await i.updatePenalty(s.value, {
				...G,
				reason: e
			});
		}
		async function De(e) {
			let t = window.prompt("Reason for waiving this pending penalty:");
			t?.trim() && await i.waiveCharge(s.value, e.id, t);
		}
		async function Oe() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await i.deletePlan(s.value), R().push("/admin/modules/payment-plan"));
		}
		async function ke(e) {
			await i.generateInstallmentInvoice(s.value, e.id), await i.fetchProgress(s.value), await i.fetchPlan(s.value);
		}
		async function Ae() {
			await i.generateBatchInvoices(s.value), await i.fetchProgress(s.value);
		}
		async function je(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await i.deleteInstallment(s.value, e.id), await i.fetchProgress(s.value));
		}
		function Me() {
			Z.value.length < 2 || (te.value = Z.value.map((e) => ve(e.due_date)).sort().pop() ?? "", U.value = null, P.value = !0);
		}
		async function Ne() {
			if (!(Z.value.length < 2)) try {
				await i.mergeInstallments(s.value, Z.value.map((e) => e.id), te.value || void 0), await i.fetchProgress(s.value), N.value = [], be();
			} catch {
				U.value = i.error || "Failed to merge installments";
			}
		}
		function Pe() {
			Z.value.length < 1 || (L.value = Z.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: ve(e.due_date)
			})), U.value = null, F.value = !0);
		}
		async function Fe() {
			if (!(!L.value.length || L.value.some((e) => !e.dueDate))) try {
				await i.rescheduleInstallments(s.value, L.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await i.fetchProgress(s.value), N.value = [], be();
			} catch {
				U.value = i.error || "Failed to reschedule installments";
			}
		}
		function Ie(e) {
			let t = Math.floor(e.amount / 2);
			B.value = e, H.value = [{
				dueDate: ve(e.due_date),
				amount: ye(t)
			}, {
				dueDate: ve(e.due_date),
				amount: ye(e.amount - t)
			}], U.value = null, I.value = !0;
		}
		function Le() {
			B.value && H.value.push({
				dueDate: ve(B.value.due_date),
				amount: se(0, C.value)
			});
		}
		function Re(e) {
			H.value.length <= 2 || H.value.splice(e, 1);
		}
		async function ze() {
			if (!(!B.value || !re.value)) try {
				await i.splitInstallment(s.value, B.value.id, H.value.map((e) => ({
					due_date: e.dueDate,
					amount: $(e.amount, C.value)
				}))), await i.fetchProgress(s.value), be();
			} catch {
				U.value = i.error || "Failed to split installment";
			}
		}
		async function Be() {
			window.confirm("Recalculate this schedule?") && (await i.recalculateSchedule(s.value), await i.fetchProgress(s.value));
		}
		return a(() => {
			Promise.all([V(), xe()]);
		}), o(() => {
			W.value && xe();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseButton"), o = _("router-link"), s = _("BasePageHeader"), T = _("BaseErrorAlert"), O = _("BaseFormatMoney"), R = _("BaseCard"), ne = _("BaseSelectInput"), z = _("BaseInputGroup"), V = _("BaseInput"), W = _("BaseTable"), ie = _("BaseModal"), $ = _("BaseIcon"), se = _("BaseSpinner"), ve = _("BasePage");
			return l(), y(ve, null, {
				default: v(() => [
					c.value ? (l(), u(x, { key: 0 }, [
						f(s, { title: c.value.reference }, {
							actions: v(() => [
								M.value?.confirm ? (l(), y(a, {
									key: 0,
									variant: "primary",
									loading: E.value,
									onClick: Se
								}, {
									default: v(() => [...t[8] ||= [p(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								M.value?.generate_invoice ? (l(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: E.value,
									onClick: Ae
								}, {
									default: v(() => [...t[9] ||= [p(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								M.value?.merge_installments ? (l(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: Z.value.length < 2 || E.value,
									onClick: Me
								}, {
									default: v(() => [...t[10] ||= [p(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								M.value?.reschedule_installments ? (l(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: Z.value.length < 1 || E.value,
									onClick: Pe
								}, {
									default: v(() => [...t[11] ||= [p(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								M.value?.recalculate_schedule ? (l(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: E.value,
									onClick: Be
								}, {
									default: v(() => [...t[12] ||= [p(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								M.value?.cancel ? (l(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: E.value,
									onClick: Ce
								}, {
									default: v(() => [...t[13] ||= [p(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								M.value?.delete ? (l(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: E.value,
									onClick: Oe
								}, {
									default: v(() => [...t[14] ||= [p(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								M.value?.edit ? (l(), y(o, {
									key: 7,
									to: `/admin/modules/payment-plan/${c.value.id}/edit`,
									class: "ml-3"
								}, {
									default: v(() => [f(a, {
										variant: "white",
										disabled: E.value
									}, {
										default: v(() => [...t[15] ||= [p("Edit", -1)]]),
										_: 1
									}, 8, ["disabled"])]),
									_: 1
								}, 8, ["to"])) : g("", !0)
							]),
							default: v(() => [f(r, null, {
								default: v(() => [
									f(n, {
										title: "Home",
										to: "/admin/dashboard"
									}),
									f(n, {
										title: "Payment Plans",
										to: "/admin/modules/payment-plan"
									}),
									f(n, {
										title: c.value.reference,
										to: "#",
										active: ""
									}, null, 8, ["title"])
								]),
								_: 1
							})]),
							_: 1
						}, 8, ["title"]),
						w(i).error ? (l(), y(T, {
							key: 0,
							class: "mt-5",
							errors: [w(i).error]
						}, null, 8, ["errors"])) : g("", !0),
						d("div", _t, [d("div", vt, [
							f(R, null, {
								header: v(() => [...t[16] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [d("div", yt, [
									d("div", null, [t[17] ||= d("p", { class: "text-sm text-muted" }, "Original amount", -1), f(O, {
										amount: c.value.original_amount,
										currency: C.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[18] ||= d("p", { class: "text-sm text-muted" }, "Already paid on source invoice", -1), f(O, {
										amount: c.value.already_paid_amount,
										currency: C.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[19] ||= d("p", { class: "text-sm text-muted" }, "Additional down payment", -1), f(O, {
										amount: c.value.down_payment_amount,
										currency: C.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[20] ||= d("p", { class: "text-sm text-muted" }, "Interest", -1), f(O, {
										amount: c.value.interest_amount,
										currency: C.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[21] ||= d("p", { class: "text-sm text-muted" }, "Financed total", -1), f(O, {
										amount: c.value.financed_total,
										currency: C.value,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])]),
								_: 1
							}),
							c.value.penalty_settings?.company_enabled ? (l(), y(R, { key: 0 }, {
								header: v(() => [d("div", bt, [t[22] ||= d("h2", { class: "text-base font-semibold text-heading" }, "Overdue penalties", -1), f(a, {
									size: "sm",
									variant: c.value.penalty_settings.enabled ? "danger" : "primary",
									disabled: E.value,
									onClick: we
								}, {
									default: v(() => [p(m(c.value.penalty_settings.enabled ? "Turn off for plan" : "Turn on for plan"), 1)]),
									_: 1
								}, 8, ["variant", "disabled"])])]),
								default: v(() => [
									t[24] ||= d("p", { class: "text-sm text-body" }, " Installments inherit this plan setting unless they have an individual override. Existing overdue unpaid installments are eligible on the next service run. ", -1),
									d("p", xt, m(c.value.penalty_settings.type) + " · " + m(c.value.penalty_settings.grace_period_days) + " day grace period ", 1),
									d("div", St, [
										f(z, { label: "Type" }, {
											default: v(() => [f(ne, {
												modelValue: G.type,
												"onUpdate:modelValue": t[0] ||= (e) => G.type = e,
												options: K,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Rate (basis points)" }, {
											default: v(() => [f(V, {
												modelValue: G.rate,
												"onUpdate:modelValue": t[1] ||= (e) => G.rate = e,
												type: "number"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Fixed amount (minor units)" }, {
											default: v(() => [f(V, {
												modelValue: G.amount,
												"onUpdate:modelValue": t[2] ||= (e) => G.amount = e,
												type: "number"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Maximum amount (minor units)" }, {
											default: v(() => [f(V, {
												modelValue: G.max_amount,
												"onUpdate:modelValue": t[3] ||= (e) => G.max_amount = e,
												type: "number"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Scope" }, {
											default: v(() => [f(ne, {
												modelValue: G.scope,
												"onUpdate:modelValue": t[4] ||= (e) => G.scope = e,
												options: q,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Basis" }, {
											default: v(() => [f(ne, {
												modelValue: G.basis,
												"onUpdate:modelValue": t[5] ||= (e) => G.basis = e,
												options: J,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(z, { label: "Grace period (days)" }, {
											default: v(() => [f(V, {
												modelValue: G.grace_period_days,
												"onUpdate:modelValue": t[6] ||= (e) => G.grace_period_days = e,
												type: "number"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									f(a, {
										class: "mt-4",
										size: "sm",
										variant: "primary-outline",
										disabled: E.value,
										onClick: Ee
									}, {
										default: v(() => [...t[23] ||= [p(" Save penalty terms ", -1)]]),
										_: 1
									}, 8, ["disabled"])
								]),
								_: 1
							})) : g("", !0),
							f(R, null, {
								header: v(() => [...t[25] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [d("div", Ct, [d("div", null, [
									d("div", wt, [t[26] ||= d("span", { class: "text-body" }, "Financial progress", -1), d("span", Tt, m(Y.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", Et, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: ee({ width: `${Math.min(100, Y.value.percentage)}%` })
									}, null, 4)]),
									d("p", Dt, [
										f(O, {
											amount: Y.value.paid,
											currency: C.value
										}, null, 8, ["amount", "currency"]),
										t[27] ||= p(" / ", -1),
										f(O, {
											amount: Y.value.total,
											currency: C.value
										}, null, 8, ["amount", "currency"]),
										t[28] ||= p(" paid ", -1)
									])
								]), d("div", null, [
									d("div", Ot, [t[29] ||= d("span", { class: "text-body" }, "Schedule progress", -1), d("span", kt, m(X.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", At, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: ee({ width: `${Math.min(100, X.value.percentage)}%` })
									}, null, 4)]),
									d("p", jt, m(X.value.paid) + " / " + m(X.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							f(R, { "container-class": "p-0" }, {
								header: v(() => [d("div", Mt, [t[31] ||= d("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), M.value?.generate_invoice ? (l(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: E.value,
									onClick: Ae
								}, {
									default: v(() => [...t[30] ||= [p(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [f(W, {
									data: D.value,
									columns: ae,
									loading: E.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [ge(e.data) ? (l(), u("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: N.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => he(e.data.id, _e(t))
									}, null, 40, Nt)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [p(m(oe(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [f(O, {
										amount: e.data.amount,
										currency: C.value
									}, null, 8, ["amount", "currency"])]),
									"cell-financial_status": v(({ row: e }) => [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", fe(e.data.financial_status)]) }, m(ue(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [f(O, {
										amount: e.data.paid_amount,
										currency: C.value
									}, null, 8, ["amount", "currency"])]),
									"cell-outstanding_amount": v(({ row: e }) => [d("span", { class: h(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [f(O, {
										amount: e.data.outstanding_amount,
										currency: C.value
									}, null, 8, ["amount", "currency"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (l(), y(o, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [p(m(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", Pt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (l(), u("span", Ft, m(e.data.invoice_reference), 1)) : (l(), u("span", It, "-"))]),
									"cell-charges": v(({ row: e }) => [e.data.charges.length ? (l(), u("div", Lt, [(l(!0), u(x, null, b(e.data.charges, (e) => (l(), u("div", {
										key: e.id,
										class: "text-sm"
									}, [
										f(o, {
											to: `/admin/invoices/${e.invoice_id}/view`,
											class: "font-medium text-primary-500 hover:text-primary-600"
										}, {
											default: v(() => [p(m(e.label), 1)]),
											_: 2
										}, 1032, ["to"]),
										d("div", { class: h(["text-xs", pe(e)]) }, [f(O, {
											amount: e.amount,
											currency: C.value
										}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", Rt, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", zt, [
											t[32] ||= p(" · ", -1),
											f(O, {
												amount: e.outstanding_amount,
												currency: C.value
											}, null, 8, ["amount", "currency"]),
											t[33] ||= p(" outstanding ", -1)
										])) : (l(), u("span", Bt, " · Paid"))], 2),
										e.delivery_failure_message ? (l(), u("div", Vt, " Delivery failed: " + m(e.delivery_failure_message), 1)) : g("", !0),
										e.is_pending_draft ? (l(), y(a, {
											key: 1,
											size: "sm",
											variant: "danger",
											class: "mt-1",
											disabled: E.value,
											onClick: (t) => De(e)
										}, {
											default: v(() => [...t[34] ||= [p(" Waive ", -1)]]),
											_: 1
										}, 8, ["disabled", "onClick"])) : g("", !0)
									]))), 128))])) : (l(), u("span", Ht, "-"))]),
									"cell-penalty": v(({ row: e }) => [c.value.penalty_settings?.company_enabled ? (l(), y(a, {
										key: 0,
										size: "sm",
										variant: "white",
										disabled: E.value || e.data.financial_status === "paid",
										onClick: (t) => Te(e.data)
									}, {
										default: v(() => [p(m(e.data.penalty_override === null ? e.data.penalty_enabled ? "On (plan)" : "Off (plan)" : e.data.penalty_enabled ? "On (custom)" : "Off (custom)"), 1)]),
										_: 2
									}, 1032, ["disabled", "onClick"])) : (l(), u("span", Ut, "Company off"))]),
									"cell-actions": v(({ row: e }) => [M.value?.generate_invoice && !e.data.is_generated ? (l(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: E.value,
										onClick: (t) => ke(e.data)
									}, {
										default: v(() => [...t[35] ||= [p(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : M.value?.delete_installment && !e.data.is_generated ? (l(), u("div", Wt, [f(a, {
										size: "sm",
										variant: "white",
										disabled: E.value,
										onClick: (t) => Ie(e.data)
									}, {
										default: v(() => [...t[36] ||= [p(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), f(a, {
										size: "sm",
										variant: "danger",
										disabled: E.value,
										onClick: (t) => je(e.data)
									}, {
										default: v(() => [...t[37] ||= [p(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (l(), u("div", Gt, [
										e.data.actions.view_invoice && e.data.invoice_url ? (l(), y(o, {
											key: 0,
											to: e.data.invoice_url
										}, {
											default: v(() => [f(a, {
												tag: "span",
												size: "sm",
												variant: "white"
											}, {
												default: v(() => [...t[38] ||= [p(" View invoice ", -1)]]),
												_: 1
											})]),
											_: 1
										}, 8, ["to"])) : g("", !0),
										e.data.actions.make_payment && e.data.payment_url ? (l(), y(o, {
											key: 1,
											to: e.data.payment_url
										}, {
											default: v(() => [f(a, {
												tag: "span",
												size: "sm",
												variant: "primary"
											}, {
												default: v(() => [...t[39] ||= [p(" Make Payment ", -1)]]),
												_: 1
											})]),
											_: 1
										}, 8, ["to"])) : g("", !0),
										e.data.financial_status === "paid" ? (l(), u("span", Kt, " Paid ")) : e.data.invoice_status === "DRAFT" ? (l(), u("span", qt, " Draft ")) : e.data.actions.make_payment ? (l(), u("span", Jt, [t[40] ||= p(" Remaining: ", -1), f(O, {
											amount: e.data.outstanding_amount,
											currency: C.value
										}, null, 8, ["amount", "currency"])])) : g("", !0)
									])) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							j.value.count > 0 ? (l(), u("div", Yt, [
								p(m(j.value.count) + " penalt" + m(j.value.count === 1 ? "y is" : "ies are") + " pending release ", 1),
								d("span", Xt, [
									t[41] ||= p("(", -1),
									f(O, {
										amount: j.value.amount,
										currency: C.value
									}, null, 8, ["amount", "currency"]),
									t[42] ||= p(")", -1)
								]),
								t[43] ||= p(". ", -1)
							])) : g("", !0),
							A.value.length ? (l(), y(R, {
								key: 2,
								class: "h-fit"
							}, {
								header: v(() => [...t[44] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: v(() => [d("div", Zt, [(l(!0), u(x, null, b(A.value, (e) => (l(), u("div", {
									key: e.id,
									class: "text-sm"
								}, [
									f(o, {
										to: `/admin/invoices/${e.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [p(m(e.label), 1)]),
										_: 2
									}, 1032, ["to"]),
									d("div", { class: h(["text-xs", pe(e)]) }, [f(O, {
										amount: e.amount,
										currency: C.value
									}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", Qt, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", $t, [
										t[45] ||= p(" · ", -1),
										f(O, {
											amount: e.outstanding_amount,
											currency: C.value
										}, null, 8, ["amount", "currency"]),
										t[46] ||= p(" outstanding ", -1)
									])) : (l(), u("span", en, " · Paid"))], 2),
									e.delivery_failure_message ? (l(), u("div", tn, " Delivery failed: " + m(e.delivery_failure_message), 1)) : g("", !0)
								]))), 128))])]),
								_: 1
							})) : g("", !0)
						]), d("div", nn, [f(R, { class: "h-fit" }, {
							header: v(() => [...t[47] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [d("dl", rn, [
								d("div", an, [t[48] ||= d("dt", { class: "text-muted" }, "Status", -1), d("dd", null, [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", fe(c.value.state)]) }, m(ue(c.value.state)), 3)])]),
								d("div", on, [t[49] ||= d("dt", { class: "text-muted" }, "Schedule type", -1), d("dd", sn, m(c.value.schedule_type), 1)]),
								d("div", cn, [t[50] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", ln, m(c.value.installment_count), 1)]),
								c.value.frequency ? (l(), u("div", un, [t[51] ||= d("dt", { class: "text-muted" }, "Frequency", -1), d("dd", dn, m(de()), 1)])) : g("", !0),
								d("div", fn, [t[52] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", pn, m(c.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								d("div", mn, [d("dt", hn, m(c.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), d("dd", gn, [f(o, {
									to: `/admin/invoices/${c.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [p(m(c.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), c.value.original_invoice.reference_number ? (l(), u("span", _n, m(c.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								c.value.first_due_date ? (l(), u("div", vn, [t[53] ||= d("dt", { class: "text-muted" }, "First due", -1), d("dd", yn, m(oe(c.value.first_due_date)), 1)])) : g("", !0),
								c.value.last_due_date ? (l(), u("div", bn, [t[54] ||= d("dt", { class: "text-muted" }, "Last due", -1), d("dd", xn, m(oe(c.value.last_due_date)), 1)])) : g("", !0),
								c.value.confirmed_at ? (l(), u("div", Sn, [t[55] ||= d("dt", { class: "text-muted" }, "Confirmed", -1), d("dd", Cn, m(oe(c.value.confirmed_at)), 1)])) : g("", !0),
								c.value.cancelled_at ? (l(), u("div", wn, [t[56] ||= d("dt", { class: "text-muted" }, "Cancelled", -1), d("dd", Tn, m(oe(c.value.cancelled_at)), 1)])) : g("", !0),
								c.value.interest_type === "none" ? g("", !0) : (l(), u("div", En, [t[57] ||= d("dt", { class: "text-muted" }, "Interest type", -1), d("dd", Dn, [p(m(c.value.interest_type === "percentage" ? `${c.value.interest_rate / 100}%` : "") + " ", 1), c.value.interest_type === "fixed" ? (l(), y(O, {
									key: 0,
									amount: c.value.interest_amount,
									currency: C.value
								}, null, 8, ["amount", "currency"])) : g("", !0)])]))
							])]),
							_: 1
						}), f(R, { class: "h-fit" }, {
							header: v(() => [...t[58] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [d("div", On, [
								(l(!0), u(x, null, b(c.value.activities, (e) => (l(), u("div", {
									key: `activity-${e.id}`,
									class: "text-sm"
								}, [d("div", kn, m(me(e.action)), 1), d("div", An, m(oe(e.created_at)), 1)]))), 128)),
								(l(!0), u(x, null, b(k.value, (e) => (l(), u("div", {
									key: `payment-${e.allocation_id}`,
									class: "border-t border-line-light pt-3 text-sm"
								}, [
									t[59] ||= d("div", { class: "font-medium text-heading" }, "Payment received", -1),
									d("div", jn, [f(O, {
										amount: e.amount,
										currency: C.value
									}, null, 8, ["amount", "currency"]), p(" allocated to installment " + m(e.installment_number), 1)]),
									d("div", Mn, [e.payment_id ? (l(), y(o, {
										key: 0,
										to: `/admin/payments/${e.payment_id}/view`,
										class: "text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [p(m(e.payment_number || `Payment #${e.payment_id}`), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", Nn, "Payment")), p(" · Payment date: " + m(oe(e.payment_date)), 1)]),
									d("div", Pn, [p(" Recorded by: " + m(e.creator_name || "Unknown user") + " ", 1), e.recorded_at ? (l(), u("span", Fn, "· " + m(le(e.recorded_at)), 1)) : g("", !0)])
								]))), 128)),
								!c.value.activities.length && !k.value.length ? (l(), u("div", In, " No activity yet ")) : g("", !0)
							])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					f(ie, {
						show: P.value,
						closable: "",
						onClose: be
					}, {
						header: v(() => [...t[60] ||= [p("Merge installments", -1)]]),
						footer: v(() => [d("div", zn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: be
						}, {
							default: v(() => [...t[61] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: E.value,
							disabled: Z.value.length < 2
						}, {
							default: v(() => [...t[62] ||= [p("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-merge-form",
							onSubmit: S(Ne, ["prevent"])
						}, [d("div", Ln, [
							U.value ? (l(), y(T, {
								key: 0,
								errors: [U.value]
							}, null, 8, ["errors"])) : g("", !0),
							d("p", Rn, " Combine " + m(Z.value.length) + " selected draft installments into one. ", 1),
							f(z, { label: "Merged due date" }, {
								default: v(() => [f(V, {
									modelValue: te.value,
									"onUpdate:modelValue": t[7] ||= (e) => te.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(ie, {
						show: F.value,
						closable: "",
						size: "lg",
						onClose: be
					}, {
						header: v(() => [...t[63] ||= [p("Reschedule installments", -1)]]),
						footer: v(() => [d("div", Hn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: be
						}, {
							default: v(() => [...t[64] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: E.value,
							disabled: !L.value.length || L.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[65] ||= [p(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: S(Fe, ["prevent"])
						}, [d("div", Bn, [U.value ? (l(), y(T, {
							key: 0,
							errors: [U.value]
						}, null, 8, ["errors"])) : g("", !0), (l(!0), u(x, null, b(L.value, (e) => (l(), u("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [d("div", Vn, " Installment " + m(e.installmentNumber), 1), f(z, { label: "Due date" }, {
							default: v(() => [f(V, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(ie, {
						show: I.value,
						closable: "",
						size: "lg",
						onClose: be
					}, {
						header: v(() => [...t[66] ||= [p("Split installment", -1)]]),
						footer: v(() => [d("div", Kn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: be
						}, {
							default: v(() => [...t[72] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: E.value,
							disabled: !re.value
						}, {
							default: v(() => [...t[73] ||= [p("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-split-form",
							onSubmit: S(ze, ["prevent"])
						}, [d("div", Un, [
							U.value ? (l(), y(T, {
								key: 0,
								errors: [U.value]
							}, null, 8, ["errors"])) : g("", !0),
							B.value ? (l(), u("p", Wn, [
								t[67] ||= p(" Replacement amounts must equal ", -1),
								f(O, {
									amount: B.value.amount,
									currency: C.value
								}, null, 8, ["amount", "currency"]),
								t[68] ||= p(". ", -1)
							])) : g("", !0),
							(l(!0), u(x, null, b(H.value, (e, n) => (l(), u("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								f(z, { label: "Due date" }, {
									default: v(() => [f(V, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								f(z, { label: "Amount" }, {
									default: v(() => [f(V, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: w(ce)(C.value),
										step: w(ce)(C.value)
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"min",
										"step"
									])]),
									_: 2
								}, 1024),
								f(a, {
									type: "button",
									size: "sm",
									variant: "danger",
									disabled: H.value.length <= 2,
									onClick: (e) => Re(n)
								}, {
									left: v((e) => [f($, {
										name: "TrashIcon",
										class: h(e.class)
									}, null, 8, ["class"])]),
									default: v(() => [t[69] ||= p(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							f(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: Le
							}, {
								left: v((e) => [f($, {
									name: "PlusIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[70] ||= p(" Add installment ", -1)]),
								_: 1
							}),
							d("div", Gn, [t[71] ||= d("span", { class: "text-body" }, "Replacement total", -1), f(O, {
								amount: Q.value,
								currency: C.value,
								class: h(["font-semibold", B.value && Q.value !== B.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, [
								"amount",
								"currency",
								"class"
							])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!c.value && E.value ? (l(), u("div", qn, [f(se, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Yn = { class: "text-base font-semibold text-heading" }, Xn = { class: "font-normal text-muted" }, Zn = { class: "space-y-6" }, Qn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, $n = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, er = { class: "flex flex-wrap items-end gap-3" }, tr = { class: "flex flex-wrap items-end gap-3" }, nr = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, rr = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, ir = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, ar = { class: "flex items-center justify-between gap-3" }, or = { class: "flex items-center justify-between gap-3" }, sr = { class: "flex items-center justify-between gap-3" }, cr = { class: "flex items-center justify-between gap-3" }, lr = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, ur = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, dr = { class: "font-medium capitalize text-heading" }, fr = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, pr = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, mr = { class: "overflow-x-auto rounded-lg border border-line-default" }, hr = { class: "min-w-full divide-y divide-line-default" }, gr = { class: "divide-y divide-line-light" }, _r = { class: "px-4 py-3 text-sm text-body" }, vr = { class: "px-4 py-3" }, yr = { class: "px-4 py-3" }, br = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, xr = { class: "flex justify-between" }, Sr = { class: "flex justify-between" }, Cr = { class: "flex justify-between" }, wr = {
	key: 0,
	class: "text-alert-error-text"
}, Tr = {
	key: 1,
	class: "text-alert-warning-text"
}, Er = { class: "flex justify-end gap-3" }, Dr = {
	key: 2,
	class: "flex justify-center py-12"
}, Or = /* @__PURE__ */ c({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => ne()), s = R(), c = ie(), ee = t(() => Number(o.value.params.id)), S = n(null), C = n(!1), T = n(null), E = n(null), D = n(!0), O = n(!0), k = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			invoice_generation_mode: "child",
			installment_count: 12,
			frequency: "monthly",
			frequency_interval_days: 30,
			first_due_date: pe()
		}), A = n([]), j = t(() => de(k.installment_count)), M = t(() => S.value?.already_paid_amount ?? 0), P = t(() => S.value?.original_invoice?.currency ?? z()), F = t(() => $(k.down_payment_amount, P.value)), I = t(() => S.value?.plan_principal_amount ?? 0), te = t(() => k.interest_type === "percentage" ? Math.round(I.value * ue(k.interest_rate) / 100) : k.interest_type === "fixed" && I.value > 0 ? $(k.interest_amount, P.value) : 0), L = t(() => I.value + te.value), B = t(() => A.value.reduce((e, t) => e + $(t.amount, P.value), 0)), H = t(() => L.value - B.value), U = t(() => j.value > 0 ? Math.round(L.value / j.value) : 0), W = t(() => k.frequency !== "days" || Number.isInteger(Number(k.frequency_interval_days)) && Number(k.frequency_interval_days) >= 1 && Number(k.frequency_interval_days) <= 3650), G = [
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
			},
			{
				id: "days",
				label: "Every N days"
			}
		], K = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], J = t(() => {
			let e = E.value?.allowed_frequencies ?? G.map((e) => e.id);
			return G.filter((t) => e.includes(t.id) || t.id === k.frequency);
		}), Y = t(() => {
			let e = E.value?.allowed_invoice_relationship_modes ?? K.map((e) => e.id);
			return K.filter((t) => e.includes(t.id) || t.id === k.invoice_generation_mode);
		}), X = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), Z = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), Q = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, k.interest_type === "percentage" ? ue(k.interest_rate) : 0)), re = t(() => Math.max(E.value?.maximum_installment_count ?? 36, de(k.installment_count)));
		async function ae() {
			C.value = !0, T.value = null;
			try {
				let e = await c.fetchPlan(ee.value);
				S.value = e, e && (k.reference = e.reference, k.original_amount = e.original_amount, k.down_payment_amount = se(e.down_payment_amount, P.value), k.interest_type = e.interest_type, k.interest_rate = String(e.interest_rate / 100), k.interest_amount = se(e.interest_amount, P.value), k.schedule_type = e.schedule_type, k.invoice_generation_mode = e.invoice_generation_mode, k.installment_count = e.installment_count, k.frequency = e.frequency || "monthly", k.frequency_interval_days = e.frequency_interval_days ?? 30, k.first_due_date = e.first_due_date || pe(), A.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: se(e.amount, P.value)
				})), O.value = !0);
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				D.value = !1, C.value = !1;
			}
		}
		function oe(e) {
			return le(e, P.value);
		}
		function ue(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function de(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function fe(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function pe() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), fe(e);
		}
		function me(e) {
			let t = /* @__PURE__ */ new Date(`${k.first_due_date}T00:00:00`);
			return k.frequency === "weekly" && t.setDate(t.getDate() + e * 7), k.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), k.frequency === "monthly" && t.setMonth(t.getMonth() + e), k.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), k.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(k.frequency_interval_days) || 1)), fe(t);
		}
		function he(e) {
			let t = $(A.value[e]?.amount || 0, P.value), n = B.value - t;
			return se(Math.max(0, L.value - n), P.value);
		}
		function ge() {
			let e = j.value;
			if (e === 0) return;
			let t = Math.floor(L.value / e), n = 0;
			A.value.forEach((r, i) => {
				let a = i === e - 1 ? L.value - n : t;
				r.amount = se(a, P.value), n += a;
			});
		}
		function _e(e = !1, t = !1) {
			let n = j.value;
			for (; A.value.length < n;) A.value.push({
				due_date: me(A.value.length),
				amount: "0"
			});
			A.value.splice(n), t && A.value.forEach((e, t) => {
				e.due_date = me(t);
			}), e && ge();
		}
		function ve() {
			D.value || (O.value = !1);
		}
		async function ye() {
			if (S.value) {
				if (!W.value) {
					T.value = "Days frequency requires an interval between 1 and 3650 days.";
					return;
				}
				C.value = !0, T.value = null;
				try {
					let e = k.schedule_type === "manual" && A.value[0]?.due_date || k.first_due_date;
					await c.updatePlan(ee.value, {
						reference: k.reference,
						down_payment_amount: $(k.down_payment_amount, P.value),
						interest_type: k.interest_type,
						interest_rate: k.interest_type === "percentage" ? Math.round(ue(k.interest_rate) * 100) : 0,
						interest_amount: k.interest_type === "fixed" ? $(k.interest_amount, P.value) : 0,
						schedule_type: k.schedule_type,
						invoice_generation_mode: k.invoice_generation_mode,
						installment_count: j.value,
						frequency: k.frequency,
						frequency_interval_days: k.frequency === "days" ? Math.max(1, Math.trunc(Number(k.frequency_interval_days) || 1)) : void 0,
						first_due_date: e,
						installments: k.schedule_type === "manual" ? A.value.map((e) => ({
							due_date: e.due_date,
							amount: $(e.amount, P.value)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${ee.value}`);
				} catch (e) {
					T.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					C.value = !1;
				}
			}
		}
		return a(async () => {
			try {
				E.value = await q.getSettings(), N(E.value);
			} catch {}
			await Promise.all([V(), ae()]);
		}), i(() => [k.schedule_type, k.installment_count], ([e, t]) => {
			D.value || e !== "manual" || (O.value = !0, k.installment_count = de(t), _e(!0, !0));
		}), i(() => k.frequency, (e) => {
			e === "days" && (!k.frequency_interval_days || k.frequency_interval_days < 1 || k.frequency_interval_days > 3650) && (k.frequency_interval_days = E.value?.default_frequency_interval_days ?? 30);
		}), i(() => [
			k.frequency,
			k.frequency_interval_days,
			k.first_due_date
		], () => {
			D.value || k.schedule_type !== "manual" || _e(O.value, !0);
		}), i(() => [
			k.down_payment_amount,
			k.interest_type,
			k.interest_rate,
			k.interest_amount,
			L.value
		], () => {
			D.value || k.schedule_type !== "manual" || !O.value || _e(!0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), c = _("BaseInputGrid"), E = _("BaseRadio"), D = _("BaseSelectInput"), O = _("BaseFormatMoney"), j = _("BaseButton"), N = _("router-link"), R = _("BaseCard"), ne = _("BaseSpinner"), z = _("BasePage");
			return l(), y(z, null, {
				default: v(() => [
					f(i, { title: "Edit Payment Plan" }, {
						default: v(() => [f(r, null, {
							default: v(() => [
								f(n, {
									title: "Home",
									to: "/admin/dashboard"
								}),
								f(n, {
									title: "Payment Plans",
									to: "/admin/modules/payment-plan"
								}),
								f(n, {
									title: "Edit",
									to: "#",
									active: ""
								})
							]),
							_: 1
						})]),
						_: 1
					}),
					T.value ? (l(), y(a, {
						key: 0,
						errors: [T.value]
					}, null, 8, ["errors"])) : g("", !0),
					S.value ? (l(), y(R, { key: 1 }, {
						header: v(() => [d("h2", Yn, [p(m(S.value.reference) + " ", 1), d("span", Xn, "(" + m(S.value.status) + ")", 1)])]),
						footer: v(() => [d("div", Er, [f(N, { to: `/admin/modules/payment-plan/${ee.value}` }, {
							default: v(() => [f(j, { variant: "white" }, {
								default: v(() => [...t[31] ||= [p("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), S.value.actions.edit ? (l(), y(j, {
							key: 0,
							variant: "primary",
							loading: C.value,
							onClick: ye
						}, {
							default: v(() => [...t[32] ||= [p(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [d("div", Zn, [
							S.value.actions.edit ? g("", !0) : (l(), u("div", Qn, " This plan cannot be modified because its state or financial history is locked. ")),
							f(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [f(o, {
									modelValue: k.reference,
									"onUpdate:modelValue": t[0] ||= (e) => k.reference = e,
									disabled: !S.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							S.value.actions.edit ? (l(), y(c, { key: 1 }, {
								default: v(() => [
									f(s, { label: "Original amount" }, {
										default: v(() => [f(o, {
											"model-value": oe(k.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, { label: "Already paid on source invoice" }, {
										default: v(() => [f(o, {
											"model-value": oe(M.value),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, {
										label: "Additional down payment",
										required: ""
									}, {
										default: v(() => [f(o, {
											modelValue: k.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => k.down_payment_amount = e,
											type: "number",
											min: "0",
											max: w(se)((S.value?.outstanding_amount ?? 0) + (S.value?.down_payment_collected_amount ?? 0), P.value),
											step: w(ce)(P.value)
										}, null, 8, [
											"modelValue",
											"max",
											"step"
										])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0),
							S.value.actions.edit ? (l(), u("section", $n, [
								t[18] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								Z.value.includes("none") ? (l(), y(E, {
									key: 0,
									id: "edit-interest-none",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								d("div", er, [Z.value.includes("percentage") ? (l(), y(E, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : g("", !0), k.interest_type === "percentage" ? (l(), y(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: v(() => [f(o, {
										modelValue: k.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => k.interest_rate = e,
										type: "number",
										min: "0",
										max: Q.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								d("div", tr, [Z.value.includes("fixed") ? (l(), y(E, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : g("", !0), k.interest_type === "fixed" ? (l(), y(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: v(() => [f(o, {
										modelValue: k.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => k.interest_amount = e,
										type: "number",
										min: "0",
										step: w(ce)(P.value)
									}, null, 8, ["modelValue", "step"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							S.value.actions.edit ? (l(), u("section", nr, [
								t[30] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								f(s, { label: "Invoice relationship" }, {
									default: v(() => [f(D, {
										modelValue: k.invoice_generation_mode,
										"onUpdate:modelValue": t[7] ||= (e) => k.invoice_generation_mode = e,
										options: Y.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								X.value.includes("automatic") ? (l(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: k.schedule_type,
									"onUpdate:modelValue": t[8] ||= (e) => k.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								k.schedule_type === "automatic" ? (l(), u("div", rr, [f(c, null, {
									default: v(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [f(o, {
												modelValue: k.installment_count,
												"onUpdate:modelValue": t[9] ||= (e) => k.installment_count = e,
												type: "number",
												min: "1",
												max: re.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										f(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [f(D, {
												modelValue: k.frequency,
												"onUpdate:modelValue": t[10] ||= (e) => k.frequency = e,
												options: J.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										k.frequency === "days" ? (l(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [f(o, {
												modelValue: k.frequency_interval_days,
												"onUpdate:modelValue": t[11] ||= (e) => k.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : g("", !0),
										f(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [f(o, {
												modelValue: k.first_due_date,
												"onUpdate:modelValue": t[12] ||= (e) => k.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", ir, [
									d("div", ar, [t[19] ||= d("span", { class: "text-body" }, "Principal", -1), f(O, {
										amount: I.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", or, [t[20] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(O, {
										amount: M.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", sr, [t[21] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(O, {
										amount: F.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", cr, [t[22] ||= d("span", { class: "text-body" }, "Interest", -1), f(O, {
										amount: te.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", lr, [t[23] ||= d("span", { class: "font-medium text-heading" }, "Financed total", -1), f(O, {
										amount: L.value,
										currency: P.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									d("div", ur, [t[24] ||= d("span", { class: "text-body" }, "Frequency", -1), d("span", dr, m(k.frequency === "days" ? `Every ${k.frequency_interval_days} days` : k.frequency), 1)]),
									d("div", fr, [t[25] ||= d("span", { class: "text-body" }, "Approximate installment", -1), f(O, {
										amount: U.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : g("", !0),
								X.value.includes("manual") ? (l(), y(E, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: k.schedule_type,
									"onUpdate:modelValue": t[13] ||= (e) => k.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								k.schedule_type === "manual" ? (l(), u("div", pr, [
									f(c, null, {
										default: v(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [f(o, {
													modelValue: k.installment_count,
													"onUpdate:modelValue": t[14] ||= (e) => k.installment_count = e,
													type: "number",
													min: "1",
													max: re.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											f(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [f(D, {
													modelValue: k.frequency,
													"onUpdate:modelValue": t[15] ||= (e) => k.frequency = e,
													options: J.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											k.frequency === "days" ? (l(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [f(o, {
													modelValue: k.frequency_interval_days,
													"onUpdate:modelValue": t[16] ||= (e) => k.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : g("", !0),
											f(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [f(o, {
													modelValue: k.first_due_date,
													"onUpdate:modelValue": t[17] ||= (e) => k.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									d("div", mr, [d("table", hr, [t[26] ||= d("thead", { class: "bg-surface-secondary" }, [d("tr", null, [
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										d("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), d("tbody", gr, [(l(!0), u(x, null, b(A.value, (e, t) => (l(), u("tr", { key: t }, [
										d("td", _r, m(t + 1), 1),
										d("td", vr, [f(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										d("td", yr, [f(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, ve],
											type: "number",
											min: w(ce)(P.value),
											max: he(t),
											step: w(ce)(P.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", br, [
										d("div", xr, [t[27] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(O, {
											amount: B.value,
											currency: P.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Sr, [t[28] ||= d("span", { class: "text-body" }, "Financed total", -1), f(O, {
											amount: L.value,
											currency: P.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Cr, [t[29] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(O, {
											amount: Math.max(0, H.value),
											currency: P.value,
											class: h(["font-semibold", H.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										B.value > L.value ? (l(), u("p", wr, " Manual schedule total cannot exceed the financed total. ")) : B.value < L.value ? (l(), u("p", Tr, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : C.value ? (l(), u("div", Dr, [f(ne, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), kr = [
	"aria-label",
	"checked",
	"onChange"
], Ar = { class: "min-w-36" }, jr = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, Mr = {
	key: 1,
	class: "text-xs text-muted"
}, Nr = { class: "min-w-36 text-sm" }, Pr = { class: "font-medium text-heading" }, Fr = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, Ir = { class: "mt-1 text-xs text-muted" }, Lr = { class: "text-xs text-muted" }, Rr = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, zr = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Br = /* @__PURE__ */ c({
	__name: "PaymentPlansList",
	setup(e) {
		let r = R(), i = ie(), o = n(""), s = n("ALL"), c = n(!1), b = t(() => i.loading), x = n([]), S = [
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
		], T = t(() => {
			let e = o.value.trim().toLowerCase();
			return i.plans.filter((t) => s.value !== "ALL" && t.status !== s.value && t.state !== s.value ? !1 : e ? t.reference.toLowerCase().includes(e) || t.customer.name.toLowerCase().includes(e) || t.original_invoice.invoice_number.toLowerCase().includes(e) : !0).map((e) => ({
				...e,
				customer_name: e.customer.name,
				invoice_number: e.original_invoice.invoice_number
			}));
		}), E = t(() => ({
			currentPage: i.pagination.current_page,
			totalPages: i.pagination.last_page,
			totalCount: i.pagination.total,
			count: i.plans.length,
			limit: i.pagination.per_page
		})), D = [
			{
				key: "select",
				label: "",
				sortable: !1
			},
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
				label: "Source invoice"
			},
			{
				key: "financial_summary",
				label: "Financing"
			},
			{
				key: "installment_summary",
				label: "Installments"
			},
			{
				key: "status_badge",
				label: "Status",
				sortable: !1
			},
			{
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right ps-0"
			}
		];
		function O(e, t) {
			x.value = t ? [...x.value, e] : x.value.filter((t) => t !== e);
		}
		function k(e) {
			return e.target.checked;
		}
		async function A(e) {
			if (!x.value.length) return;
			let t = window.prompt("Reason for changing penalty settings on selected plans:");
			t?.trim() && (await i.bulkUpdatePenalty(x.value, {
				enabled: e,
				reason: t
			}), x.value = []);
		}
		function j(e) {
			return {
				draft: "Draft",
				active: "Active",
				partially_paid: "Partially paid",
				expired: "Expired",
				completed: "Completed",
				cancelled: "Cancelled"
			}[e] ?? e;
		}
		function M(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				expired: "bg-alert-error-bg text-alert-error-text",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function N(e = 1) {
			await i.fetchPlans({
				status: s.value === "ALL" ? void 0 : s.value,
				search: o.value.trim() || void 0,
				page: e
			});
		}
		async function P(e) {
			await i.confirmPlan(e.id), await N(i.pagination.current_page);
		}
		async function F(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await N(i.pagination.current_page));
		}
		async function I(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await N(i.pagination.current_page));
		}
		function te() {
			o.value = "", s.value = "ALL", N();
		}
		function L() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			N();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseButton"), R = _("BaseIcon"), ne = _("BasePageHeader"), z = _("BaseInput"), B = _("BaseInputGroup"), V = _("BaseSelectInput"), H = _("BaseFilterWrapper"), U = _("BaseErrorAlert"), W = _("BaseEmptyPlaceholder"), G = _("router-link"), K = _("BaseFormatMoney"), q = _("BaseDropdownItem"), J = _("BaseDropdown"), Y = _("BaseTable"), X = _("BaseTablePagination"), Z = _("BasePage");
			return l(), y(Z, null, {
				default: v(() => [
					f(ne, { title: "Payment Plans" }, {
						actions: v(() => [
							x.value.length ? (l(), y(a, {
								key: 0,
								variant: "primary-outline",
								disabled: b.value,
								onClick: t[0] ||= (e) => A(!0)
							}, {
								default: v(() => [p(" Enable penalties (" + m(x.value.length) + ") ", 1)]),
								_: 1
							}, 8, ["disabled"])) : g("", !0),
							x.value.length ? (l(), y(a, {
								key: 1,
								variant: "danger",
								class: "ms-2",
								disabled: b.value,
								onClick: t[1] ||= (e) => A(!1)
							}, {
								default: v(() => [...t[7] ||= [p(" Disable penalties ", -1)]]),
								_: 1
							}, 8, ["disabled"])) : g("", !0),
							f(a, {
								variant: "primary-outline",
								onClick: t[2] ||= (e) => c.value = !c.value
							}, {
								left: v((e) => [f(R, {
									name: c.value ? "XMarkIcon" : "FunnelIcon",
									class: h(e.class)
								}, null, 8, ["name", "class"])]),
								default: v(() => [p(" " + m(c.value ? "Hide filters" : "Filter"), 1)]),
								_: 1
							}),
							f(a, {
								variant: "primary",
								class: "ms-4",
								onClick: L
							}, {
								left: v((e) => [f(R, {
									name: "PlusIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[8] ||= p(" Create Payment Plan ", -1)]),
								_: 1
							})
						]),
						default: v(() => [f(r, null, {
							default: v(() => [f(n, {
								title: "Home",
								to: "/admin/dashboard"
							}), f(n, {
								title: "Payment Plans",
								to: "#",
								active: ""
							})]),
							_: 1
						})]),
						_: 1
					}),
					f(H, {
						show: c.value,
						onClear: te
					}, {
						default: v(() => [f(B, { label: "Search" }, {
							default: v(() => [f(z, {
								modelValue: o.value,
								"onUpdate:modelValue": t[3] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[4] ||= C((e) => N(), ["enter"])
							}, {
								left: v((e) => [f(R, {
									name: "MagnifyingGlassIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), f(B, { label: "Status" }, {
							default: v(() => [f(V, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[5] ||= (e) => s.value = e, t[6] ||= (e) => N()],
								options: S,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					w(i).error ? (l(), y(U, {
						key: 0,
						errors: [w(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!b.value && !T.value.length ? (l(), y(W, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [f(a, {
							variant: "primary-outline",
							onClick: L
						}, {
							left: v((e) => [f(R, {
								name: "PlusIcon",
								class: h(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[9] ||= p(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (l(), y(Y, {
						key: 2,
						data: T.value,
						columns: D,
						loading: b.value,
						"placeholder-count": 5
					}, {
						"cell-select": v(({ row: e }) => [d("input", {
							type: "checkbox",
							"aria-label": `Select ${e.data.reference}`,
							checked: x.value.includes(e.data.id),
							class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
							onChange: (t) => O(e.data.id, k(t))
						}, null, 40, kr)]),
						"cell-reference": v(({ row: e }) => [f(G, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [p(m(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [p(m(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [f(G, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [p(m(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financial_summary": v(({ row: e }) => [d("div", Ar, [
							f(K, {
								amount: e.data.financed_total,
								currency: e.data.original_invoice.currency,
								class: "font-medium text-heading"
							}, null, 8, ["amount", "currency"]),
							t[12] ||= d("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (l(), u("p", jr, [t[10] ||= p(" Source paid: ", -1), f(K, {
								amount: e.data.already_paid_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0),
							e.data.down_payment_amount > 0 ? (l(), u("p", Mr, [t[11] ||= p(" Extra down payment: ", -1), f(K, {
								amount: e.data.down_payment_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0)
						])]),
						"cell-installment_summary": v(({ row: e }) => [d("div", Nr, [
							d("p", Pr, m(e.data.installment_progress.paid) + " / " + m(e.data.installment_progress.total) + " paid ", 1),
							d("div", Fr, [d("div", {
								class: "h-full bg-primary-500 transition-all",
								style: ee({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							d("p", Ir, [t[13] ||= p(" Paid: ", -1), f(K, {
								amount: e.data.financial_progress.paid,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])]),
							d("p", Lr, [t[14] ||= p(" Balance: ", -1), f(K, {
								amount: e.data.financial_progress.outstanding,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])
						])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (l(), u("span", Rr, " Review required ")) : (l(), u("span", {
							key: 1,
							class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", M(e.data.state)])
						}, m(j(e.data.state)), 3))]),
						"cell-actions": v(({ row: e }) => [f(J, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [d("span", zr, [f(R, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								f(q, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [f(R, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[15] ||= p(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (l(), y(q, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [f(R, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[16] ||= p(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (l(), y(q, {
									key: 1,
									onClick: (t) => P(e.data)
								}, {
									default: v(() => [f(R, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[17] ||= p(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (l(), y(q, {
									key: 2,
									onClick: (t) => F(e.data)
								}, {
									default: v(() => [f(R, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[18] ||= p(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (l(), y(q, {
									key: 3,
									onClick: (t) => I(e.data)
								}, {
									default: v(() => [f(R, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[19] ||= p(" Delete Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					E.value.totalPages > 1 ? (l(), y(X, {
						key: 3,
						pagination: E.value,
						onPageChange: N
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Vr = { class: "space-y-6" }, Hr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Ur = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Wr = { class: "space-y-4" }, Gr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Kr = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, qr = { class: "flex justify-end" }, Jr = /* @__PURE__ */ c({
	__name: "PaymentPlanAdministration",
	setup(e) {
		let t = n(!0), i = n(!1), o = n(!1), s = n(null), c = r({ enabled: !0 });
		async function m() {
			t.value = !0, s.value = null;
			try {
				Object.assign(c, await q.getAdministrationSettings());
			} catch {
				s.value = "Unable to load Payment Plan administration settings.";
			} finally {
				t.value = !1;
			}
		}
		async function h() {
			i.value = !0, o.value = !1, s.value = null;
			try {
				Object.assign(c, await q.updateAdministrationSettings({ ...c })), o.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan administration settings.";
			} finally {
				i.value = !1;
			}
		}
		return a(m), (e, n) => {
			let r = _("BaseErrorAlert"), a = _("BaseSwitch"), m = _("BaseCard"), ee = _("BaseButton");
			return l(), u("div", Vr, [
				n[4] ||= d("div", null, [d("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plan Administration"), d("p", { class: "mt-1 text-sm text-muted" }, " Control instance-wide Payment Plan availability. Company settings still control tenant-level access. ")], -1),
				s.value ? (l(), y(r, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				o.value ? (l(), u("div", Hr, " Payment Plan administration settings were updated. ")) : g("", !0),
				t.value ? (l(), u("div", Ur, " Loading settings... ")) : (l(), u("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(h, ["prevent"])
				}, [f(m, null, {
					header: v(() => [...n[1] ||= [d("h3", { class: "font-semibold text-heading" }, "Global availability", -1)]]),
					default: v(() => [d("div", Wr, [d("div", Gr, [n[2] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable Payment Plan module actions"), d("div", { class: "text-sm text-muted" }, " When disabled, companies can still view existing plans, but no Payment Plan write actions, automatic invoice generation, reminders, or penalties run. ")], -1), f(a, {
						modelValue: c.enabled,
						"onUpdate:modelValue": n[0] ||= (e) => c.enabled = e
					}, null, 8, ["modelValue"])]), c.enabled ? g("", !0) : (l(), u("div", Kr, " Payment Plans are globally disabled. Company users cannot override this from company settings. "))])]),
					_: 1
				}), d("div", qr, [f(ee, {
					type: "submit",
					variant: "primary",
					loading: i.value,
					disabled: i.value
				}, {
					default: v(() => [...n[3] ||= [p(" Save administration settings ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])])], 32))
			]);
		};
	}
}), Yr = { class: "space-y-6" }, Xr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Zr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Qr = { class: "space-y-4" }, $r = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, ei = {
	key: 1,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, ti = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ni = ["disabled"], ri = { class: "grid gap-4 md:grid-cols-2" }, ii = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ai = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, oi = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, si = { class: "space-y-5" }, ci = { class: "flex flex-wrap gap-4" }, li = { class: "flex flex-wrap gap-4" }, ui = { class: "flex flex-wrap gap-4" }, di = { class: "flex flex-wrap gap-4" }, fi = { class: "flex flex-wrap gap-4" }, pi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, mi = { class: "rounded-lg border border-line-light p-4" }, hi = { class: "flex items-center justify-between gap-4" }, gi = { class: "space-y-4" }, _i = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, vi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, yi = { class: "rounded-lg border border-line-light p-4 space-y-4" }, bi = { class: "flex items-center justify-between gap-4" }, xi = { class: "text-sm text-muted" }, Si = { class: "flex flex-wrap gap-4" }, Ci = { class: "rounded-lg border border-line-light p-4 space-y-4" }, wi = { class: "flex items-center justify-between gap-4" }, Ti = { class: "flex flex-wrap gap-4" }, Ei = { class: "flex flex-wrap gap-4" }, Di = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Oi = { class: "flex items-center justify-between gap-4" }, ki = { class: "flex flex-wrap gap-4" }, Ai = { class: "flex flex-wrap gap-4" }, ji = { class: "space-y-4" }, Mi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ni = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Pi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Fi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ii = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Li = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ri = { class: "flex justify-end" }, zi = /* @__PURE__ */ c({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), c = n(!1), h = r({
			global_enabled: !0,
			enable_payment_plans: !0,
			default_invoice_relationship: "child",
			allowed_interest_types: [
				"none",
				"percentage",
				"fixed"
			],
			default_interest_type: "none",
			maximum_interest_percentage: 100,
			default_schedule_mode: "automatic",
			auto_distribute_manual_installments: !0,
			allowed_schedule_modes: ["automatic", "manual"],
			allowed_invoice_relationship_modes: ["child", "independent"],
			allowed_frequencies: [
				"weekly",
				"biweekly",
				"monthly",
				"quarterly",
				"days"
			],
			default_frequency: "monthly",
			default_frequency_interval_days: 30,
			default_installment_count: 12,
			default_first_due_date_rule: "invoice_due_date",
			default_first_due_date_days: 0,
			require_down_payment: !1,
			minimum_down_payment_type: "amount",
			minimum_down_payment_value: 0,
			maximum_installment_count: 36,
			payment_plan_reference_format: "PP-{INVOICE_NUMBER}-{SEQ}",
			installment_invoice_reference_format: "{PLAN_REFERENCE}-I{INSTALLMENT_NUMBER}",
			automatically_generate_due_invoices: !0,
			generate_invoices_before_due_days: 0,
			default_generated_invoice_status: "sent",
			generated_invoice_item_name_template: "Payment Plan Installment {INSTALLMENT_NUMBER} of {INSTALLMENT_COUNT}",
			allow_editing_active_plans: !0,
			allow_cancelling_active_plans: !0,
			allowed_parent_invoice_statuses: [
				"SENT",
				"VIEWED",
				"PARTIALLY_PAID"
			],
			show_payment_plan_panel_on_invoice_detail: !0,
			show_create_payment_plan_on_invoice_create: !0,
			overdue_grace_period_days: 0,
			enable_overdue_penalties: !1,
			overdue_penalty_type: "percentage",
			overdue_penalty_percentage: 0,
			overdue_penalty_amount: 0,
			overdue_penalty_max_amount: 0,
			overdue_penalty_scope: "per_installment",
			overdue_penalty_basis: "installment_total",
			penalty_invoice_status: "sent",
			penalty_invoice_auto_email: !1,
			penalty_invoice_notify_customer: !0,
			penalty_invoice_notify_company_users: !1,
			penalty_invoice_attach_pdf: !0,
			notify_before_installment_due: !1,
			notify_before_installment_due_days: 3,
			notify_before_installment_due_recipients: ["customer"],
			notify_before_installment_due_channels: ["email"],
			notify_when_installment_invoice_generated: !1,
			notify_when_installment_invoice_generated_recipients: ["customer"],
			notify_when_installment_invoice_generated_channels: ["email"],
			generated_invoice_template_source: "parent",
			automatically_email_generated_invoices: !1,
			generated_invoice_attachment: "none",
			generated_invoice_notes_template: "",
			show_payment_plans_in_customer_portal: !1,
			show_future_installments_in_customer_portal: !0,
			allow_customer_download_generated_invoices: !0,
			show_interest_down_payment_breakdown: !0
		}), ee = [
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
			},
			{
				id: "days",
				label: "Every N days"
			}
		], C = [
			{
				id: "SENT",
				label: "Sent"
			},
			{
				id: "VIEWED",
				label: "Viewed"
			},
			{
				id: "PARTIALLY_PAID",
				label: "Partially paid"
			}
		], T = t(() => ee.filter((e) => h.allowed_frequencies.includes(e.id))), E = t(() => !h.global_enabled || !h.enable_payment_plans);
		function D(e, t) {
			let n = e.indexOf(t);
			if (n >= 0) {
				e.length > 1 && e.splice(n, 1);
				return;
			}
			e.push(t);
		}
		function O(e) {
			D(h.allowed_frequencies, e), h.allowed_frequencies.includes(h.default_frequency) || (h.default_frequency = h.allowed_frequencies[0]);
		}
		function k(e) {
			D(h.allowed_schedule_modes, e), h.allowed_schedule_modes.includes(h.default_schedule_mode) || (h.default_schedule_mode = h.allowed_schedule_modes[0]);
		}
		function A(e) {
			D(h.allowed_parent_invoice_statuses, e);
		}
		async function j() {
			i.value = !0, s.value = null;
			try {
				let e = await q.getSettings();
				Object.assign(h, e), N(e), V().catch(() => void 0);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function M() {
			o.value = !0, c.value = !1, s.value = null;
			try {
				let e = await q.updateSettings({ ...h });
				Object.assign(h, e), N(e), c.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(j), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), j = _("BaseSelectInput"), N = _("BaseInputGroup"), P = _("BaseInput"), F = _("BaseInputGrid"), I = _("BaseCheckbox"), te = _("BaseTextarea"), L = _("BaseButton");
			return l(), u("div", Yr, [
				t[88] ||= d("div", null, [d("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), d("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (l(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				c.value ? (l(), u("div", Xr, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (l(), u("div", Zr, " Loading settings... ")) : (l(), u("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(M, ["prevent"])
				}, [
					f(a, null, {
						header: v(() => [...t[64] ||= [d("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [d("div", Qr, [h.global_enabled ? h.enable_payment_plans ? g("", !0) : (l(), u("div", ei, " Payment Plans are disabled for this company. Enable them to edit configuration and use module actions. ")) : (l(), u("div", $r, " Payment Plans are disabled globally by a super administrator. Company settings cannot be changed until global access is restored. ")), d("div", ti, [t[65] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable Payment Plans for this company"), d("div", { class: "text-sm text-muted" }, "Controls whether this company can use Payment Plan actions and edit Payment Plan configuration.")], -1), f(r, {
							modelValue: h.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => h.enable_payment_plans = e,
							disabled: !h.global_enabled
						}, null, 8, ["modelValue", "disabled"])])])]),
						_: 1
					}),
					d("fieldset", {
						disabled: E.value,
						class: "space-y-6 disabled:opacity-60"
					}, [
						f(a, null, {
							header: v(() => [...t[66] ||= [d("h3", { class: "font-semibold text-heading" }, "Feature display", -1)]]),
							default: v(() => [d("div", ri, [d("div", ii, [t[67] ||= d("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), f(r, {
								modelValue: h.show_payment_plan_panel_on_invoice_detail,
								"onUpdate:modelValue": t[1] ||= (e) => h.show_payment_plan_panel_on_invoice_detail = e
							}, null, 8, ["modelValue"])]), d("div", ai, [t[68] ||= d("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), f(r, {
								modelValue: h.show_create_payment_plan_on_invoice_create,
								"onUpdate:modelValue": t[2] ||= (e) => h.show_create_payment_plan_on_invoice_create = e
							}, null, 8, ["modelValue"])])])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[69] ||= [d("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
							default: v(() => [f(F, null, {
								default: v(() => [
									f(N, { label: "Invoice relationship" }, {
										default: v(() => [f(j, {
											modelValue: h.default_invoice_relationship,
											"onUpdate:modelValue": t[3] ||= (e) => h.default_invoice_relationship = e,
											options: h.allowed_invoice_relationship_modes.map((e) => ({
												id: e,
												label: e === "child" ? "Child invoice of parent" : "Independent invoice"
											})),
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue", "options"])]),
										_: 1
									}),
									f(N, { label: "Schedule mode" }, {
										default: v(() => [f(j, {
											modelValue: h.default_schedule_mode,
											"onUpdate:modelValue": t[4] ||= (e) => h.default_schedule_mode = e,
											options: h.allowed_schedule_modes.map((e) => ({
												id: e,
												label: e === "automatic" ? "Automatic" : "Manual"
											})),
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue", "options"])]),
										_: 1
									}),
									f(N, { label: "Default frequency" }, {
										default: v(() => [f(j, {
											modelValue: h.default_frequency,
											"onUpdate:modelValue": t[5] ||= (e) => h.default_frequency = e,
											options: T.value,
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue", "options"])]),
										_: 1
									}),
									h.default_frequency === "days" ? (l(), y(N, {
										key: 0,
										label: "Days between installments"
									}, {
										default: v(() => [f(P, {
											modelValue: h.default_frequency_interval_days,
											"onUpdate:modelValue": t[6] ||= (e) => h.default_frequency_interval_days = e,
											type: "number",
											min: "1",
											max: "3650",
											step: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0),
									f(N, { label: "Default installment count" }, {
										default: v(() => [f(P, {
											modelValue: h.default_installment_count,
											"onUpdate:modelValue": t[7] ||= (e) => h.default_installment_count = e,
											type: "number",
											min: "1",
											max: h.maximum_installment_count
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									}),
									f(N, { label: "First due date" }, {
										default: v(() => [f(j, {
											modelValue: h.default_first_due_date_rule,
											"onUpdate:modelValue": t[8] ||= (e) => h.default_first_due_date_rule = e,
											options: [
												{
													id: "today",
													label: "Today"
												},
												{
													id: "invoice_due_date",
													label: "Original invoice due date"
												},
												{
													id: "days_after_confirmation",
													label: "Days after confirmation"
												},
												{
													id: "days_after_invoice_date",
													label: "Days after invoice date"
												}
											],
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									h.default_first_due_date_rule.includes("days_after") ? (l(), y(N, {
										key: 1,
										label: "Number of days"
									}, {
										default: v(() => [f(P, {
											modelValue: h.default_first_due_date_days,
											"onUpdate:modelValue": t[9] ||= (e) => h.default_first_due_date_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0),
									f(N, { label: "Generated invoice status" }, {
										default: v(() => [f(j, {
											modelValue: h.default_generated_invoice_status,
											"onUpdate:modelValue": t[10] ||= (e) => h.default_generated_invoice_status = e,
											options: [{
												id: "draft",
												label: "Draft"
											}, {
												id: "sent",
												label: "Sent"
											}],
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue"])]),
										_: 1
									})
								]),
								_: 1
							}), d("div", oi, [t[70] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), d("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), f(r, {
								modelValue: h.auto_distribute_manual_installments,
								"onUpdate:modelValue": t[11] ||= (e) => h.auto_distribute_manual_installments = e
							}, null, 8, ["modelValue"])])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[71] ||= [d("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
							default: v(() => [d("div", si, [
								f(N, { label: "Allowed schedule modes" }, {
									default: v(() => [d("div", ci, [f(I, {
										"model-value": h.allowed_schedule_modes.includes("automatic"),
										label: "Automatic",
										"onUpdate:modelValue": t[12] ||= (e) => k("automatic")
									}, null, 8, ["model-value"]), f(I, {
										"model-value": h.allowed_schedule_modes.includes("manual"),
										label: "Manual",
										"onUpdate:modelValue": t[13] ||= (e) => k("manual")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								f(N, { label: "Allowed invoice relationships" }, {
									default: v(() => [d("div", li, [f(I, {
										"model-value": h.allowed_invoice_relationship_modes.includes("child"),
										label: "Child invoice of parent",
										"onUpdate:modelValue": t[14] ||= (e) => D(h.allowed_invoice_relationship_modes, "child")
									}, null, 8, ["model-value"]), f(I, {
										"model-value": h.allowed_invoice_relationship_modes.includes("independent"),
										label: "Independent invoice",
										"onUpdate:modelValue": t[15] ||= (e) => D(h.allowed_invoice_relationship_modes, "independent")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								f(N, { label: "Allowed parent invoice statuses" }, {
									default: v(() => [d("div", ui, [(l(), u(x, null, b(C, (e) => f(I, {
										key: e.id,
										"model-value": h.allowed_parent_invoice_statuses.includes(e.id),
										label: e.label,
										"onUpdate:modelValue": (t) => A(e.id)
									}, null, 8, [
										"model-value",
										"label",
										"onUpdate:modelValue"
									])), 64))])]),
									_: 1
								}),
								f(N, { label: "Allowed frequencies" }, {
									default: v(() => [d("div", di, [(l(), u(x, null, b(ee, (e) => f(I, {
										key: e.id,
										"model-value": h.allowed_frequencies.includes(e.id),
										label: e.label,
										"onUpdate:modelValue": (t) => O(e.id)
									}, null, 8, [
										"model-value",
										"label",
										"onUpdate:modelValue"
									])), 64))])]),
									_: 1
								}),
								f(F, null, {
									default: v(() => [
										f(N, { label: "Maximum installments" }, {
											default: v(() => [f(P, {
												modelValue: h.maximum_installment_count,
												"onUpdate:modelValue": t[16] ||= (e) => h.maximum_installment_count = e,
												type: "number",
												min: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Overdue grace period (days)" }, {
											default: v(() => [f(P, {
												modelValue: h.overdue_grace_period_days,
												"onUpdate:modelValue": t[17] ||= (e) => h.overdue_grace_period_days = e,
												type: "number",
												min: "0"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Minimum initial payment type" }, {
											default: v(() => [f(j, {
												modelValue: h.minimum_down_payment_type,
												"onUpdate:modelValue": t[18] ||= (e) => h.minimum_down_payment_type = e,
												options: [{
													id: "amount",
													label: "Amount"
												}, {
													id: "percentage",
													label: "Percentage"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Minimum initial payment" }, {
											default: v(() => [f(P, {
												modelValue: h.minimum_down_payment_value,
												"onUpdate:modelValue": t[19] ||= (e) => h.minimum_down_payment_value = e,
												type: "number",
												min: "0",
												max: h.minimum_down_payment_type === "percentage" ? 100 : void 0,
												step: h.minimum_down_payment_type === "percentage" ? "0.01" : w(ce)(w(z)())
											}, null, 8, [
												"modelValue",
												"max",
												"step"
											])]),
											_: 1
										})
									]),
									_: 1
								}),
								f(N, { label: "Allowed interest types" }, {
									default: v(() => [d("div", fi, [
										f(I, {
											"model-value": h.allowed_interest_types.includes("none"),
											label: "None",
											"onUpdate:modelValue": t[20] ||= (e) => D(h.allowed_interest_types, "none")
										}, null, 8, ["model-value"]),
										f(I, {
											"model-value": h.allowed_interest_types.includes("percentage"),
											label: "Percentage",
											"onUpdate:modelValue": t[21] ||= (e) => D(h.allowed_interest_types, "percentage")
										}, null, 8, ["model-value"]),
										f(I, {
											"model-value": h.allowed_interest_types.includes("fixed"),
											label: "Fixed amount",
											"onUpdate:modelValue": t[22] ||= (e) => D(h.allowed_interest_types, "fixed")
										}, null, 8, ["model-value"])
									])]),
									_: 1
								}),
								f(F, null, {
									default: v(() => [f(N, { label: "Default interest type" }, {
										default: v(() => [f(j, {
											modelValue: h.default_interest_type,
											"onUpdate:modelValue": t[23] ||= (e) => h.default_interest_type = e,
											options: h.allowed_interest_types.map((e) => ({
												id: e,
												label: e === "fixed" ? "Fixed amount" : e.charAt(0).toUpperCase() + e.slice(1)
											})),
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue", "options"])]),
										_: 1
									}), f(N, { label: "Maximum interest percentage" }, {
										default: v(() => [f(P, {
											modelValue: h.maximum_interest_percentage,
											"onUpdate:modelValue": t[24] ||= (e) => h.maximum_interest_percentage = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})]),
									_: 1
								}),
								d("div", pi, [t[72] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Require initial payment"), d("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), f(r, {
									modelValue: h.require_down_payment,
									"onUpdate:modelValue": t[25] ||= (e) => h.require_down_payment = e
								}, null, 8, ["modelValue"])]),
								d("div", mi, [d("div", hi, [t[73] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), d("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), f(r, {
									modelValue: h.enable_overdue_penalties,
									"onUpdate:modelValue": t[26] ||= (e) => h.enable_overdue_penalties = e
								}, null, 8, ["modelValue"])]), h.enable_overdue_penalties ? (l(), y(F, {
									key: 0,
									class: "mt-4"
								}, {
									default: v(() => [
										f(N, { label: "Penalty type" }, {
											default: v(() => [f(j, {
												modelValue: h.overdue_penalty_type,
												"onUpdate:modelValue": t[27] ||= (e) => h.overdue_penalty_type = e,
												options: [{
													id: "percentage",
													label: "Percentage"
												}, {
													id: "fixed",
													label: "Fixed amount"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										h.overdue_penalty_type === "percentage" ? (l(), y(N, {
											key: 0,
											label: "Penalty percentage"
										}, {
											default: v(() => [f(P, {
												modelValue: h.overdue_penalty_percentage,
												"onUpdate:modelValue": t[28] ||= (e) => h.overdue_penalty_percentage = e,
												type: "number",
												min: "0",
												max: "100",
												step: "0.01"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : (l(), y(N, {
											key: 1,
											label: "Penalty amount"
										}, {
											default: v(() => [f(P, {
												modelValue: h.overdue_penalty_amount,
												"onUpdate:modelValue": t[29] ||= (e) => h.overdue_penalty_amount = e,
												type: "number",
												min: "0",
												step: w(ce)(w(z)())
											}, null, 8, ["modelValue", "step"])]),
											_: 1
										})),
										f(N, { label: "Maximum penalty amount per charge (0 = no limit)" }, {
											default: v(() => [f(P, {
												modelValue: h.overdue_penalty_max_amount,
												"onUpdate:modelValue": t[30] ||= (e) => h.overdue_penalty_max_amount = e,
												type: "number",
												min: "0",
												step: w(ce)(w(z)())
											}, null, 8, ["modelValue", "step"])]),
											_: 1
										}),
										f(N, { label: "Apply penalty to" }, {
											default: v(() => [f(j, {
												modelValue: h.overdue_penalty_scope,
												"onUpdate:modelValue": t[31] ||= (e) => h.overdue_penalty_scope = e,
												options: [{
													id: "per_installment",
													label: "Each overdue installment"
												}, {
													id: "remaining_balance",
													label: "Remaining plan balance"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Calculate penalty from" }, {
											default: v(() => [f(j, {
												modelValue: h.overdue_penalty_basis,
												"onUpdate:modelValue": t[32] ||= (e) => h.overdue_penalty_basis = e,
												options: [{
													id: "installment_total",
													label: "Outstanding amount including interest"
												}, {
													id: "principal_only",
													label: "Outstanding principal only"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Penalty invoice status" }, {
											default: v(() => [f(j, {
												modelValue: h.penalty_invoice_status,
												"onUpdate:modelValue": t[33] ||= (e) => h.penalty_invoice_status = e,
												options: [{
													id: "sent",
													label: "Send immediately"
												}, {
													id: "draft",
													label: "Create as draft for review"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								})) : g("", !0)])
							])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[74] ||= [d("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
							default: v(() => [d("div", gi, [
								f(N, { label: "Payment Plan reference format" }, {
									default: v(() => [f(P, {
										modelValue: h.payment_plan_reference_format,
										"onUpdate:modelValue": t[34] ||= (e) => h.payment_plan_reference_format = e
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(N, { label: "Installment invoice reference format" }, {
									default: v(() => [f(P, {
										modelValue: h.installment_invoice_reference_format,
										"onUpdate:modelValue": t[35] ||= (e) => h.installment_invoice_reference_format = e
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(N, { label: "Generated invoice item name" }, {
									default: v(() => [f(te, {
										modelValue: h.generated_invoice_item_name_template,
										"onUpdate:modelValue": t[36] ||= (e) => h.generated_invoice_item_name_template = e,
										rows: "2"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(F, null, {
									default: v(() => [
										f(N, { label: "Template source" }, {
											default: v(() => [f(j, {
												modelValue: h.generated_invoice_template_source,
												"onUpdate:modelValue": t[37] ||= (e) => h.generated_invoice_template_source = e,
												options: [{
													id: "parent",
													label: "Parent invoice"
												}, {
													id: "company_default",
													label: "Company default"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Attachment" }, {
											default: v(() => [f(j, {
												modelValue: h.generated_invoice_attachment,
												"onUpdate:modelValue": t[38] ||= (e) => h.generated_invoice_attachment = e,
												options: [{
													id: "none",
													label: "No attachment"
												}, {
													id: "pdf",
													label: "Attach PDF"
												}],
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Generate before due date (days)" }, {
											default: v(() => [f(P, {
												modelValue: h.generate_invoices_before_due_days,
												"onUpdate:modelValue": t[39] ||= (e) => h.generate_invoices_before_due_days = e,
												type: "number",
												min: "0"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}),
								d("div", _i, [t[75] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), d("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), f(r, {
									modelValue: h.automatically_generate_due_invoices,
									"onUpdate:modelValue": t[40] ||= (e) => h.automatically_generate_due_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", vi, [t[76] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Email generated invoices"), d("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), f(r, {
									modelValue: h.automatically_email_generated_invoices,
									"onUpdate:modelValue": t[41] ||= (e) => h.automatically_email_generated_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", yi, [d("div", bi, [d("div", null, [t[77] ||= d("div", { class: "font-medium text-heading" }, "Notify for penalty invoices", -1), d("div", xi, m(h.penalty_invoice_status === "draft" ? "Delivery starts when the draft is released." : "Notify when a penalty invoice is issued."), 1)]), f(r, {
									modelValue: h.penalty_invoice_auto_email,
									"onUpdate:modelValue": t[42] ||= (e) => h.penalty_invoice_auto_email = e
								}, null, 8, ["modelValue"])]), h.penalty_invoice_auto_email ? (l(), y(F, { key: 0 }, {
									default: v(() => [f(N, { label: "Recipients" }, {
										default: v(() => [d("div", Si, [f(I, {
											modelValue: h.penalty_invoice_notify_customer,
											"onUpdate:modelValue": t[43] ||= (e) => h.penalty_invoice_notify_customer = e,
											label: "Customer"
										}, null, 8, ["modelValue"]), f(I, {
											modelValue: h.penalty_invoice_notify_company_users,
											"onUpdate:modelValue": t[44] ||= (e) => h.penalty_invoice_notify_company_users = e,
											label: "Company users"
										}, null, 8, ["modelValue"])])]),
										_: 1
									}), f(N, { label: "Attachment" }, {
										default: v(() => [f(I, {
											modelValue: h.penalty_invoice_attach_pdf,
											"onUpdate:modelValue": t[45] ||= (e) => h.penalty_invoice_attach_pdf = e,
											label: "Attach PDF to customer email"
										}, null, 8, ["modelValue"])]),
										_: 1
									})]),
									_: 1
								})) : g("", !0)]),
								f(N, { label: "Generated invoice notes" }, {
									default: v(() => [f(te, {
										modelValue: h.generated_invoice_notes_template,
										"onUpdate:modelValue": t[46] ||= (e) => h.generated_invoice_notes_template = e,
										rows: "3"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d("div", Ci, [d("div", wi, [t[78] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Before installment due date"), d("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), f(r, {
									modelValue: h.notify_before_installment_due,
									"onUpdate:modelValue": t[47] ||= (e) => h.notify_before_installment_due = e
								}, null, 8, ["modelValue"])]), h.notify_before_installment_due ? (l(), y(F, { key: 0 }, {
									default: v(() => [
										f(N, { label: "Days before due date" }, {
											default: v(() => [f(P, {
												modelValue: h.notify_before_installment_due_days,
												"onUpdate:modelValue": t[48] ||= (e) => h.notify_before_installment_due_days = e,
												type: "number",
												min: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(N, { label: "Recipients" }, {
											default: v(() => [d("div", Ti, [f(I, {
												"model-value": h.notify_before_installment_due_recipients.includes("customer"),
												label: "Customer",
												"onUpdate:modelValue": t[49] ||= (e) => D(h.notify_before_installment_due_recipients, "customer")
											}, null, 8, ["model-value"]), f(I, {
												"model-value": h.notify_before_installment_due_recipients.includes("company_users"),
												label: "Company users",
												"onUpdate:modelValue": t[50] ||= (e) => D(h.notify_before_installment_due_recipients, "company_users")
											}, null, 8, ["model-value"])])]),
											_: 1
										}),
										f(N, { label: "Channels" }, {
											default: v(() => [d("div", Ei, [f(I, {
												"model-value": h.notify_before_installment_due_channels.includes("email"),
												label: "Email",
												"onUpdate:modelValue": t[51] ||= (e) => D(h.notify_before_installment_due_channels, "email")
											}, null, 8, ["model-value"]), f(I, {
												"model-value": h.notify_before_installment_due_channels.includes("in_app"),
												label: "In-app",
												"onUpdate:modelValue": t[52] ||= (e) => D(h.notify_before_installment_due_channels, "in_app")
											}, null, 8, ["model-value"])])]),
											_: 1
										})
									]),
									_: 1
								})) : g("", !0)]),
								d("div", Di, [d("div", Oi, [t[79] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), d("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), f(r, {
									modelValue: h.notify_when_installment_invoice_generated,
									"onUpdate:modelValue": t[53] ||= (e) => h.notify_when_installment_invoice_generated = e
								}, null, 8, ["modelValue"])]), h.notify_when_installment_invoice_generated ? (l(), y(F, { key: 0 }, {
									default: v(() => [f(N, { label: "Recipients" }, {
										default: v(() => [d("div", ki, [f(I, {
											"model-value": h.notify_when_installment_invoice_generated_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[54] ||= (e) => D(h.notify_when_installment_invoice_generated_recipients, "customer")
										}, null, 8, ["model-value"]), f(I, {
											"model-value": h.notify_when_installment_invoice_generated_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[55] ||= (e) => D(h.notify_when_installment_invoice_generated_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}), f(N, { label: "Channels" }, {
										default: v(() => [d("div", Ai, [f(I, {
											"model-value": h.notify_when_installment_invoice_generated_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[56] ||= (e) => D(h.notify_when_installment_invoice_generated_channels, "email")
										}, null, 8, ["model-value"]), f(I, {
											"model-value": h.notify_when_installment_invoice_generated_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[57] ||= (e) => D(h.notify_when_installment_invoice_generated_channels, "in_app")
										}, null, 8, ["model-value"])])]),
										_: 1
									})]),
									_: 1
								})) : g("", !0)])
							])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[80] ||= [d("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
							default: v(() => [d("div", ji, [
								d("div", Mi, [t[81] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show Payment Plans"), d("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), f(r, {
									modelValue: h.show_payment_plans_in_customer_portal,
									"onUpdate:modelValue": t[58] ||= (e) => h.show_payment_plans_in_customer_portal = e
								}, null, 8, ["modelValue"])]),
								d("div", Ni, [t[82] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show future installments"), d("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), f(r, {
									modelValue: h.show_future_installments_in_customer_portal,
									"onUpdate:modelValue": t[59] ||= (e) => h.show_future_installments_in_customer_portal = e
								}, null, 8, ["modelValue"])]),
								d("div", Pi, [t[83] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), d("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), f(r, {
									modelValue: h.allow_customer_download_generated_invoices,
									"onUpdate:modelValue": t[60] ||= (e) => h.allow_customer_download_generated_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", Fi, [t[84] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), d("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), f(r, {
									modelValue: h.show_interest_down_payment_breakdown,
									"onUpdate:modelValue": t[61] ||= (e) => h.show_interest_down_payment_breakdown = e
								}, null, 8, ["modelValue"])]),
								d("div", Ii, [t[85] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow editing active plans"), d("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), f(r, {
									modelValue: h.allow_editing_active_plans,
									"onUpdate:modelValue": t[62] ||= (e) => h.allow_editing_active_plans = e
								}, null, 8, ["modelValue"])]),
								d("div", Li, [t[86] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), d("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), f(r, {
									modelValue: h.allow_cancelling_active_plans,
									"onUpdate:modelValue": t[63] ||= (e) => h.allow_cancelling_active_plans = e
								}, null, 8, ["modelValue"])])
							])]),
							_: 1
						})
					], 8, ni),
					d("div", Ri, [f(L, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[87] ||= [p("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function Bi(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(zi),
		meta: { isOwner: !0 }
	}), e.registerAdminSettingsPage?.({
		id: "payment-plan-administration",
		path: "payment-plan",
		title: "Payment Plan",
		icon: "DocumentTextIcon",
		priority: 85,
		component: T(Jr),
		meta: { isSuperAdmin: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(Br),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(gt),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(Jn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(Or),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/host.ts
function Vi(e) {
	return e ? {
		id: e.id,
		invoice_number: e.number ?? "",
		total: e.total ?? 0,
		due_amount: e.due_amount ?? 0,
		paid_status: e.paid_status ?? "",
		type: e.type ?? "",
		related_invoice_id: e.related_invoice_id
	} : null;
}
function Hi(e) {
	if (!e) return null;
	try {
		let t = new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: e
		}), n = t.formatToParts(12345.6), r = (e) => n.find((t) => t.type === e)?.value;
		return {
			precision: t.resolvedOptions().maximumFractionDigits ?? 2,
			symbol: r("currency") ?? e,
			thousand_separator: r("group") ?? ",",
			decimal_separator: r("decimal") ?? "."
		};
	} catch {
		return null;
	}
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var Ui = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Wi = { class: "flex flex-wrap items-start justify-between gap-3" }, Gi = { class: "text-base font-semibold text-heading" }, Ki = { class: "mt-1 text-sm text-subtle" }, qi = {
	key: 1,
	class: "text-right text-sm"
}, Ji = { class: "font-semibold text-heading" }, Yi = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, Xi = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Zi = { class: "font-semibold text-heading" }, Qi = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, $i = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, ea = { class: "flex flex-wrap items-center justify-between gap-3" }, ta = { class: "flex flex-wrap items-center gap-5" }, na = { class: "mt-4 max-w-md" }, ra = { class: "mt-4" }, ia = {
	key: 0,
	class: "grid gap-3 md:grid-cols-4"
}, aa = {
	key: 1,
	class: "space-y-3"
}, oa = { class: "grid gap-3 md:grid-cols-4" }, sa = { class: "overflow-x-auto rounded-lg border border-line-default" }, ca = { class: "min-w-full divide-y divide-line-light text-sm" }, la = { class: "divide-y divide-line-light" }, ua = { class: "w-12 px-3 py-2 text-body" }, da = { class: "min-w-44 px-3 py-2" }, fa = { class: "min-w-44 px-3 py-2" }, pa = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, ma = { class: "ms-2 font-semibold text-heading" }, ha = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, ga = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, _a = { class: "grid gap-2 text-sm sm:grid-cols-3" }, va = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ya = { class: "font-semibold text-heading" }, ba = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, xa = { class: "font-semibold text-heading" }, Sa = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Ca = { class: "text-subtle" }, wa = { class: "font-semibold text-heading" }, Ta = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlan",
	props: {
		context: {},
		showToggle: { type: Boolean }
	},
	setup(e) {
		let n = e, r = j, o = [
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
			},
			{
				id: "days",
				label: "Every N days"
			}
		], c = t(() => {
			let e = P()?.allowed_frequencies;
			return e?.length ? o.filter((t) => e.includes(t.id)) : o;
		}), p = t(() => {
			let e = P()?.allowed_invoice_relationship_modes, t = [{
				id: "child",
				label: "Child invoice of parent"
			}, {
				id: "independent",
				label: "Independent invoice"
			}];
			return e?.length ? t.filter((t) => e.includes(t.id)) : t;
		}), ee = t(() => P()?.maximum_interest_percentage ?? 100), S = t(() => P()?.maximum_installment_count ?? 36), C = t(() => Hi(n.context.currencyCode())), T = t(() => {
			let e = P();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(A.value * e.minimum_down_payment_value / 100) : $(e.minimum_down_payment_value, C.value) : 0;
		}), E = [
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
		], D = t(() => {
			let e = P()?.allowed_interest_types;
			return e?.length ? E.filter((t) => e.includes(t.id)) : E;
		}), O = t(() => P()?.allowed_schedule_modes ?? ["automatic", "manual"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && F() && P()?.show_create_payment_plan_on_invoice_create === !0), A = t(() => Math.max(0, Math.round(n.context.total() ?? 0))), te = t(() => Math.min(A.value, $(r.downPaymentAmount, C.value))), L = t(() => se(T.value, C.value)), R = t(() => Math.max(0, A.value - te.value)), ne = t(() => r.interestType === "percentage" ? Math.round(R.value * U(r.interestRate) / 100) : r.interestType === "fixed" && R.value > 0 ? $(r.interestAmount, C.value) : 0), z = t(() => R.value + ne.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + $(t.amount, C.value), 0)), H = t(() => z.value - V.value);
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function W(e) {
			return le(e, C.value);
		}
		function G() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function K(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function J(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), r.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(r.frequencyIntervalDays) || 1)), K(t));
		}
		function Y() {
			let e = G(), t = Math.floor(z.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? z.value - n : t;
				r.amount = se(Math.max(0, a), C.value), n += a;
			});
		}
		function X(e = !1, t = !0) {
			let n = G();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: J(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = J(t);
			}), t && Y();
		}
		function Z(e) {
			let t = $(r.manualInstallments[e]?.amount ?? 0, C.value), n = V.value - t;
			return se(Math.max(0, z.value - n), C.value);
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && X(!1, P()?.auto_distribute_manual_installments === !0);
		}), i(() => [
			r.frequency,
			r.frequencyIntervalDays,
			r.firstDueDate
		], () => {
			r.scheduleType === "manual" && X(!0, !1);
		}), i(z, () => {
			r.scheduleType === "manual" && X(!1, P()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				N(await q.getSettings());
			} catch {}
			M(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (P()?.require_down_payment || T.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = I(P(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), s(M), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), T = _("BaseRadio");
			return k.value && (e.showToggle || w(r).enabled) ? (l(), u("section", Ui, [d("div", Wi, [d("div", null, [d("h2", Gi, m(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), d("p", Ki, m(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (l(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (l(), u("div", qi, [n[18] ||= d("div", { class: "text-subtle" }, "Invoice total", -1), d("div", Ji, m(W(A.value)), 1)]))]), w(r).enabled ? (l(), u("div", Yi, [
				e.showToggle ? (l(), u("div", Xi, [n[19] ||= d("span", { class: "text-subtle" }, "Invoice total", -1), d("span", Zi, m(W(A.value)), 1)])) : g("", !0),
				d("div", Qi, [
					f(o, { label: "Additional down payment" }, {
						default: v(() => [f(a, {
							modelValue: w(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => w(r).downPaymentAmount = e,
							type: "number",
							min: L.value,
							max: w(se)(A.value, C.value),
							step: w(ce)(C.value)
						}, null, 8, [
							"modelValue",
							"min",
							"max",
							"step"
						])]),
						_: 1
					}),
					f(o, { label: "Interest" }, {
						default: v(() => [f(s, {
							modelValue: w(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => w(r).interestType = e,
							options: D.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}),
					w(r).interestType === "percentage" ? (l(), y(o, {
						key: 0,
						label: "Interest rate (%)"
					}, {
						default: v(() => [f(a, {
							modelValue: w(r).interestRate,
							"onUpdate:modelValue": n[3] ||= (e) => w(r).interestRate = e,
							type: "number",
							min: "0",
							max: ee.value,
							step: w(ce)(C.value),
							"inline-addon": "%"
						}, null, 8, [
							"modelValue",
							"max",
							"step"
						])]),
						_: 1
					})) : g("", !0),
					w(r).interestType === "fixed" ? (l(), y(o, {
						key: 1,
						label: "Interest amount"
					}, {
						default: v(() => [f(a, {
							modelValue: w(r).interestAmount,
							"onUpdate:modelValue": n[4] ||= (e) => w(r).interestAmount = e,
							type: "number",
							min: "0",
							step: "0.01"
						}, null, 8, ["modelValue"])]),
						_: 1
					})) : g("", !0)
				]),
				d("div", $i, [
					d("div", ea, [n[20] ||= d("div", null, [d("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), d("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), d("div", ta, [O.value.includes("automatic") ? (l(), y(T, {
						key: 0,
						id: "invoice-create-schedule-automatic",
						modelValue: w(r).scheduleType,
						"onUpdate:modelValue": n[5] ||= (e) => w(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "automatic",
						label: "Automatic"
					}, null, 8, ["modelValue"])) : g("", !0), O.value.includes("manual") ? (l(), y(T, {
						key: 1,
						id: "invoice-create-schedule-manual",
						modelValue: w(r).scheduleType,
						"onUpdate:modelValue": n[6] ||= (e) => w(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "manual",
						label: "Manual"
					}, null, 8, ["modelValue"])) : g("", !0)])]),
					d("div", na, [f(o, { label: "Invoice relationship" }, {
						default: v(() => [f(s, {
							modelValue: w(r).invoiceGenerationMode,
							"onUpdate:modelValue": n[7] ||= (e) => w(r).invoiceGenerationMode = e,
							options: p.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					})]),
					d("div", ra, [w(r).scheduleType === "automatic" ? (l(), u("div", ia, [
						f(o, { label: "Installments" }, {
							default: v(() => [f(a, {
								modelValue: w(r).installmentCount,
								"onUpdate:modelValue": n[8] ||= (e) => w(r).installmentCount = e,
								type: "number",
								min: "1",
								max: S.value,
								step: "1"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						f(o, { label: "Frequency" }, {
							default: v(() => [f(s, {
								modelValue: w(r).frequency,
								"onUpdate:modelValue": n[9] ||= (e) => w(r).frequency = e,
								options: c.value,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue", "options"])]),
							_: 1
						}),
						w(r).frequency === "days" ? (l(), y(o, {
							key: 0,
							label: "Days between installments",
							required: ""
						}, {
							default: v(() => [f(a, {
								modelValue: w(r).frequencyIntervalDays,
								"onUpdate:modelValue": n[10] ||= (e) => w(r).frequencyIntervalDays = e,
								type: "number",
								min: "1",
								max: "3650",
								step: "1"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						f(o, { label: "First due date" }, {
							default: v(() => [f(a, {
								modelValue: w(r).firstDueDate,
								"onUpdate:modelValue": [n[11] ||= (e) => w(r).firstDueDate = e, n[12] ||= (e) => w(r).firstDueDateTouched = !0],
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					])) : g("", !0), w(r).scheduleType === "manual" ? (l(), u("div", aa, [
						d("div", oa, [
							f(o, { label: "Installments" }, {
								default: v(() => [f(a, {
									modelValue: w(r).installmentCount,
									"onUpdate:modelValue": n[13] ||= (e) => w(r).installmentCount = e,
									type: "number",
									min: "1",
									max: S.value,
									step: "1"
								}, null, 8, ["modelValue", "max"])]),
								_: 1
							}),
							f(o, { label: "Frequency" }, {
								default: v(() => [f(s, {
									modelValue: w(r).frequency,
									"onUpdate:modelValue": n[14] ||= (e) => w(r).frequency = e,
									options: c.value,
									"value-prop": "id",
									"label-key": "label"
								}, null, 8, ["modelValue", "options"])]),
								_: 1
							}),
							w(r).frequency === "days" ? (l(), y(o, {
								key: 0,
								label: "Days between installments",
								required: ""
							}, {
								default: v(() => [f(a, {
									modelValue: w(r).frequencyIntervalDays,
									"onUpdate:modelValue": n[15] ||= (e) => w(r).frequencyIntervalDays = e,
									type: "number",
									min: "1",
									max: "3650",
									step: "1"
								}, null, 8, ["modelValue"])]),
								_: 1
							})) : g("", !0),
							f(o, { label: "First due date" }, {
								default: v(() => [f(a, {
									modelValue: w(r).firstDueDate,
									"onUpdate:modelValue": [n[16] ||= (e) => w(r).firstDueDate = e, n[17] ||= (e) => w(r).firstDueDateTouched = !0],
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						]),
						d("div", sa, [d("table", ca, [n[21] ||= d("thead", { class: "bg-surface-secondary text-left text-muted" }, [d("tr", null, [
							d("th", { class: "px-3 py-2 font-medium" }, "#"),
							d("th", { class: "px-3 py-2 font-medium" }, "Date"),
							d("th", { class: "px-3 py-2 font-medium" }, "Amount")
						])], -1), d("tbody", la, [(l(!0), u(x, null, b(w(r).manualInstallments, (e, t) => (l(), u("tr", { key: t }, [
							d("td", ua, m(t + 1), 1),
							d("td", da, [f(a, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							d("td", fa, [f(a, {
								modelValue: e.amount,
								"onUpdate:modelValue": (t) => e.amount = t,
								type: "number",
								min: w(ce)(C.value),
								max: Z(t),
								step: w(ce)(C.value)
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"min",
								"max",
								"step"
							])])
						]))), 128))])])]),
						d("div", pa, [d("div", null, [n[22] ||= d("span", { class: "text-subtle" }, "Allocated:", -1), d("span", ma, m(W(V.value)), 1)]), d("div", null, [n[23] ||= d("span", { class: "text-subtle" }, "Remaining:", -1), d("span", { class: h(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, m(W(Math.abs(H.value))), 3)])]),
						H.value > 0 ? (l(), u("p", ha, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (l(), u("p", ga, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
					])) : g("", !0)])
				]),
				d("div", _a, [
					d("div", va, [n[24] ||= d("div", { class: "text-subtle" }, "Financed amount", -1), d("div", ya, m(W(R.value)), 1)]),
					d("div", ba, [n[25] ||= d("div", { class: "text-subtle" }, "Interest amount", -1), d("div", xa, m(W(ne.value)), 1)]),
					d("div", Sa, [d("div", Ca, m(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), d("div", wa, m(W(w(r).scheduleType === "automatic" ? B.value : V.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), Ea = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, Da = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && F() && P()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (j.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (l(), u("label", Ea, [f(n, {
				modelValue: w(j).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(j).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= d("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), Oa = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => Vi(r.context.record())), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			return s.value && o.value.length === 0 && e !== null && r.context.can("payment-plan:create") && F() && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function u(e) {
			s.value = !1;
			try {
				o.value = (await q.byInvoice(e)).data;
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
			return c.value ? (l(), y(i, {
				key: 0,
				to: `/admin/modules/payment-plan/create?invoice=${a.value?.id}`,
				class: "inline-flex rounded-lg"
			}, {
				default: v(() => [f(r, {
					tag: "span",
					variant: "primary-outline"
				}, {
					left: v((e) => [f(n, {
						name: "CalendarDaysIcon",
						class: h(e.class)
					}, null, 8, ["class"])]),
					default: v(() => [t[0] ||= p(" Create Payment Plan ", -1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["to"])) : g("", !0);
		};
	}
}), ka = { class: "flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3" }, Aa = {
	key: 0,
	class: "min-w-0 flex-1 divide-y divide-line-light"
}, ja = { class: "shrink-0 font-medium text-primary-600 hover:text-primary-700" }, Ma = { class: "min-w-0 truncate text-muted" }, Na = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => Vi(r.context.record())), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create") || !F() || P()?.show_payment_plan_panel_on_invoice_detail !== !0) return !1;
			let t = o.value.some((t) => t.original_invoice.id === e.id);
			return e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null && !t;
		});
		async function h(e) {
			try {
				o.value = (await q.byInvoice(e)).data, s.value = !0;
			} catch {
				o.value = [];
			}
		}
		function ee(e) {
			return e.original_invoice.id === a.value?.id ? "Parent invoice" : e.invoice_generation_mode === "child" ? "Child invoice" : "Independent installment";
		}
		return i(() => a.value?.id, (e) => {
			e ? h(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseIcon"), r = _("router-link"), i = _("BaseCard");
			return w(P)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (c.value || o.value.length) ? (l(), y(i, {
				key: 0,
				"container-class": "p-0"
			}, {
				default: v(() => [d("div", ka, [t[1] ||= d("span", { class: "shrink-0 text-sm font-medium text-heading" }, " Payment Plans ", -1), o.value.length ? (l(), u("div", Aa, [(l(!0), u(x, null, b(o.value, (e) => (l(), y(r, {
					key: e.id,
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "flex min-w-0 items-center gap-2 py-1 text-sm first:pt-0 last:pb-0"
				}, {
					default: v(() => [
						d("span", ja, m(e.reference), 1),
						d("span", Ma, m(e.status) + " · " + m(e.installment_progress.paid) + " / " + m(e.installment_progress.total) + " installments | " + m(ee(e)) + ". ", 1),
						f(n, {
							name: "ChevronRightIcon",
							class: "ms-auto h-4 w-4 shrink-0 text-subtle"
						})
					]),
					_: 2
				}, 1032, ["to"]))), 128))])) : c.value ? (l(), y(r, {
					key: 1,
					to: `/admin/modules/payment-plan/create?invoice=${a.value.id}`,
					class: "text-sm font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [...t[0] ||= [p(" Create Payment Plan ", -1)]]),
					_: 1
				}, 8, ["to"])) : g("", !0)])]),
				_: 1
			})) : g("", !0);
		};
	}
}), Pa = /* @__PURE__ */ c({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n([]), o = t(() => Vi(r.context.record())), s = t(() => i.value[0] ?? null), c = t(() => {
			let e = o.value;
			return s.value === null && e !== null && r.context.can("payment-plan:create") && F() && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function d() {
			let e = o.value;
			if (!(!e || !r.context.can("payment-plan:view"))) try {
				i.value = (await q.byInvoice(e.id)).data;
			} catch {
				i.value = [];
			}
		}
		return a(() => {
			d();
		}), (e, t) => {
			let n = _("BaseIcon"), r = _("BaseDropdownItem");
			return l(), u(x, null, [s.value?.actions.view ? (l(), y(r, {
				key: 0,
				to: `/admin/modules/payment-plan/${s.value.id}`
			}, {
				default: v(() => [f(n, {
					name: "EyeIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[0] ||= p(" View Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : g("", !0), s.value?.actions.edit ? (l(), y(r, {
				key: 1,
				to: `/admin/modules/payment-plan/${s.value.id}/edit`
			}, {
				default: v(() => [f(n, {
					name: "PencilIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[1] ||= p(" Edit Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : c.value ? (l(), y(r, {
				key: 2,
				to: `/admin/modules/payment-plan/create?invoice=${o.value?.id}`
			}, {
				default: v(() => [f(n, {
					name: "CalendarDaysIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[2] ||= p(" Create Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : g("", !0)], 64);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/integrations/invoices.ts
function Fa(e) {
	e.registerCreateAction?.({
		id: "payment-plan.create",
		label: "New Payment Plan",
		icon: "DocumentTextIcon",
		to: "/admin/modules/payment-plan/create",
		ability: "payment-plan:create",
		visible: F
	}), e.registerEntityAction("invoice", "list", {
		id: "payment-plan.invoice-action",
		priority: 80,
		component: Pa
	}), e.registerEntityAction("invoice", "detail", {
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: Oa
	}), e.registerEntityAction("invoice", "form", {
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: Da
	}), e.registerEntityFormSection("invoice", {
		id: "payment-plan.invoice-create",
		priority: 80,
		component: Ta,
		props: { showToggle: !1 }
	}), e.registerEntitySaveHook("invoice", {
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!j.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || !F() || P()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			let r = Hi(n.currencyCode()), i = n.total() ?? 0;
			try {
				let e = await q.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(i, $(j.downPaymentAmount, r)),
					interest_type: j.interestType,
					interest_rate: j.interestType === "percentage" ? Math.round(Ia(j.interestRate) * 100) : 0,
					interest_amount: j.interestType === "fixed" ? $(j.interestAmount, r) : 0,
					schedule_type: j.scheduleType,
					invoice_generation_mode: j.invoiceGenerationMode,
					installment_count: Math.max(1, Math.trunc(Number(j.installmentCount) || 1)),
					frequency: j.frequency,
					frequency_interval_days: j.frequency === "days" ? Math.max(1, Math.trunc(Number(j.frequencyIntervalDays) || 1)) : void 0,
					first_due_date: j.scheduleType === "manual" ? j.manualInstallments[0]?.dueDate ?? j.firstDueDate : j.firstDueDateTouched ? j.firstDueDate : void 0,
					installments: j.scheduleType === "manual" ? j.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: $(e.amount, r)
					})) : void 0
				});
				await R().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", La(n)), await R().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerEntityPanel("invoice", {
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: Na,
		props: { showCreateAction: !1 },
		visible: () => P()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function Ia(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function La(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	te(n.client, t), q.setClient(n.client), n.on?.("company:changing", () => {
		B();
	}), Bi(n), Fa(n), q.getSettings().then(N).catch(() => void 0);
});
//#endregion
