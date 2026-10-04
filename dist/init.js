//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onActivated, s = e.onBeforeUnmount, c = e.defineComponent, l = e.openBlock, u = e.createElementBlock, d = e.createElementVNode, f = e.createVNode, p = e.createTextVNode, m = e.toDisplayString, h = e.normalizeClass, g = e.normalizeStyle, _ = e.createCommentVNode, v = e.resolveComponent;
e.resolveDynamicComponent;
var y = e.withCtx, b = e.createBlock;
e.createSlots;
var x = e.renderList, S = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps;
var C = e.withModifiers, w = e.withKeys;
e.withDirectives, e.vShow;
var T = e.unref;
e.isRef;
var E = e.markRaw, D = null, O = null, k = n(null), A = null, j = n(null), M = r({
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
function N(e, t) {
	let n = I(j.value, e, t);
	Object.assign(M, {
		enabled: !1,
		downPaymentAmount: "0",
		interestType: j.value?.default_interest_type ?? "none",
		interestRate: "0",
		interestAmount: "0",
		scheduleType: j.value?.default_schedule_mode ?? "automatic",
		invoiceGenerationMode: j.value?.default_invoice_relationship ?? "child",
		installmentCount: j.value?.default_installment_count ?? 12,
		frequency: j.value?.default_frequency ?? "monthly",
		frequencyIntervalDays: j.value?.default_frequency_interval_days ?? 30,
		firstDueDate: n,
		firstDueDateTouched: !1,
		manualInstallments: []
	});
}
function P(e) {
	j.value = e;
}
function F() {
	return j.value;
}
function I(e, t, n) {
	let r = e?.default_first_due_date_rule ?? "invoice_due_date", i = Math.max(0, e?.default_first_due_date_days ?? 0);
	if (r === "invoice_due_date" && n) return n.slice(0, 10);
	let a = r === "days_after_invoice_date" && t ? /* @__PURE__ */ new Date(`${t.slice(0, 10)}T00:00:00`) : /* @__PURE__ */ new Date();
	return (r === "days_after_confirmation" || r === "days_after_invoice_date") && a.setDate(a.getDate() + i), U(a);
}
function L(e, t) {
	D = e, O = t, k.value = null, A = null;
}
function R() {
	if (!D) throw Error("Payment Plan runtime has not been initialized.");
	return D;
}
function z() {
	if (!O) throw Error("Payment Plan router has not been initialized.");
	return O;
}
function ee() {
	return z().currentRoute.value;
}
function B() {
	return k.value;
}
function V() {
	k.value = null, A = null;
}
async function te() {
	if (k.value) return k.value;
	if (A) return A;
	let e = R().get("/api/v1/bootstrap").then((t) => (A === e && (k.value = t.data.current_company_currency ?? null), t.data.current_company_currency ?? null)).catch((t) => {
		throw A === e && (A = null), t;
	});
	return A = e, e;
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
var W = "/api/v1/payment-plans", G = /* @__PURE__ */ new Map(), ne = null, K = {
	client: null,
	setClient(e) {
		this.client = e, G.clear(), ne = null;
	},
	async list(e = {}) {
		let t = this.client ?? R(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${W}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? R()).get(`${W}/${e}`)).data.data;
	},
	async byInvoice(e) {
		let t = G.get(e);
		if (t) return t;
		let n = (this.client ?? R()).get(`${W}/by-invoice/${e}`).then((e) => e.data).catch((t) => {
			throw G.delete(e), t;
		});
		return G.set(e, n), n;
	},
	async searchEligibleInvoices(e = "", t = 20) {
		return (await (this.client ?? R()).get(`${W}/eligible-invoices`, { params: {
			search: e,
			limit: t
		} })).data;
	},
	async getEligibleInvoice(e) {
		return (await (this.client ?? R()).get(`${W}/eligible-invoices/${e}`)).data.data;
	},
	async create(e) {
		let t = await (this.client ?? R()).post(W, e);
		return G.delete(e.original_invoice_id), t.data.data;
	},
	async update(e, t) {
		return (await (this.client ?? R()).put(`${W}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? R()).post(`${W}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? R()).post(`${W}/${e}/cancel`)).data;
	},
	async delete(e) {
		return (await (this.client ?? R()).delete(`${W}/${e}`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? R()).get(`${W}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? R()).get(`${W}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async deleteInstallment(e, t) {
		return (await (this.client ?? R()).delete(`${W}/${e}/installments/${t}`)).data.data;
	},
	async mergeInstallments(e, t, n) {
		return (await (this.client ?? R()).post(`${W}/${e}/installments/merge`, {
			installment_ids: t,
			due_date: n || void 0
		})).data.data;
	},
	async splitInstallment(e, t, n) {
		return (await (this.client ?? R()).post(`${W}/${e}/installments/${t}/split`, { installments: n })).data.data;
	},
	async rescheduleInstallments(e, t) {
		return (await (this.client ?? R()).put(`${W}/${e}/installments/reschedule`, { installments: t })).data.data;
	},
	async recalculateSchedule(e) {
		return (await (this.client ?? R()).post(`${W}/${e}/installments/recalculate`)).data.data;
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? R()).post(`${W}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? R()).post(`${W}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return ne || (ne = (this.client ?? R()).get(`${W}/settings`).then((e) => e.data.data).catch((e) => {
			throw ne = null, e;
		}), ne);
	},
	async updateSettings(e) {
		let t = await (this.client ?? R()).put(`${W}/settings`, e);
		return ne = Promise.resolve(t.data.data), t.data.data;
	}
}, q = n([]), J = n(null), re = n(null), Y = n(!1), X = n(null), ie = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ae() {
	let e = t(() => q.value);
	async function n(e = {}) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.list(e);
			q.value = t.data, t.meta && (ie.value = t.meta);
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			Y.value = !1;
		}
	}
	async function i(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.get(e);
			return J.value = t, t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function a(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.create(e);
			return q.value.unshift(t), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function o(e, t) {
		Y.value = !0, X.value = null;
		try {
			let n = await K.update(e, t), r = q.value.findIndex((t) => t.id === e);
			return r !== -1 && (q.value[r] = n), J.value?.id === e && (J.value = n), n;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function s(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.confirm(e), n = q.value.findIndex((t) => t.id === e);
			return n !== -1 && (q.value[n] = t), J.value?.id === e && (J.value = t), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function c(e) {
		Y.value = !0, X.value = null;
		try {
			await K.cancel(e);
			let t = q.value.findIndex((t) => t.id === e);
			t !== -1 && (q.value[t].status = "cancelled"), J.value?.id === e && (J.value.status = "cancelled");
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function l(e) {
		Y.value = !0, X.value = null;
		try {
			await K.delete(e), q.value = q.value.filter((t) => t.id !== e), J.value?.id === e && (J.value = null);
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function u(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.getProgress(e);
			return re.value = t, t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			Y.value = !1;
		}
	}
	async function d(e, t) {
		Y.value = !0, X.value = null;
		try {
			let n = await K.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			Y.value = !1;
		}
	}
	async function f(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			Y.value = !1;
		}
	}
	function p(e) {
		let t = q.value.findIndex((t) => t.id === e.id);
		t !== -1 && (q.value[t] = e), J.value = e;
	}
	async function m(e, t) {
		Y.value = !0, X.value = null;
		try {
			p(await K.deleteInstallment(e, t));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			Y.value = !1;
		}
	}
	async function h(e, t, n) {
		Y.value = !0, X.value = null;
		try {
			p(await K.mergeInstallments(e, t, n));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			Y.value = !1;
		}
	}
	async function g(e, t, n) {
		Y.value = !0, X.value = null;
		try {
			p(await K.splitInstallment(e, t, n));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			Y.value = !1;
		}
	}
	async function _(e, t) {
		Y.value = !0, X.value = null;
		try {
			p(await K.rescheduleInstallments(e, t));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			Y.value = !1;
		}
	}
	async function v(e) {
		Y.value = !0, X.value = null;
		try {
			p(await K.recalculateSchedule(e));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			Y.value = !1;
		}
	}
	function y() {
		J.value = null, re.value = null;
	}
	function b() {
		X.value = null;
	}
	return r({
		plans: q,
		currentPlan: J,
		progress: re,
		loading: Y,
		error: X,
		pagination: ie,
		filteredPlans: e,
		fetchPlans: n,
		fetchPlan: i,
		createPlan: a,
		updatePlan: o,
		confirmPlan: s,
		cancelPlan: c,
		deletePlan: l,
		fetchProgress: u,
		generateInstallmentInvoice: d,
		generateBatchInvoices: f,
		deleteInstallment: m,
		mergeInstallments: h,
		splitInstallment: g,
		rescheduleInstallments: _,
		recalculateSchedule: v,
		clearCurrentPlan: y,
		clearError: b
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/utils/money.ts
function oe(e) {
	return Math.max(0, Math.trunc(e?.precision ?? 2));
}
function se(e) {
	return 10 ** oe(e);
}
function Z(e, t) {
	let n = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(n) ? Math.round(n * se(t)) : 0;
}
function Q(e, t) {
	return (e / se(t)).toFixed(oe(t));
}
function $(e) {
	let t = oe(e);
	return t === 0 ? "1" : `0.${"0".repeat(t - 1)}1`;
}
function ce(e, t) {
	let n = oe(t), r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = Q(e, t).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var le = { class: "flex flex-wrap items-center justify-between gap-4" }, ue = { class: "text-lg font-medium text-heading" }, de = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, fe = { class: "space-y-6" }, pe = {
	key: 0,
	class: "space-y-4"
}, me = {
	key: 1,
	class: "space-y-4"
}, he = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, ge = { class: "flex items-center justify-between gap-3" }, _e = { class: "flex items-center justify-between gap-3" }, ve = { class: "flex items-center justify-between gap-3" }, ye = {
	key: 2,
	class: "space-y-4"
}, be = { class: "space-y-3" }, xe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Se = { class: "flex justify-between" }, Ce = { class: "flex justify-between" }, we = { class: "flex justify-between border-t border-line-default pt-2" }, Te = {
	key: 3,
	class: "space-y-4"
}, Ee = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, De = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, Oe = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ke = { class: "overflow-x-auto rounded-lg border border-line-default" }, Ae = { class: "min-w-full divide-y divide-line-default" }, je = { class: "divide-y divide-line-light" }, Me = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Ne = { class: "px-4 py-3" }, Pe = { class: "px-4 py-3" }, Fe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Ie = { class: "flex justify-between" }, Le = { class: "flex justify-between" }, Re = { class: "flex justify-between" }, ze = {
	key: 0,
	class: "text-alert-error-text"
}, Be = {
	key: 1,
	class: "text-alert-warning-text"
}, Ve = {
	key: 4,
	class: "space-y-4"
}, He = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Ue = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, We = { class: "font-medium text-heading" }, Ge = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ke = { class: "font-medium text-heading" }, qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Je = { class: "font-medium text-heading" }, Ye = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Xe = { class: "font-medium text-heading" }, Ze = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Qe = { class: "font-medium text-heading" }, $e = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, et = { class: "font-medium text-heading" }, tt = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, nt = { class: "font-medium text-heading" }, rt = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, it = { class: "font-semibold text-primary-500" }, at = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ot = { class: "font-medium text-heading" }, st = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ct = { class: "font-medium capitalize text-heading" }, lt = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ut = { class: "font-medium text-heading" }, dt = { class: "flex flex-wrap items-center justify-between gap-3" }, ft = { key: 1 }, pt = { class: "flex gap-3" }, mt = 5, ht = /* @__PURE__ */ c({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = z(), s = t(() => ee()), c = ae(), g = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), C = n(!1), w = n(null), E = n(1), D = r({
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
		}), O = n(null), k = n(null), A = n([]), j = n(null), M = [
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
		], N = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], F = t(() => {
			let e = j.value?.allowed_frequencies;
			return e?.length ? M.filter((t) => e.includes(t.id)) : M;
		}), L = t(() => {
			let e = j.value?.allowed_invoice_relationship_modes;
			return e?.length ? N.filter((t) => e.includes(t.id)) : N;
		}), R = t(() => j.value?.allowed_schedule_modes ?? ["automatic", "manual"]), B = t(() => j.value?.maximum_installment_count ?? 36), V = t(() => j.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), te = t(() => j.value?.maximum_interest_percentage ?? 100), H = t(() => {
			let e = j.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(D.original_amount * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, q.value) : 0;
		}), U = t(() => wt(D.installment_count)), W = t(() => Z(D.down_payment_amount, q.value)), G = t(() => Math.max(0, D.original_amount - (O.value?.due_amount ?? 0))), ne = t(() => G.value > 0), q = t(() => O.value?.currency ?? O.value?.customer?.currency ?? null), J = t(() => O.value?.due_amount ?? 0), re = t(() => D.interest_type === "percentage" ? Math.round(J.value * Number(D.interest_rate || 0) / 100) : D.interest_type === "fixed" ? Z(D.interest_amount, q.value) : 0), Y = t(() => J.value + re.value), X = t(() => A.value.reduce((e, t) => e + Z(t.amount, q.value), 0)), ie = t(() => Y.value - X.value);
		function oe(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${Tt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function se(e) {
			let t = (await K.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: oe(e)
			}));
			return O.value && !t.some((e) => e.id === O.value?.id) && t.unshift({
				...O.value,
				label: oe(O.value)
			}), t;
		}
		async function ht(e) {
			if (!e) {
				D.original_invoice_id = null, O.value = null, k.value = null;
				return;
			}
			D.original_invoice_id = e.id, O.value = e, k.value = {
				...e,
				label: oe(e)
			}, D.original_amount = e.total, D.reference = "", D.down_payment_amount = Q((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) > 0 ? 0 : H.value, q.value), D.first_due_date = I(j.value, e.invoice_date, e.due_date), D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}
		function gt() {
			return D.original_invoice_id !== null;
		}
		function _t() {
			let e = Z(D.down_payment_amount, q.value);
			return G.value + e >= H.value && e >= 0 && e <= J.value;
		}
		function vt() {
			return V.value.includes(D.interest_type) ? D.interest_type === "percentage" ? Number(D.interest_rate) >= 0 && Number(D.interest_rate) <= te.value : D.interest_type !== "fixed" || Z(D.interest_amount, q.value) >= 0 : !1;
		}
		function yt() {
			return Y.value <= 0 ? !0 : D.schedule_type === "automatic" ? U.value > 0 && U.value <= B.value && !!D.first_due_date && (D.frequency !== "days" || Number.isInteger(Number(D.frequency_interval_days)) && Number(D.frequency_interval_days) >= 1 && Number(D.frequency_interval_days) <= 3650) && (W.value === 0 || W.value === Y.value && U.value === 1 || W.value < Y.value && U.value > 1) : U.value > 0 && U.value <= B.value && (D.frequency !== "days" || Number.isInteger(Number(D.frequency_interval_days)) && Number(D.frequency_interval_days) >= 1 && Number(D.frequency_interval_days) <= 3650) && A.value.length === U.value && A.value.every((e) => e.due_date && Z(e.amount, q.value) > 0) && X.value === Y.value && (W.value === 0 || Z(A.value[0]?.amount || 0, q.value) === W.value);
		}
		function bt() {
			return gt() && _t() && vt() && yt();
		}
		function xt() {
			E.value < mt && E.value++;
		}
		function St() {
			E.value > 1 && E.value--;
		}
		async function Ct() {
			if (!bt()) {
				w.value = "Please complete all required fields";
				return;
			}
			C.value = !0, w.value = null;
			try {
				let e = D.schedule_type === "manual" && A.value[0]?.due_date || D.first_due_date, t = {
					original_invoice_id: D.original_invoice_id,
					down_payment_amount: Z(D.down_payment_amount, q.value),
					interest_type: D.interest_type,
					interest_rate: D.interest_type === "percentage" ? Math.round(Number(D.interest_rate || 0) * 100) : 0,
					interest_amount: D.interest_type === "fixed" ? Z(D.interest_amount, q.value) : 0,
					schedule_type: D.schedule_type,
					invoice_generation_mode: D.invoice_generation_mode,
					installment_count: U.value,
					frequency: D.frequency,
					frequency_interval_days: D.frequency === "days" ? Math.max(1, Math.trunc(Number(D.frequency_interval_days) || 0)) : void 0,
					first_due_date: e,
					installments: D.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: Z(e.amount, q.value)
					})) : void 0
				}, n = await c.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				C.value = !1;
			}
		}
		function wt(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function Tt(e, t) {
			return ce(e, t ?? O.value?.currency ?? O.value?.customer?.currency);
		}
		function Et(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function Dt() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), Et(e);
		}
		function Ot(e) {
			let t = /* @__PURE__ */ new Date(`${D.first_due_date}T00:00:00`);
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), D.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(D.frequency_interval_days) || 1)), Et(t);
		}
		function kt() {
			let e = U.value;
			if (e === 0) return;
			let t = W.value, n = t > 0 ? e - 1 : e, r = Y.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			A.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? Y.value - a : i;
				n.amount = Q(o, q.value), r === 0 && t > 0 || (a += o);
			});
		}
		function At(e = !1) {
			let t = U.value;
			for (; A.value.length < t;) A.value.push({
				due_date: Ot(A.value.length),
				amount: "0"
			});
			A.value.splice(t), e && kt();
		}
		async function jt(e, t) {
			await ht(t);
		}
		function Mt(e) {
			let t = Z(A.value[e]?.amount || 0, q.value), n = X.value - t;
			return Q(Math.max(0, Y.value - n), q.value);
		}
		return a(async () => {
			let e = K.getSettings(), t = g.value === null ? null : K.getEligibleInvoice(g.value);
			try {
				j.value = await e, P(j.value), D.schedule_type = j.value.default_schedule_mode, D.invoice_generation_mode = j.value.default_invoice_relationship, D.frequency = j.value.default_frequency, D.frequency_interval_days = j.value.default_frequency_interval_days, D.interest_type = j.value.default_interest_type, D.installment_count = Math.min(j.value.default_installment_count, j.value.maximum_installment_count), D.first_due_date = I(j.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await ht(await t);
			} catch (e) {
				w.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => D.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || At(j.value?.auto_distribute_manual_installments === !0);
		}), i(() => D.frequency, (e) => {
			e === "days" && (!D.frequency_interval_days || D.frequency_interval_days < 1) && (D.frequency_interval_days = j.value?.default_frequency_interval_days ?? 30), D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}), i(() => D.frequency_interval_days, () => {
			D.schedule_type === "manual" && D.frequency === "days" && At(j.value?.auto_distribute_manual_installments === !0);
		}), i(() => D.installment_count, () => {
			D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}), i(Y, () => {
			D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = v("BaseBreadcrumbItem"), r = v("BaseBreadcrumb"), i = v("BasePageHeader"), a = v("BaseErrorAlert"), o = v("BaseMultiselect"), s = v("BaseInputGroup"), c = v("BaseInput"), j = v("BaseInputGrid"), M = v("BaseFormatMoney"), N = v("BaseRadio"), P = v("BaseSelectInput"), I = v("BaseButton"), z = v("BaseCard"), ee = v("BasePage");
			return l(), b(ee, { class: "mx-auto w-full max-w-5xl" }, {
				default: y(() => [
					f(i, { title: "Create Payment Plan" }, {
						default: y(() => [f(r, null, {
							default: y(() => [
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
					w.value ? (l(), b(a, {
						key: 0,
						class: "mt-5",
						errors: [w.value]
					}, null, 8, ["errors"])) : _("", !0),
					f(z, { class: "mt-5 w-full" }, {
						header: y(() => [d("div", le, [d("h2", ue, " Step " + m(E.value) + " of " + m(mt), 1), d("div", de, [(l(), u(S, null, x(mt, (e) => (l(), u(S, { key: e }, [d("span", { class: h(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= E.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, m(e), 3), e < mt ? (l(), u("span", {
							key: 0,
							class: h(["h-1 w-8", e < E.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : _("", !0)], 64))), 64))])])]),
						footer: y(() => [d("div", dt, [E.value > 1 ? (l(), b(I, {
							key: 0,
							variant: "white",
							disabled: C.value,
							onClick: St
						}, {
							default: y(() => [...t[48] ||= [p(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), u("span", ft)), d("div", pt, [E.value < mt ? (l(), b(I, {
							key: 0,
							variant: "primary",
							disabled: E.value === 1 && !gt() || E.value === 2 && !_t() || E.value === 3 && !vt() || E.value === 4 && !yt() || C.value,
							onClick: xt
						}, {
							default: y(() => [...t[49] ||= [p(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), b(I, {
							key: 1,
							variant: "primary",
							loading: C.value,
							disabled: !bt(),
							onClick: Ct
						}, {
							default: y(() => [...t[50] ||= [p(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: y(() => [d("div", fe, [
							E.value === 1 ? (l(), u("section", pe, [t[20] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), d("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), f(s, {
								label: "Invoice",
								required: ""
							}, {
								default: y(() => [f(o, {
									modelValue: k.value,
									"onUpdate:modelValue": t[0] ||= (e) => k.value = e,
									"value-prop": "id",
									"track-by": "label",
									label: "label",
									object: "",
									"filter-results": !1,
									delay: 300,
									"resolve-on-load": g.value === null,
									searchable: "",
									options: se,
									placeholder: "Select an invoice",
									onSelect: jt,
									onDeselect: t[1] ||= (e) => ht(null),
									onClear: t[2] ||= (e) => ht(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : _("", !0),
							E.value === 2 ? (l(), u("section", me, [
								t[24] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), d("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								f(j, null, {
									default: y(() => [
										f(s, { label: "Original amount" }, {
											default: y(() => [f(c, {
												"model-value": Tt(D.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, { label: "Already paid on source invoice" }, {
											default: y(() => [f(c, {
												"model-value": Tt(G.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, {
											label: "Additional down payment",
											required: !ne.value || H.value > G.value
										}, {
											default: y(() => [f(c, {
												modelValue: D.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => D.down_payment_amount = e,
												type: "number",
												min: "0",
												max: T(Q)(J.value, q.value),
												step: T($)(q.value)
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
								d("div", he, [
									d("div", ge, [t[21] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(M, {
										amount: G.value,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", _e, [t[22] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(M, {
										amount: W.value,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ve, [t[23] ||= d("span", { class: "text-body" }, "Outstanding to finance", -1), f(M, {
										amount: J.value,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : _("", !0),
							E.value === 3 ? (l(), u("section", ye, [
								t[28] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Interest"), d("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								d("div", be, [
									V.value.includes("none") ? (l(), b(N, {
										key: 0,
										id: "interest-none",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : _("", !0),
									V.value.includes("percentage") ? (l(), b(N, {
										key: 1,
										id: "interest-percentage",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : _("", !0),
									D.interest_type === "percentage" ? (l(), b(s, {
										key: 2,
										label: "Interest rate (%)"
									}, {
										default: y(() => [f(c, {
											modelValue: D.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => D.interest_rate = e,
											type: "number",
											min: "0",
											max: te.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : _("", !0),
									V.value.includes("fixed") ? (l(), b(N, {
										key: 3,
										id: "interest-fixed",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : _("", !0),
									D.interest_type === "fixed" ? (l(), b(s, {
										key: 4,
										label: "Interest amount"
									}, {
										default: y(() => [f(c, {
											modelValue: D.interest_amount,
											"onUpdate:modelValue": t[8] ||= (e) => D.interest_amount = e,
											type: "number",
											min: "0",
											step: T($)(q.value)
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})) : _("", !0)
								]),
								d("div", xe, [
									d("div", Se, [t[25] ||= d("span", { class: "text-body" }, "Principal", -1), f(M, {
										amount: J.value,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", Ce, [t[26] ||= d("span", { class: "text-body" }, "Interest", -1), f(M, {
										amount: re.value,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", we, [t[27] ||= d("span", { class: "font-medium text-heading" }, "Plan total", -1), f(M, {
										amount: Y.value,
										currency: q.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : _("", !0),
							E.value === 4 ? (l(), u("section", Te, [
								t[35] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), d("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								f(s, { label: "Invoice relationship" }, {
									default: y(() => [f(P, {
										modelValue: D.invoice_generation_mode,
										"onUpdate:modelValue": t[9] ||= (e) => D.invoice_generation_mode = e,
										options: L.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								R.value.includes("automatic") ? (l(), b(N, {
									key: 0,
									id: "schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[10] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : _("", !0),
								D.schedule_type === "automatic" ? (l(), u("div", Ee, [f(j, null, {
									default: y(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: y(() => [f(c, {
												modelValue: D.installment_count,
												"onUpdate:modelValue": t[11] ||= (e) => D.installment_count = e,
												type: "number",
												min: "1",
												max: B.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										f(s, {
											label: "Frequency",
											required: ""
										}, {
											default: y(() => [f(P, {
												modelValue: D.frequency,
												"onUpdate:modelValue": t[12] ||= (e) => D.frequency = e,
												options: F.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										D.frequency === "days" ? (l(), b(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: y(() => [f(c, {
												modelValue: D.frequency_interval_days,
												"onUpdate:modelValue": t[13] ||= (e) => D.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : _("", !0),
										f(s, {
											label: "First due date",
											required: ""
										}, {
											default: y(() => [f(c, {
												modelValue: D.first_due_date,
												"onUpdate:modelValue": t[14] ||= (e) => D.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", De, [
									t[29] ||= p(" Approximate installment: ", -1),
									f(M, {
										amount: U.value > 0 ? Math.round(Y.value / U.value) : 0,
										currency: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[30] ||= d("span", null, " (the final installment absorbs rounding)", -1)
								])])) : _("", !0),
								R.value.includes("manual") ? (l(), b(N, {
									key: 2,
									id: "schedule-manual",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[15] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : _("", !0),
								D.schedule_type === "manual" ? (l(), u("div", Oe, [
									f(j, null, {
										default: y(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: y(() => [f(c, {
													modelValue: D.installment_count,
													"onUpdate:modelValue": t[16] ||= (e) => D.installment_count = e,
													type: "number",
													min: "1",
													max: B.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											f(s, {
												label: "Frequency",
												required: ""
											}, {
												default: y(() => [f(P, {
													modelValue: D.frequency,
													"onUpdate:modelValue": t[17] ||= (e) => D.frequency = e,
													options: F.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											D.frequency === "days" ? (l(), b(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: y(() => [f(c, {
													modelValue: D.frequency_interval_days,
													"onUpdate:modelValue": t[18] ||= (e) => D.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : _("", !0),
											f(s, {
												label: "First due date",
												required: ""
											}, {
												default: y(() => [f(c, {
													modelValue: D.first_due_date,
													"onUpdate:modelValue": t[19] ||= (e) => D.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									d("div", ke, [d("table", Ae, [t[31] ||= d("thead", { class: "bg-surface-secondary" }, [d("tr", null, [
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										d("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), d("tbody", je, [(l(!0), u(S, null, x(A.value, (e, t) => (l(), u("tr", { key: t }, [
										d("td", Me, m(t + 1), 1),
										d("td", Ne, [f(c, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										d("td", Pe, [f(c, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: T($)(q.value),
											max: Mt(t),
											step: T($)(q.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", Fe, [
										d("div", Ie, [t[32] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(M, {
											amount: X.value,
											currency: q.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Le, [t[33] ||= d("span", { class: "text-body" }, "Financed total", -1), f(M, {
											amount: Y.value,
											currency: q.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Re, [t[34] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(M, {
											amount: Math.max(0, ie.value),
											currency: q.value,
											class: h(["font-semibold", ie.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										X.value > Y.value ? (l(), u("p", ze, " Manual schedule total cannot exceed the financed total. ")) : X.value < Y.value ? (l(), u("p", Be, " Manual schedule total must equal the financed total before continuing. ")) : _("", !0)
									])
								])) : _("", !0)
							])) : _("", !0),
							E.value === 5 ? (l(), u("section", Ve, [t[47] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), d("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), d("dl", He, [
								d("div", Ue, [t[36] ||= d("dt", { class: "text-muted" }, "Invoice", -1), d("dd", We, m(O.value?.invoice_number), 1)]),
								d("div", Ge, [t[37] ||= d("dt", { class: "text-muted" }, "Customer", -1), d("dd", Ke, m(O.value?.customer?.name || "Customer"), 1)]),
								d("div", qe, [t[38] ||= d("dt", { class: "text-muted" }, "Original amount", -1), d("dd", Je, [f(M, {
									amount: D.original_amount,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Ye, [t[39] ||= d("dt", { class: "text-muted" }, "Already paid on source invoice", -1), d("dd", Xe, [f(M, {
									amount: G.value,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Ze, [t[40] ||= d("dt", { class: "text-muted" }, "Additional down payment", -1), d("dd", Qe, [f(M, {
									amount: W.value,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", $e, [t[41] ||= d("dt", { class: "text-muted" }, "Outstanding to finance", -1), d("dd", et, [f(M, {
									amount: J.value,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", tt, [t[42] ||= d("dt", { class: "text-muted" }, "Interest", -1), d("dd", nt, [f(M, {
									amount: re.value,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", rt, [t[43] ||= d("dt", { class: "font-medium text-body" }, "Financed total", -1), d("dd", it, [f(M, {
									amount: Y.value,
									currency: q.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", at, [t[44] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", ot, m(U.value), 1)]),
								d("div", st, [t[45] ||= d("dt", { class: "text-muted" }, "Schedule", -1), d("dd", ct, m(D.schedule_type) + " (" + m(D.frequency === "days" ? `Every ${D.frequency_interval_days} days` : D.frequency) + ") ", 1)]),
								d("div", lt, [t[46] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", ut, m(D.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)])
							])])) : _("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), gt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, _t = { class: "space-y-5 lg:col-span-2" }, vt = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, yt = { class: "space-y-5" }, bt = { class: "mb-1 flex justify-between text-sm" }, xt = { class: "font-medium text-heading" }, St = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Ct = { class: "mt-1 text-xs text-muted" }, wt = { class: "mb-1 flex justify-between text-sm" }, Tt = { class: "font-medium text-heading" }, Et = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Dt = { class: "mt-1 text-xs text-muted" }, Ot = { class: "flex flex-wrap items-center justify-between gap-3" }, kt = [
	"aria-label",
	"checked",
	"onChange"
], At = {
	key: 1,
	class: "text-muted"
}, jt = {
	key: 0,
	class: "font-medium text-body"
}, Mt = {
	key: 1,
	class: "text-muted"
}, Nt = {
	key: 0,
	class: "space-y-1"
}, Pt = { key: 0 }, Ft = { key: 1 }, It = { key: 2 }, Lt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Rt = {
	key: 1,
	class: "text-muted"
}, zt = {
	key: 1,
	class: "flex justify-end gap-2"
}, Bt = {
	key: 2,
	class: "flex flex-wrap items-center justify-end gap-2"
}, Vt = {
	key: 2,
	class: "text-sm font-medium text-alert-success-text"
}, Ht = {
	key: 3,
	class: "text-sm text-muted"
}, Ut = {
	key: 4,
	class: "basis-full text-right text-xs text-muted"
}, Wt = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-3 text-sm text-body"
}, Gt = { class: "text-muted" }, Kt = { class: "space-y-3" }, qt = { key: 0 }, Jt = { key: 1 }, Yt = { key: 2 }, Xt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Zt = { class: "space-y-5" }, Qt = { class: "divide-y divide-line-light" }, $t = { class: "flex justify-between gap-4 py-3 text-sm" }, en = { class: "flex justify-between gap-4 py-3 text-sm" }, tn = { class: "capitalize text-body" }, nn = { class: "flex justify-between gap-4 py-3 text-sm" }, rn = { class: "text-body" }, an = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, on = { class: "text-body" }, sn = { class: "flex justify-between gap-4 py-3 text-sm" }, cn = { class: "text-right text-body" }, ln = { class: "flex justify-between gap-4 py-3 text-sm" }, un = { class: "text-muted" }, dn = { class: "text-right" }, fn = {
	key: 0,
	class: "block text-xs text-muted"
}, pn = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, mn = { class: "text-body" }, hn = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, gn = { class: "text-body" }, _n = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, vn = { class: "text-body" }, yn = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, bn = { class: "text-body" }, xn = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Sn = { class: "text-body" }, Cn = { class: "space-y-3" }, wn = { class: "font-medium text-heading" }, Tn = { class: "text-xs text-muted" }, En = { class: "text-body" }, Dn = { class: "text-xs text-muted" }, On = { key: 1 }, kn = { class: "text-xs text-muted" }, An = { key: 0 }, jn = {
	key: 0,
	class: "text-sm text-muted"
}, Mn = { class: "space-y-4 p-4 md:p-6" }, Nn = { class: "text-sm text-muted" }, Pn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Fn = { class: "space-y-4 p-4 md:p-6" }, In = { class: "flex items-center text-sm font-medium text-heading" }, Ln = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Rn = { class: "space-y-4 p-4 md:p-6" }, zn = {
	key: 1,
	class: "text-sm text-muted"
}, Bn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, Vn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Hn = {
	key: 1,
	class: "flex justify-center py-12"
}, Un = /* @__PURE__ */ c({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = ae(), i = t(() => Number(ee().params.id)), s = t(() => r.currentPlan), c = t(() => s.value?.original_invoice?.currency ?? B()), w = t(() => r.progress), E = t(() => r.loading), D = t(() => s.value?.installments || []), O = t(() => s.value?.charges || []), k = t(() => s.value?.payment_history || []), A = t(() => O.value.filter((e) => e.installment_id === null)), j = t(() => s.value?.pending_penalty_drafts ?? {
			count: 0,
			amount: 0
		}), M = t(() => s.value?.actions), N = n([]), P = n(!1), F = n(!1), I = n(!1), L = n(""), R = n([]), V = n(null), H = n([]), U = n(null), W = n(!1), G = t(() => w.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), ne = t(() => w.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), K = t(() => D.value.filter((e) => N.value.includes(e.id) && !e.is_generated)), q = t(() => H.value.reduce((e, t) => e + Z(t.amount, c.value), 0)), J = t(() => V.value !== null && H.value.length >= 2 && H.value.every((e) => e.dueDate && Z(e.amount, c.value) > 0) && q.value === V.value.amount), re = [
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
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right"
			}
		];
		function Y(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function X(e) {
			return e ? new Date(e).toLocaleString() : "-";
		}
		function ie(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function oe() {
			return s.value?.frequency ? s.value.frequency === "days" ? `Every ${s.value.frequency_interval_days ?? 30} days` : ie(s.value.frequency) : "-";
		}
		function se(e) {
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
		function ce(e) {
			return e.outstanding_amount > 0 ? "text-alert-error-text" : "text-alert-success-text";
		}
		function le(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function ue(e, t) {
			N.value = t ? [...N.value, e] : N.value.filter((t) => t !== e);
		}
		function de(e) {
			return M.value?.merge_installments === !0 && !e.is_generated;
		}
		function fe(e) {
			return e.target.checked;
		}
		function pe(e) {
			return e.slice(0, 10);
		}
		function me(e) {
			return Q(e, c.value);
		}
		function he() {
			P.value = !1, F.value = !1, I.value = !1, L.value = "", R.value = [], V.value = null, H.value = [], U.value = null;
		}
		async function ge() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), W.value = !0, N.value = [], he();
		}
		async function _e() {
			await r.confirmPlan(i.value), await ge();
		}
		async function ve() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await ge());
		}
		async function ye() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), z().push("/admin/modules/payment-plan"));
		}
		async function be(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function xe() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function Se(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function Ce() {
			K.value.length < 2 || (L.value = K.value.map((e) => pe(e.due_date)).sort().pop() ?? "", U.value = null, P.value = !0);
		}
		async function we() {
			if (!(K.value.length < 2)) try {
				await r.mergeInstallments(i.value, K.value.map((e) => e.id), L.value || void 0), await r.fetchProgress(i.value), N.value = [], he();
			} catch {
				U.value = r.error || "Failed to merge installments";
			}
		}
		function Te() {
			K.value.length < 1 || (R.value = K.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: pe(e.due_date)
			})), U.value = null, F.value = !0);
		}
		async function Ee() {
			if (!(!R.value.length || R.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, R.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), N.value = [], he();
			} catch {
				U.value = r.error || "Failed to reschedule installments";
			}
		}
		function De(e) {
			let t = Math.floor(e.amount / 2);
			V.value = e, H.value = [{
				dueDate: pe(e.due_date),
				amount: me(t)
			}, {
				dueDate: pe(e.due_date),
				amount: me(e.amount - t)
			}], U.value = null, I.value = !0;
		}
		function Oe() {
			V.value && H.value.push({
				dueDate: pe(V.value.due_date),
				amount: Q(0, c.value)
			});
		}
		function ke(e) {
			H.value.length <= 2 || H.value.splice(e, 1);
		}
		async function Ae() {
			if (!(!V.value || !J.value)) try {
				await r.splitInstallment(i.value, V.value.id, H.value.map((e) => ({
					due_date: e.dueDate,
					amount: Z(e.amount, c.value)
				}))), await r.fetchProgress(i.value), he();
			} catch {
				U.value = r.error || "Failed to split installment";
			}
		}
		async function je() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			Promise.all([te(), ge()]);
		}), o(() => {
			W.value && ge();
		}), (e, t) => {
			let n = v("BaseBreadcrumbItem"), i = v("BaseBreadcrumb"), a = v("BaseButton"), o = v("router-link"), w = v("BasePageHeader"), O = v("BaseErrorAlert"), z = v("BaseFormatMoney"), ee = v("BaseCard"), B = v("BaseTable"), te = v("BaseInput"), W = v("BaseInputGroup"), ae = v("BaseModal"), Z = v("BaseIcon"), Q = v("BaseSpinner"), pe = v("BasePage");
			return l(), b(pe, null, {
				default: y(() => [
					s.value ? (l(), u(S, { key: 0 }, [
						f(w, { title: s.value.reference }, {
							actions: y(() => [
								M.value?.confirm ? (l(), b(a, {
									key: 0,
									variant: "primary",
									loading: E.value,
									onClick: _e
								}, {
									default: y(() => [...t[1] ||= [p(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : _("", !0),
								M.value?.generate_invoice ? (l(), b(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: E.value,
									onClick: xe
								}, {
									default: y(() => [...t[2] ||= [p(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : _("", !0),
								M.value?.merge_installments ? (l(), b(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: K.value.length < 2 || E.value,
									onClick: Ce
								}, {
									default: y(() => [...t[3] ||= [p(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : _("", !0),
								M.value?.reschedule_installments ? (l(), b(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: K.value.length < 1 || E.value,
									onClick: Te
								}, {
									default: y(() => [...t[4] ||= [p(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : _("", !0),
								M.value?.recalculate_schedule ? (l(), b(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: E.value,
									onClick: je
								}, {
									default: y(() => [...t[5] ||= [p(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : _("", !0),
								M.value?.cancel ? (l(), b(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: E.value,
									onClick: ve
								}, {
									default: y(() => [...t[6] ||= [p(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : _("", !0),
								M.value?.delete ? (l(), b(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: E.value,
									onClick: ye
								}, {
									default: y(() => [...t[7] ||= [p(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : _("", !0),
								M.value?.edit ? (l(), b(o, {
									key: 7,
									to: `/admin/modules/payment-plan/${s.value.id}/edit`,
									class: "ml-3"
								}, {
									default: y(() => [f(a, {
										variant: "white",
										disabled: E.value
									}, {
										default: y(() => [...t[8] ||= [p("Edit", -1)]]),
										_: 1
									}, 8, ["disabled"])]),
									_: 1
								}, 8, ["to"])) : _("", !0)
							]),
							default: y(() => [f(i, null, {
								default: y(() => [
									f(n, {
										title: "Home",
										to: "/admin/dashboard"
									}),
									f(n, {
										title: "Payment Plans",
										to: "/admin/modules/payment-plan"
									}),
									f(n, {
										title: s.value.reference,
										to: "#",
										active: ""
									}, null, 8, ["title"])
								]),
								_: 1
							})]),
							_: 1
						}, 8, ["title"]),
						T(r).error ? (l(), b(O, {
							key: 0,
							class: "mt-5",
							errors: [T(r).error]
						}, null, 8, ["errors"])) : _("", !0),
						d("div", gt, [d("div", _t, [
							f(ee, null, {
								header: y(() => [...t[9] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: y(() => [d("div", vt, [
									d("div", null, [t[10] ||= d("p", { class: "text-sm text-muted" }, "Original amount", -1), f(z, {
										amount: s.value.original_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[11] ||= d("p", { class: "text-sm text-muted" }, "Already paid on source invoice", -1), f(z, {
										amount: s.value.already_paid_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[12] ||= d("p", { class: "text-sm text-muted" }, "Additional down payment", -1), f(z, {
										amount: s.value.down_payment_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[13] ||= d("p", { class: "text-sm text-muted" }, "Interest", -1), f(z, {
										amount: s.value.interest_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[14] ||= d("p", { class: "text-sm text-muted" }, "Financed total", -1), f(z, {
										amount: s.value.financed_total,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])]),
								_: 1
							}),
							f(ee, null, {
								header: y(() => [...t[15] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: y(() => [d("div", yt, [d("div", null, [
									d("div", bt, [t[16] ||= d("span", { class: "text-body" }, "Financial progress", -1), d("span", xt, m(G.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", St, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: g({ width: `${Math.min(100, G.value.percentage)}%` })
									}, null, 4)]),
									d("p", Ct, [
										f(z, {
											amount: G.value.paid,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[17] ||= p(" / ", -1),
										f(z, {
											amount: G.value.total,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[18] ||= p(" paid ", -1)
									])
								]), d("div", null, [
									d("div", wt, [t[19] ||= d("span", { class: "text-body" }, "Schedule progress", -1), d("span", Tt, m(ne.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", Et, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: g({ width: `${Math.min(100, ne.value.percentage)}%` })
									}, null, 4)]),
									d("p", Dt, m(ne.value.paid) + " / " + m(ne.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							f(ee, { "container-class": "p-0" }, {
								header: y(() => [d("div", Ot, [t[21] ||= d("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), M.value?.generate_invoice ? (l(), b(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: E.value,
									onClick: xe
								}, {
									default: y(() => [...t[20] ||= [p(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : _("", !0)])]),
								default: y(() => [f(B, {
									data: D.value,
									columns: re,
									loading: E.value,
									"placeholder-count": 5
								}, {
									"cell-select": y(({ row: e }) => [de(e.data) ? (l(), u("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: N.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => ue(e.data.id, fe(t))
									}, null, 40, kt)) : _("", !0)]),
									"cell-due_date": y(({ row: e }) => [p(m(Y(e.data.due_date)), 1)]),
									"cell-amount": y(({ row: e }) => [f(z, {
										amount: e.data.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])]),
									"cell-financial_status": y(({ row: e }) => [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", se(e.data.financial_status)]) }, m(ie(e.data.financial_status)), 3)]),
									"cell-paid_amount": y(({ row: e }) => [f(z, {
										amount: e.data.paid_amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])]),
									"cell-outstanding_amount": y(({ row: e }) => [d("span", { class: h(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [f(z, {
										amount: e.data.outstanding_amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])], 2)]),
									"cell-invoice_number": y(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (l(), b(o, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: y(() => [p(m(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", At, "Not generated"))]),
									"cell-invoice_reference": y(({ row: e }) => [e.data.invoice_reference ? (l(), u("span", jt, m(e.data.invoice_reference), 1)) : (l(), u("span", Mt, "-"))]),
									"cell-charges": y(({ row: e }) => [e.data.charges.length ? (l(), u("div", Nt, [(l(!0), u(S, null, x(e.data.charges, (e) => (l(), u("div", {
										key: e.id,
										class: "text-sm"
									}, [
										f(o, {
											to: `/admin/invoices/${e.invoice_id}/view`,
											class: "font-medium text-primary-500 hover:text-primary-600"
										}, {
											default: y(() => [p(m(e.label), 1)]),
											_: 2
										}, 1032, ["to"]),
										d("div", { class: h(["text-xs", ce(e)]) }, [f(z, {
											amount: e.amount,
											currency: c.value
										}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", Pt, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", Ft, [
											t[22] ||= p(" · ", -1),
											f(z, {
												amount: e.outstanding_amount,
												currency: c.value
											}, null, 8, ["amount", "currency"]),
											t[23] ||= p(" outstanding ", -1)
										])) : (l(), u("span", It, " · Paid"))], 2),
										e.delivery_failure_message ? (l(), u("div", Lt, " Delivery failed: " + m(e.delivery_failure_message), 1)) : _("", !0)
									]))), 128))])) : (l(), u("span", Rt, "-"))]),
									"cell-actions": y(({ row: e }) => [M.value?.generate_invoice && !e.data.is_generated ? (l(), b(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: E.value,
										onClick: (t) => be(e.data)
									}, {
										default: y(() => [...t[24] ||= [p(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : M.value?.delete_installment && !e.data.is_generated ? (l(), u("div", zt, [f(a, {
										size: "sm",
										variant: "white",
										disabled: E.value,
										onClick: (t) => De(e.data)
									}, {
										default: y(() => [...t[25] ||= [p(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), f(a, {
										size: "sm",
										variant: "danger",
										disabled: E.value,
										onClick: (t) => Se(e.data)
									}, {
										default: y(() => [...t[26] ||= [p(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (l(), u("div", Bt, [
										e.data.actions.view_invoice && e.data.invoice_url ? (l(), b(o, {
											key: 0,
											to: e.data.invoice_url
										}, {
											default: y(() => [f(a, {
												tag: "span",
												size: "sm",
												variant: "white"
											}, {
												default: y(() => [...t[27] ||= [p(" View invoice ", -1)]]),
												_: 1
											})]),
											_: 1
										}, 8, ["to"])) : _("", !0),
										e.data.actions.make_payment && e.data.payment_url ? (l(), b(o, {
											key: 1,
											to: e.data.payment_url
										}, {
											default: y(() => [f(a, {
												tag: "span",
												size: "sm",
												variant: "primary"
											}, {
												default: y(() => [...t[28] ||= [p(" Make Payment ", -1)]]),
												_: 1
											})]),
											_: 1
										}, 8, ["to"])) : _("", !0),
										e.data.financial_status === "paid" ? (l(), u("span", Vt, " Paid ")) : e.data.invoice_status === "DRAFT" ? (l(), u("span", Ht, " Draft ")) : e.data.actions.make_payment ? (l(), u("span", Ut, [t[29] ||= p(" Remaining: ", -1), f(z, {
											amount: e.data.outstanding_amount,
											currency: c.value
										}, null, 8, ["amount", "currency"])])) : _("", !0)
									])) : _("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							j.value.count > 0 ? (l(), u("div", Wt, [
								p(m(j.value.count) + " penalt" + m(j.value.count === 1 ? "y is" : "ies are") + " pending release ", 1),
								d("span", Gt, [
									t[30] ||= p("(", -1),
									f(z, {
										amount: j.value.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]),
									t[31] ||= p(")", -1)
								]),
								t[32] ||= p(". ", -1)
							])) : _("", !0),
							A.value.length ? (l(), b(ee, {
								key: 1,
								class: "h-fit"
							}, {
								header: y(() => [...t[33] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: y(() => [d("div", Kt, [(l(!0), u(S, null, x(A.value, (e) => (l(), u("div", {
									key: e.id,
									class: "text-sm"
								}, [
									f(o, {
										to: `/admin/invoices/${e.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: y(() => [p(m(e.label), 1)]),
										_: 2
									}, 1032, ["to"]),
									d("div", { class: h(["text-xs", ce(e)]) }, [f(z, {
										amount: e.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", qt, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", Jt, [
										t[34] ||= p(" · ", -1),
										f(z, {
											amount: e.outstanding_amount,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[35] ||= p(" outstanding ", -1)
									])) : (l(), u("span", Yt, " · Paid"))], 2),
									e.delivery_failure_message ? (l(), u("div", Xt, " Delivery failed: " + m(e.delivery_failure_message), 1)) : _("", !0)
								]))), 128))])]),
								_: 1
							})) : _("", !0)
						]), d("div", Zt, [f(ee, { class: "h-fit" }, {
							header: y(() => [...t[36] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: y(() => [d("dl", Qt, [
								d("div", $t, [t[37] ||= d("dt", { class: "text-muted" }, "Status", -1), d("dd", null, [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", se(s.value.state)]) }, m(ie(s.value.state)), 3)])]),
								d("div", en, [t[38] ||= d("dt", { class: "text-muted" }, "Schedule type", -1), d("dd", tn, m(s.value.schedule_type), 1)]),
								d("div", nn, [t[39] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", rn, m(s.value.installment_count), 1)]),
								s.value.frequency ? (l(), u("div", an, [t[40] ||= d("dt", { class: "text-muted" }, "Frequency", -1), d("dd", on, m(oe()), 1)])) : _("", !0),
								d("div", sn, [t[41] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", cn, m(s.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								d("div", ln, [d("dt", un, m(s.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), d("dd", dn, [f(o, {
									to: `/admin/invoices/${s.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: y(() => [p(m(s.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), s.value.original_invoice.reference_number ? (l(), u("span", fn, m(s.value.original_invoice.reference_number), 1)) : _("", !0)])]),
								s.value.first_due_date ? (l(), u("div", pn, [t[42] ||= d("dt", { class: "text-muted" }, "First due", -1), d("dd", mn, m(Y(s.value.first_due_date)), 1)])) : _("", !0),
								s.value.last_due_date ? (l(), u("div", hn, [t[43] ||= d("dt", { class: "text-muted" }, "Last due", -1), d("dd", gn, m(Y(s.value.last_due_date)), 1)])) : _("", !0),
								s.value.confirmed_at ? (l(), u("div", _n, [t[44] ||= d("dt", { class: "text-muted" }, "Confirmed", -1), d("dd", vn, m(Y(s.value.confirmed_at)), 1)])) : _("", !0),
								s.value.cancelled_at ? (l(), u("div", yn, [t[45] ||= d("dt", { class: "text-muted" }, "Cancelled", -1), d("dd", bn, m(Y(s.value.cancelled_at)), 1)])) : _("", !0),
								s.value.interest_type === "none" ? _("", !0) : (l(), u("div", xn, [t[46] ||= d("dt", { class: "text-muted" }, "Interest type", -1), d("dd", Sn, [p(m(s.value.interest_type === "percentage" ? `${s.value.interest_rate / 100}%` : "") + " ", 1), s.value.interest_type === "fixed" ? (l(), b(z, {
									key: 0,
									amount: s.value.interest_amount,
									currency: c.value
								}, null, 8, ["amount", "currency"])) : _("", !0)])]))
							])]),
							_: 1
						}), f(ee, { class: "h-fit" }, {
							header: y(() => [...t[47] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: y(() => [d("div", Cn, [
								(l(!0), u(S, null, x(s.value.activities, (e) => (l(), u("div", {
									key: `activity-${e.id}`,
									class: "text-sm"
								}, [d("div", wn, m(le(e.action)), 1), d("div", Tn, m(Y(e.created_at)), 1)]))), 128)),
								(l(!0), u(S, null, x(k.value, (e) => (l(), u("div", {
									key: `payment-${e.allocation_id}`,
									class: "border-t border-line-light pt-3 text-sm"
								}, [
									t[48] ||= d("div", { class: "font-medium text-heading" }, "Payment received", -1),
									d("div", En, [f(z, {
										amount: e.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]), p(" allocated to installment " + m(e.installment_number), 1)]),
									d("div", Dn, [e.payment_id ? (l(), b(o, {
										key: 0,
										to: `/admin/payments/${e.payment_id}/view`,
										class: "text-primary-500 hover:text-primary-600"
									}, {
										default: y(() => [p(m(e.payment_number || `Payment #${e.payment_id}`), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", On, "Payment")), p(" · Payment date: " + m(Y(e.payment_date)), 1)]),
									d("div", kn, [p(" Recorded by: " + m(e.creator_name || "Unknown user") + " ", 1), e.recorded_at ? (l(), u("span", An, "· " + m(X(e.recorded_at)), 1)) : _("", !0)])
								]))), 128)),
								!s.value.activities.length && !k.value.length ? (l(), u("div", jn, " No activity yet ")) : _("", !0)
							])]),
							_: 1
						})])])
					], 64)) : _("", !0),
					f(ae, {
						show: P.value,
						closable: "",
						onClose: he
					}, {
						header: y(() => [...t[49] ||= [p("Merge installments", -1)]]),
						footer: y(() => [d("div", Pn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: y(() => [...t[50] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: E.value,
							disabled: K.value.length < 2
						}, {
							default: y(() => [...t[51] ||= [p("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: y(() => [d("form", {
							id: "payment-plan-merge-form",
							onSubmit: C(we, ["prevent"])
						}, [d("div", Mn, [
							U.value ? (l(), b(O, {
								key: 0,
								errors: [U.value]
							}, null, 8, ["errors"])) : _("", !0),
							d("p", Nn, " Combine " + m(K.value.length) + " selected draft installments into one. ", 1),
							f(W, { label: "Merged due date" }, {
								default: y(() => [f(te, {
									modelValue: L.value,
									"onUpdate:modelValue": t[0] ||= (e) => L.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(ae, {
						show: F.value,
						closable: "",
						size: "lg",
						onClose: he
					}, {
						header: y(() => [...t[52] ||= [p("Reschedule installments", -1)]]),
						footer: y(() => [d("div", Ln, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: y(() => [...t[53] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: E.value,
							disabled: !R.value.length || R.value.some((e) => !e.dueDate)
						}, {
							default: y(() => [...t[54] ||= [p(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: y(() => [d("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: C(Ee, ["prevent"])
						}, [d("div", Fn, [U.value ? (l(), b(O, {
							key: 0,
							errors: [U.value]
						}, null, 8, ["errors"])) : _("", !0), (l(!0), u(S, null, x(R.value, (e) => (l(), u("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [d("div", In, " Installment " + m(e.installmentNumber), 1), f(W, { label: "Due date" }, {
							default: y(() => [f(te, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(ae, {
						show: I.value,
						closable: "",
						size: "lg",
						onClose: he
					}, {
						header: y(() => [...t[55] ||= [p("Split installment", -1)]]),
						footer: y(() => [d("div", Vn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: y(() => [...t[61] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: E.value,
							disabled: !J.value
						}, {
							default: y(() => [...t[62] ||= [p("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: y(() => [d("form", {
							id: "payment-plan-split-form",
							onSubmit: C(Ae, ["prevent"])
						}, [d("div", Rn, [
							U.value ? (l(), b(O, {
								key: 0,
								errors: [U.value]
							}, null, 8, ["errors"])) : _("", !0),
							V.value ? (l(), u("p", zn, [
								t[56] ||= p(" Replacement amounts must equal ", -1),
								f(z, {
									amount: V.value.amount,
									currency: c.value
								}, null, 8, ["amount", "currency"]),
								t[57] ||= p(". ", -1)
							])) : _("", !0),
							(l(!0), u(S, null, x(H.value, (e, n) => (l(), u("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								f(W, { label: "Due date" }, {
									default: y(() => [f(te, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								f(W, { label: "Amount" }, {
									default: y(() => [f(te, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: T($)(c.value),
										step: T($)(c.value)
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
									onClick: (e) => ke(n)
								}, {
									left: y((e) => [f(Z, {
										name: "TrashIcon",
										class: h(e.class)
									}, null, 8, ["class"])]),
									default: y(() => [t[58] ||= p(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							f(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: Oe
							}, {
								left: y((e) => [f(Z, {
									name: "PlusIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								default: y(() => [t[59] ||= p(" Add installment ", -1)]),
								_: 1
							}),
							d("div", Bn, [t[60] ||= d("span", { class: "text-body" }, "Replacement total", -1), f(z, {
								amount: q.value,
								currency: c.value,
								class: h(["font-semibold", V.value && q.value !== V.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, [
								"amount",
								"currency",
								"class"
							])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!s.value && E.value ? (l(), u("div", Hn, [f(Q, { class: "h-8 w-8 text-primary-500" })])) : _("", !0)
				]),
				_: 1
			});
		};
	}
}), Wn = { class: "text-base font-semibold text-heading" }, Gn = { class: "font-normal text-muted" }, Kn = { class: "space-y-6" }, qn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Jn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Yn = { class: "flex flex-wrap items-end gap-3" }, Xn = { class: "flex flex-wrap items-end gap-3" }, Zn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, Qn = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, $n = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, er = { class: "flex items-center justify-between gap-3" }, tr = { class: "flex items-center justify-between gap-3" }, nr = { class: "flex items-center justify-between gap-3" }, rr = { class: "flex items-center justify-between gap-3" }, ir = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, ar = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, or = { class: "font-medium capitalize text-heading" }, sr = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, cr = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, lr = { class: "overflow-x-auto rounded-lg border border-line-default" }, ur = { class: "min-w-full divide-y divide-line-default" }, dr = { class: "divide-y divide-line-light" }, fr = { class: "px-4 py-3 text-sm text-body" }, pr = { class: "px-4 py-3" }, mr = { class: "px-4 py-3" }, hr = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, gr = { class: "flex justify-between" }, _r = { class: "flex justify-between" }, vr = { class: "flex justify-between" }, yr = {
	key: 0,
	class: "text-alert-error-text"
}, br = {
	key: 1,
	class: "text-alert-warning-text"
}, xr = { class: "flex justify-end gap-3" }, Sr = {
	key: 2,
	class: "flex justify-center py-12"
}, Cr = /* @__PURE__ */ c({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => ee()), s = z(), c = ae(), g = t(() => Number(o.value.params.id)), C = n(null), w = n(!1), E = n(null), D = n(null), O = n(!0), k = n(!0), A = r({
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
		}), j = n([]), M = t(() => de(A.installment_count)), N = t(() => C.value?.already_paid_amount ?? 0), F = t(() => C.value?.original_invoice?.currency ?? B()), I = t(() => Z(A.down_payment_amount, F.value)), L = t(() => C.value?.plan_principal_amount ?? 0), R = t(() => A.interest_type === "percentage" ? Math.round(L.value * ue(A.interest_rate) / 100) : A.interest_type === "fixed" ? Z(A.interest_amount, F.value) : 0), V = t(() => L.value + R.value), H = t(() => j.value.reduce((e, t) => e + Z(t.amount, F.value), 0)), U = t(() => V.value - H.value), W = t(() => {
			let e = M.value - (I.value > 0 ? 1 : 0), t = V.value - I.value;
			return e > 0 ? Math.round(t / e) : 0;
		}), G = t(() => A.frequency !== "days" || Number.isInteger(Number(A.frequency_interval_days)) && Number(A.frequency_interval_days) >= 1 && Number(A.frequency_interval_days) <= 3650), ne = [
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
		], q = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], J = t(() => {
			let e = D.value?.allowed_frequencies ?? ne.map((e) => e.id);
			return ne.filter((t) => e.includes(t.id) || t.id === A.frequency);
		}), re = t(() => {
			let e = D.value?.allowed_invoice_relationship_modes ?? q.map((e) => e.id);
			return q.filter((t) => e.includes(t.id) || t.id === A.invoice_generation_mode);
		}), Y = t(() => D.value?.allowed_schedule_modes ?? ["automatic", "manual"]), X = t(() => D.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), ie = t(() => Math.max(D.value?.maximum_interest_percentage ?? 100, A.interest_type === "percentage" ? ue(A.interest_rate) : 0)), oe = t(() => Math.max(D.value?.maximum_installment_count ?? 36, de(A.installment_count)));
		async function se() {
			w.value = !0, E.value = null;
			try {
				let e = await c.fetchPlan(g.value);
				C.value = e, e && (A.reference = e.reference, A.original_amount = e.original_amount, A.down_payment_amount = Q(e.down_payment_amount, F.value), A.interest_type = e.interest_type, A.interest_rate = String(e.interest_rate / 100), A.interest_amount = Q(e.interest_amount, F.value), A.schedule_type = e.schedule_type, A.invoice_generation_mode = e.invoice_generation_mode, A.installment_count = e.installment_count, A.frequency = e.frequency || "monthly", A.frequency_interval_days = e.frequency_interval_days ?? 30, A.first_due_date = e.first_due_date || pe(), j.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: Q(e.amount, F.value)
				})), k.value = !0);
			} catch (e) {
				E.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				O.value = !1, w.value = !1;
			}
		}
		function le(e) {
			return ce(e, F.value);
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
			let t = /* @__PURE__ */ new Date(`${A.first_due_date}T00:00:00`);
			return A.frequency === "weekly" && t.setDate(t.getDate() + e * 7), A.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), A.frequency === "monthly" && t.setMonth(t.getMonth() + e), A.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), A.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(A.frequency_interval_days) || 1)), fe(t);
		}
		function he(e) {
			let t = Z(j.value[e]?.amount || 0, F.value), n = H.value - t;
			return Q(Math.max(0, V.value - n), F.value);
		}
		function ge() {
			let e = M.value;
			if (e === 0) return;
			let t = Math.min(I.value, V.value), n = t > 0 ? e - 1 : e, r = V.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			j.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? V.value - a : i;
				n.amount = Q(o, F.value), r === 0 && t > 0 || (a += o);
			});
		}
		function _e(e = !1, t = !1) {
			let n = M.value;
			for (; j.value.length < n;) j.value.push({
				due_date: me(j.value.length),
				amount: "0"
			});
			j.value.splice(n), t && j.value.forEach((e, t) => {
				e.due_date = me(t);
			}), e && ge();
		}
		function ve() {
			O.value || (k.value = !1);
		}
		async function ye() {
			if (C.value) {
				if (!G.value) {
					E.value = "Days frequency requires an interval between 1 and 3650 days.";
					return;
				}
				w.value = !0, E.value = null;
				try {
					let e = A.schedule_type === "manual" && j.value[0]?.due_date || A.first_due_date;
					await c.updatePlan(g.value, {
						reference: A.reference,
						down_payment_amount: Z(A.down_payment_amount, F.value),
						interest_type: A.interest_type,
						interest_rate: A.interest_type === "percentage" ? Math.round(ue(A.interest_rate) * 100) : 0,
						interest_amount: A.interest_type === "fixed" ? Z(A.interest_amount, F.value) : 0,
						schedule_type: A.schedule_type,
						invoice_generation_mode: A.invoice_generation_mode,
						installment_count: M.value,
						frequency: A.frequency,
						frequency_interval_days: A.frequency === "days" ? Math.max(1, Math.trunc(Number(A.frequency_interval_days) || 1)) : void 0,
						first_due_date: e,
						installments: A.schedule_type === "manual" ? j.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount, F.value)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${g.value}`);
				} catch (e) {
					E.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					w.value = !1;
				}
			}
		}
		return a(async () => {
			try {
				D.value = await K.getSettings(), P(D.value);
			} catch {}
			await Promise.all([te(), se()]);
		}), i(() => [A.schedule_type, A.installment_count], ([e, t]) => {
			O.value || e !== "manual" || (k.value = !0, A.installment_count = de(t), _e(!0, !0));
		}), i(() => A.frequency, (e) => {
			e === "days" && (!A.frequency_interval_days || A.frequency_interval_days < 1 || A.frequency_interval_days > 3650) && (A.frequency_interval_days = D.value?.default_frequency_interval_days ?? 30);
		}), i(() => [
			A.frequency,
			A.frequency_interval_days,
			A.first_due_date
		], () => {
			O.value || A.schedule_type !== "manual" || _e(k.value, !0);
		}), i(() => [
			A.down_payment_amount,
			A.interest_type,
			A.interest_rate,
			A.interest_amount,
			V.value
		], () => {
			O.value || A.schedule_type !== "manual" || !k.value || _e(!0);
		}), (e, t) => {
			let n = v("BaseBreadcrumbItem"), r = v("BaseBreadcrumb"), i = v("BasePageHeader"), a = v("BaseErrorAlert"), o = v("BaseInput"), s = v("BaseInputGroup"), c = v("BaseInputGrid"), D = v("BaseRadio"), O = v("BaseSelectInput"), k = v("BaseFormatMoney"), M = v("BaseButton"), P = v("router-link"), z = v("BaseCard"), ee = v("BaseSpinner"), B = v("BasePage");
			return l(), b(B, { class: "mx-auto w-full max-w-5xl" }, {
				default: y(() => [
					f(i, { title: "Edit Payment Plan" }, {
						default: y(() => [f(r, null, {
							default: y(() => [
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
					E.value ? (l(), b(a, {
						key: 0,
						class: "mt-5",
						errors: [E.value]
					}, null, 8, ["errors"])) : _("", !0),
					C.value ? (l(), b(z, {
						key: 1,
						class: "mt-5"
					}, {
						header: y(() => [d("h2", Wn, [p(m(C.value.reference) + " ", 1), d("span", Gn, "(" + m(C.value.status) + ")", 1)])]),
						footer: y(() => [d("div", xr, [f(P, { to: `/admin/modules/payment-plan/${g.value}` }, {
							default: y(() => [f(M, { variant: "white" }, {
								default: y(() => [...t[31] ||= [p("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (l(), b(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: ye
						}, {
							default: y(() => [...t[32] ||= [p(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : _("", !0)])]),
						default: y(() => [d("div", Kn, [
							C.value.actions.edit ? _("", !0) : (l(), u("div", qn, " This plan cannot be modified because its state or financial history is locked. ")),
							f(s, {
								label: "Reference",
								required: ""
							}, {
								default: y(() => [f(o, {
									modelValue: A.reference,
									"onUpdate:modelValue": t[0] ||= (e) => A.reference = e,
									disabled: !C.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							C.value.actions.edit ? (l(), b(c, { key: 1 }, {
								default: y(() => [
									f(s, { label: "Original amount" }, {
										default: y(() => [f(o, {
											"model-value": le(A.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, { label: "Already paid on source invoice" }, {
										default: y(() => [f(o, {
											"model-value": le(N.value),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, {
										label: "Additional down payment",
										required: ""
									}, {
										default: y(() => [f(o, {
											modelValue: A.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => A.down_payment_amount = e,
											type: "number",
											min: "0",
											max: T(Q)(L.value, F.value),
											step: T($)(F.value)
										}, null, 8, [
											"modelValue",
											"max",
											"step"
										])]),
										_: 1
									})
								]),
								_: 1
							})) : _("", !0),
							C.value.actions.edit ? (l(), u("section", Jn, [
								t[18] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								X.value.includes("none") ? (l(), b(D, {
									key: 0,
									id: "edit-interest-none",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : _("", !0),
								d("div", Yn, [X.value.includes("percentage") ? (l(), b(D, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : _("", !0), A.interest_type === "percentage" ? (l(), b(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: y(() => [f(o, {
										modelValue: A.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => A.interest_rate = e,
										type: "number",
										min: "0",
										max: ie.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : _("", !0)]),
								d("div", Xn, [X.value.includes("fixed") ? (l(), b(D, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : _("", !0), A.interest_type === "fixed" ? (l(), b(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: y(() => [f(o, {
										modelValue: A.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => A.interest_amount = e,
										type: "number",
										min: "0",
										step: T($)(F.value)
									}, null, 8, ["modelValue", "step"])]),
									_: 1
								})) : _("", !0)])
							])) : _("", !0),
							C.value.actions.edit ? (l(), u("section", Zn, [
								t[30] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								f(s, { label: "Invoice relationship" }, {
									default: y(() => [f(O, {
										modelValue: A.invoice_generation_mode,
										"onUpdate:modelValue": t[7] ||= (e) => A.invoice_generation_mode = e,
										options: re.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								Y.value.includes("automatic") ? (l(), b(D, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[8] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : _("", !0),
								A.schedule_type === "automatic" ? (l(), u("div", Qn, [f(c, null, {
									default: y(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: y(() => [f(o, {
												modelValue: A.installment_count,
												"onUpdate:modelValue": t[9] ||= (e) => A.installment_count = e,
												type: "number",
												min: "1",
												max: oe.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										f(s, {
											label: "Frequency",
											required: ""
										}, {
											default: y(() => [f(O, {
												modelValue: A.frequency,
												"onUpdate:modelValue": t[10] ||= (e) => A.frequency = e,
												options: J.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										A.frequency === "days" ? (l(), b(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: y(() => [f(o, {
												modelValue: A.frequency_interval_days,
												"onUpdate:modelValue": t[11] ||= (e) => A.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : _("", !0),
										f(s, {
											label: "First due date",
											required: ""
										}, {
											default: y(() => [f(o, {
												modelValue: A.first_due_date,
												"onUpdate:modelValue": t[12] ||= (e) => A.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", $n, [
									d("div", er, [t[19] ||= d("span", { class: "text-body" }, "Principal", -1), f(k, {
										amount: L.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", tr, [t[20] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(k, {
										amount: N.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", nr, [t[21] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(k, {
										amount: I.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", rr, [t[22] ||= d("span", { class: "text-body" }, "Interest", -1), f(k, {
										amount: R.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ir, [t[23] ||= d("span", { class: "font-medium text-heading" }, "Financed total", -1), f(k, {
										amount: V.value,
										currency: F.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									d("div", ar, [t[24] ||= d("span", { class: "text-body" }, "Frequency", -1), d("span", or, m(A.frequency === "days" ? `Every ${A.frequency_interval_days} days` : A.frequency), 1)]),
									d("div", sr, [t[25] ||= d("span", { class: "text-body" }, "Approximate installment", -1), f(k, {
										amount: W.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : _("", !0),
								Y.value.includes("manual") ? (l(), b(D, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[13] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : _("", !0),
								A.schedule_type === "manual" ? (l(), u("div", cr, [
									f(c, null, {
										default: y(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: y(() => [f(o, {
													modelValue: A.installment_count,
													"onUpdate:modelValue": t[14] ||= (e) => A.installment_count = e,
													type: "number",
													min: "1",
													max: oe.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											f(s, {
												label: "Frequency",
												required: ""
											}, {
												default: y(() => [f(O, {
													modelValue: A.frequency,
													"onUpdate:modelValue": t[15] ||= (e) => A.frequency = e,
													options: J.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											A.frequency === "days" ? (l(), b(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: y(() => [f(o, {
													modelValue: A.frequency_interval_days,
													"onUpdate:modelValue": t[16] ||= (e) => A.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : _("", !0),
											f(s, {
												label: "First due date",
												required: ""
											}, {
												default: y(() => [f(o, {
													modelValue: A.first_due_date,
													"onUpdate:modelValue": t[17] ||= (e) => A.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									d("div", lr, [d("table", ur, [t[26] ||= d("thead", { class: "bg-surface-secondary" }, [d("tr", null, [
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										d("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), d("tbody", dr, [(l(!0), u(S, null, x(j.value, (e, t) => (l(), u("tr", { key: t }, [
										d("td", fr, m(t + 1), 1),
										d("td", pr, [f(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										d("td", mr, [f(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, ve],
											type: "number",
											min: T($)(F.value),
											max: he(t),
											step: T($)(F.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", hr, [
										d("div", gr, [t[27] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(k, {
											amount: H.value,
											currency: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", _r, [t[28] ||= d("span", { class: "text-body" }, "Financed total", -1), f(k, {
											amount: V.value,
											currency: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", vr, [t[29] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(k, {
											amount: Math.max(0, U.value),
											currency: F.value,
											class: h(["font-semibold", U.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										H.value > V.value ? (l(), u("p", yr, " Manual schedule total cannot exceed the financed total. ")) : H.value < V.value ? (l(), u("p", br, " Manual schedule total must equal the financed total before saving. ")) : _("", !0)
									])
								])) : _("", !0)
							])) : _("", !0)
						])]),
						_: 1
					})) : w.value ? (l(), u("div", Sr, [f(ee, { class: "h-8 w-8 text-primary-500" })])) : _("", !0)
				]),
				_: 1
			});
		};
	}
}), wr = { class: "min-w-36" }, Tr = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, Er = {
	key: 1,
	class: "text-xs text-muted"
}, Dr = { class: "min-w-36 text-sm" }, Or = { class: "font-medium text-heading" }, kr = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, Ar = { class: "mt-1 text-xs text-muted" }, jr = { class: "text-xs text-muted" }, Mr = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, Nr = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Pr = /* @__PURE__ */ c({
	__name: "PaymentPlansList",
	setup(e) {
		let r = z(), i = ae(), o = n(""), s = n("ALL"), c = n(!1), x = t(() => i.loading), S = [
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
		function O(e) {
			return {
				draft: "Draft",
				active: "Active",
				partially_paid: "Partially paid",
				expired: "Expired",
				completed: "Completed",
				cancelled: "Cancelled"
			}[e] ?? e;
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
		async function M(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await A(i.pagination.current_page));
		}
		async function N(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await A(i.pagination.current_page));
		}
		function P() {
			o.value = "", s.value = "ALL", A();
		}
		function F() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			A();
		}), (e, t) => {
			let n = v("BaseBreadcrumbItem"), r = v("BaseBreadcrumb"), a = v("BaseIcon"), I = v("BaseButton"), L = v("BasePageHeader"), R = v("BaseInput"), z = v("BaseInputGroup"), ee = v("BaseSelectInput"), B = v("BaseFilterWrapper"), V = v("BaseErrorAlert"), te = v("BaseEmptyPlaceholder"), H = v("router-link"), U = v("BaseFormatMoney"), W = v("BaseDropdownItem"), G = v("BaseDropdown"), ne = v("BaseTable"), K = v("BaseTablePagination"), q = v("BasePage");
			return l(), b(q, null, {
				default: y(() => [
					f(L, { title: "Payment Plans" }, {
						actions: y(() => [f(I, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => c.value = !c.value
						}, {
							left: y((e) => [f(a, {
								name: c.value ? "XMarkIcon" : "FunnelIcon",
								class: h(e.class)
							}, null, 8, ["name", "class"])]),
							default: y(() => [p(" " + m(c.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), f(I, {
							variant: "primary",
							class: "ml-3",
							onClick: F
						}, {
							left: y((e) => [f(a, {
								name: "PlusIcon",
								class: h(e.class)
							}, null, 8, ["class"])]),
							default: y(() => [t[5] ||= p(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						default: y(() => [f(r, null, {
							default: y(() => [f(n, {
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
					f(B, {
						show: c.value,
						class: "mt-5",
						onClear: P
					}, {
						default: y(() => [f(z, { label: "Search" }, {
							default: y(() => [f(R, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= w((e) => A(), ["enter"])
							}, {
								left: y((e) => [f(a, {
									name: "MagnifyingGlassIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), f(z, { label: "Status" }, {
							default: y(() => [f(ee, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => A()],
								options: S,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					T(i).error ? (l(), b(V, {
						key: 0,
						class: "mt-5",
						errors: [T(i).error]
					}, null, 8, ["errors"])) : _("", !0),
					!x.value && !C.value.length ? (l(), b(te, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: y(() => [f(I, {
							variant: "primary-outline",
							onClick: F
						}, {
							left: y((e) => [f(a, {
								name: "PlusIcon",
								class: h(e.class)
							}, null, 8, ["class"])]),
							default: y(() => [t[6] ||= p(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (l(), b(ne, {
						key: 2,
						data: C.value,
						columns: D,
						loading: x.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": y(({ row: e }) => [f(H, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: y(() => [p(m(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": y(({ row: e }) => [p(m(e.data.customer_name), 1)]),
						"cell-invoice_number": y(({ row: e }) => [f(H, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: y(() => [p(m(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financial_summary": y(({ row: e }) => [d("div", wr, [
							f(U, {
								amount: e.data.financed_total,
								currency: e.data.original_invoice.currency,
								class: "font-medium text-heading"
							}, null, 8, ["amount", "currency"]),
							t[9] ||= d("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (l(), u("p", Tr, [t[7] ||= p(" Source paid: ", -1), f(U, {
								amount: e.data.already_paid_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : _("", !0),
							e.data.down_payment_amount > 0 ? (l(), u("p", Er, [t[8] ||= p(" Extra down payment: ", -1), f(U, {
								amount: e.data.down_payment_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : _("", !0)
						])]),
						"cell-installment_summary": y(({ row: e }) => [d("div", Dr, [
							d("p", Or, m(e.data.installment_progress.paid) + " / " + m(e.data.installment_progress.total) + " paid ", 1),
							d("div", kr, [d("div", {
								class: "h-full bg-primary-500 transition-all",
								style: g({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							d("p", Ar, [t[10] ||= p(" Paid: ", -1), f(U, {
								amount: e.data.financial_progress.paid,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])]),
							d("p", jr, [t[11] ||= p(" Balance: ", -1), f(U, {
								amount: e.data.financial_progress.outstanding,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])
						])]),
						"cell-status_badge": y(({ row: e }) => [e.data.reconciliation.requires_review ? (l(), u("span", Mr, " Review required ")) : (l(), u("span", {
							key: 1,
							class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)])
						}, m(O(e.data.state)), 3))]),
						"cell-actions": y(({ row: e }) => [f(G, { label: `Actions for ${e.data.reference}` }, {
							activator: y(() => [d("span", Nr, [f(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: y(() => [
								f(W, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: y(() => [f(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[12] ||= p(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (l(), b(W, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: y(() => [f(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[13] ||= p(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : _("", !0),
								e.data.actions.confirm ? (l(), b(W, {
									key: 1,
									onClick: (t) => j(e.data)
								}, {
									default: y(() => [f(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[14] ||= p(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : _("", !0),
								e.data.actions.cancel ? (l(), b(W, {
									key: 2,
									onClick: (t) => M(e.data)
								}, {
									default: y(() => [f(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[15] ||= p(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : _("", !0),
								e.data.actions.delete ? (l(), b(W, {
									key: 3,
									onClick: (t) => N(e.data)
								}, {
									default: y(() => [f(a, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[16] ||= p(" Delete Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : _("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					E.value.totalPages > 1 ? (l(), b(K, {
						key: 3,
						pagination: E.value,
						onPageChange: A
					}, null, 8, ["pagination"])) : _("", !0)
				]),
				_: 1
			});
		};
	}
}), Fr = { class: "space-y-6" }, Ir = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Lr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Rr = { class: "space-y-4" }, zr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Br = { class: "grid gap-4 md:grid-cols-2" }, Vr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Hr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ur = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Wr = { class: "space-y-5" }, Gr = { class: "flex flex-wrap gap-4" }, Kr = { class: "flex flex-wrap gap-4" }, qr = { class: "flex flex-wrap gap-4" }, Jr = { class: "flex flex-wrap gap-4" }, Yr = { class: "flex flex-wrap gap-4" }, Xr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Zr = { class: "rounded-lg border border-line-light p-4" }, Qr = { class: "flex items-center justify-between gap-4" }, $r = { class: "space-y-4" }, ei = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ti = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ni = { class: "rounded-lg border border-line-light p-4 space-y-4" }, ri = { class: "flex items-center justify-between gap-4" }, ii = { class: "text-sm text-muted" }, ai = { class: "flex flex-wrap gap-4" }, oi = { class: "rounded-lg border border-line-light p-4 space-y-4" }, si = { class: "flex items-center justify-between gap-4" }, ci = { class: "flex flex-wrap gap-4" }, li = { class: "flex flex-wrap gap-4" }, ui = { class: "rounded-lg border border-line-light p-4 space-y-4" }, di = { class: "flex items-center justify-between gap-4" }, fi = { class: "flex flex-wrap gap-4" }, pi = { class: "flex flex-wrap gap-4" }, mi = { class: "space-y-4" }, hi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, gi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, _i = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, vi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, yi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, bi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, xi = { class: "flex justify-end" }, Si = /* @__PURE__ */ c({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), c = n(!1), h = r({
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
		}), g = [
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
		], w = [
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
		], E = t(() => g.filter((e) => h.allowed_frequencies.includes(e.id)));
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
				let e = await K.getSettings();
				Object.assign(h, e), P(e), te().catch(() => void 0);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function M() {
			o.value = !0, c.value = !1, s.value = null;
			try {
				let e = await K.updateSettings({ ...h });
				Object.assign(h, e), P(e), c.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(j), (e, t) => {
			let n = v("BaseErrorAlert"), r = v("BaseSwitch"), a = v("BaseCard"), j = v("BaseSelectInput"), N = v("BaseInputGroup"), P = v("BaseInput"), F = v("BaseInputGrid"), I = v("BaseCheckbox"), L = v("BaseTextarea"), R = v("BaseButton");
			return l(), u("div", Fr, [
				t[87] ||= d("div", null, [d("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), d("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (l(), b(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : _("", !0),
				c.value ? (l(), u("div", Ir, " Payment Plan settings were updated. ")) : _("", !0),
				i.value ? (l(), u("div", Lr, " Loading settings... ")) : (l(), u("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: C(M, ["prevent"])
				}, [
					f(a, null, {
						header: y(() => [...t[64] ||= [d("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: y(() => [d("div", Rr, [d("div", zr, [t[65] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), d("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), f(r, {
							modelValue: h.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => h.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), d("div", Br, [d("div", Vr, [t[66] ||= d("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), f(r, {
							modelValue: h.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => h.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), d("div", Hr, [t[67] ||= d("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), f(r, {
							modelValue: h.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => h.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					f(a, null, {
						header: y(() => [...t[68] ||= [d("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
						default: y(() => [f(F, null, {
							default: y(() => [
								f(N, { label: "Invoice relationship" }, {
									default: y(() => [f(j, {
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
									default: y(() => [f(j, {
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
									default: y(() => [f(j, {
										modelValue: h.default_frequency,
										"onUpdate:modelValue": t[5] ||= (e) => h.default_frequency = e,
										options: E.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								h.default_frequency === "days" ? (l(), b(N, {
									key: 0,
									label: "Days between installments"
								}, {
									default: y(() => [f(P, {
										modelValue: h.default_frequency_interval_days,
										"onUpdate:modelValue": t[6] ||= (e) => h.default_frequency_interval_days = e,
										type: "number",
										min: "1",
										max: "3650",
										step: "1"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : _("", !0),
								f(N, { label: "Default installment count" }, {
									default: y(() => [f(P, {
										modelValue: h.default_installment_count,
										"onUpdate:modelValue": t[7] ||= (e) => h.default_installment_count = e,
										type: "number",
										min: "1",
										max: h.maximum_installment_count
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								}),
								f(N, { label: "First due date" }, {
									default: y(() => [f(j, {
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
								h.default_first_due_date_rule.includes("days_after") ? (l(), b(N, {
									key: 1,
									label: "Number of days"
								}, {
									default: y(() => [f(P, {
										modelValue: h.default_first_due_date_days,
										"onUpdate:modelValue": t[9] ||= (e) => h.default_first_due_date_days = e,
										type: "number",
										min: "0"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : _("", !0),
								f(N, { label: "Generated invoice status" }, {
									default: y(() => [f(j, {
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
						}), d("div", Ur, [t[69] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), d("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), f(r, {
							modelValue: h.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[11] ||= (e) => h.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					f(a, null, {
						header: y(() => [...t[70] ||= [d("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: y(() => [d("div", Wr, [
							f(N, { label: "Allowed schedule modes" }, {
								default: y(() => [d("div", Gr, [f(I, {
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
								default: y(() => [d("div", Kr, [f(I, {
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
								default: y(() => [d("div", qr, [(l(), u(S, null, x(w, (e) => f(I, {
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
								default: y(() => [d("div", Jr, [(l(), u(S, null, x(g, (e) => f(I, {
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
								default: y(() => [
									f(N, { label: "Maximum installments" }, {
										default: y(() => [f(P, {
											modelValue: h.maximum_installment_count,
											"onUpdate:modelValue": t[16] ||= (e) => h.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									f(N, { label: "Overdue grace period (days)" }, {
										default: y(() => [f(P, {
											modelValue: h.overdue_grace_period_days,
											"onUpdate:modelValue": t[17] ||= (e) => h.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									f(N, { label: "Minimum initial payment type" }, {
										default: y(() => [f(j, {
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
										default: y(() => [f(P, {
											modelValue: h.minimum_down_payment_value,
											"onUpdate:modelValue": t[19] ||= (e) => h.minimum_down_payment_value = e,
											type: "number",
											min: "0",
											max: h.minimum_down_payment_type === "percentage" ? 100 : void 0,
											step: h.minimum_down_payment_type === "percentage" ? "0.01" : T($)(T(B)())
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
								default: y(() => [d("div", Yr, [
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
								default: y(() => [f(N, { label: "Default interest type" }, {
									default: y(() => [f(j, {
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
									default: y(() => [f(P, {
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
							d("div", Xr, [t[71] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Require initial payment"), d("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), f(r, {
								modelValue: h.require_down_payment,
								"onUpdate:modelValue": t[25] ||= (e) => h.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							d("div", Zr, [d("div", Qr, [t[72] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), d("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), f(r, {
								modelValue: h.enable_overdue_penalties,
								"onUpdate:modelValue": t[26] ||= (e) => h.enable_overdue_penalties = e
							}, null, 8, ["modelValue"])]), h.enable_overdue_penalties ? (l(), b(F, {
								key: 0,
								class: "mt-4"
							}, {
								default: y(() => [
									f(N, { label: "Penalty type" }, {
										default: y(() => [f(j, {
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
									h.overdue_penalty_type === "percentage" ? (l(), b(N, {
										key: 0,
										label: "Penalty percentage"
									}, {
										default: y(() => [f(P, {
											modelValue: h.overdue_penalty_percentage,
											"onUpdate:modelValue": t[28] ||= (e) => h.overdue_penalty_percentage = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : (l(), b(N, {
										key: 1,
										label: "Penalty amount"
									}, {
										default: y(() => [f(P, {
											modelValue: h.overdue_penalty_amount,
											"onUpdate:modelValue": t[29] ||= (e) => h.overdue_penalty_amount = e,
											type: "number",
											min: "0",
											step: T($)(T(B)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})),
									f(N, { label: "Maximum penalty amount per charge (0 = no limit)" }, {
										default: y(() => [f(P, {
											modelValue: h.overdue_penalty_max_amount,
											"onUpdate:modelValue": t[30] ||= (e) => h.overdue_penalty_max_amount = e,
											type: "number",
											min: "0",
											step: T($)(T(B)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									}),
									f(N, { label: "Apply penalty to" }, {
										default: y(() => [f(j, {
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
										default: y(() => [f(j, {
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
										default: y(() => [f(j, {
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
							})) : _("", !0)])
						])]),
						_: 1
					}),
					f(a, null, {
						header: y(() => [...t[73] ||= [d("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
						default: y(() => [d("div", $r, [
							f(N, { label: "Payment Plan reference format" }, {
								default: y(() => [f(P, {
									modelValue: h.payment_plan_reference_format,
									"onUpdate:modelValue": t[34] ||= (e) => h.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							f(N, { label: "Installment invoice reference format" }, {
								default: y(() => [f(P, {
									modelValue: h.installment_invoice_reference_format,
									"onUpdate:modelValue": t[35] ||= (e) => h.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							f(N, { label: "Generated invoice item name" }, {
								default: y(() => [f(L, {
									modelValue: h.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[36] ||= (e) => h.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							f(F, null, {
								default: y(() => [
									f(N, { label: "Template source" }, {
										default: y(() => [f(j, {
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
										default: y(() => [f(j, {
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
										default: y(() => [f(P, {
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
							d("div", ei, [t[74] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), d("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), f(r, {
								modelValue: h.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[40] ||= (e) => h.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							d("div", ti, [t[75] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Email generated invoices"), d("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), f(r, {
								modelValue: h.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[41] ||= (e) => h.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d("div", ni, [d("div", ri, [d("div", null, [t[76] ||= d("div", { class: "font-medium text-heading" }, "Notify for penalty invoices", -1), d("div", ii, m(h.penalty_invoice_status === "draft" ? "Delivery starts when the draft is released." : "Notify when a penalty invoice is issued."), 1)]), f(r, {
								modelValue: h.penalty_invoice_auto_email,
								"onUpdate:modelValue": t[42] ||= (e) => h.penalty_invoice_auto_email = e
							}, null, 8, ["modelValue"])]), h.penalty_invoice_auto_email ? (l(), b(F, { key: 0 }, {
								default: y(() => [f(N, { label: "Recipients" }, {
									default: y(() => [d("div", ai, [f(I, {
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
									default: y(() => [f(I, {
										modelValue: h.penalty_invoice_attach_pdf,
										"onUpdate:modelValue": t[45] ||= (e) => h.penalty_invoice_attach_pdf = e,
										label: "Attach PDF to customer email"
									}, null, 8, ["modelValue"])]),
									_: 1
								})]),
								_: 1
							})) : _("", !0)]),
							f(N, { label: "Generated invoice notes" }, {
								default: y(() => [f(L, {
									modelValue: h.generated_invoice_notes_template,
									"onUpdate:modelValue": t[46] ||= (e) => h.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d("div", oi, [d("div", si, [t[77] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Before installment due date"), d("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), f(r, {
								modelValue: h.notify_before_installment_due,
								"onUpdate:modelValue": t[47] ||= (e) => h.notify_before_installment_due = e
							}, null, 8, ["modelValue"])]), h.notify_before_installment_due ? (l(), b(F, { key: 0 }, {
								default: y(() => [
									f(N, { label: "Days before due date" }, {
										default: y(() => [f(P, {
											modelValue: h.notify_before_installment_due_days,
											"onUpdate:modelValue": t[48] ||= (e) => h.notify_before_installment_due_days = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									f(N, { label: "Recipients" }, {
										default: y(() => [d("div", ci, [f(I, {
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
										default: y(() => [d("div", li, [f(I, {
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
							})) : _("", !0)]),
							d("div", ui, [d("div", di, [t[78] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), d("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), f(r, {
								modelValue: h.notify_when_installment_invoice_generated,
								"onUpdate:modelValue": t[53] ||= (e) => h.notify_when_installment_invoice_generated = e
							}, null, 8, ["modelValue"])]), h.notify_when_installment_invoice_generated ? (l(), b(F, { key: 0 }, {
								default: y(() => [f(N, { label: "Recipients" }, {
									default: y(() => [d("div", fi, [f(I, {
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
									default: y(() => [d("div", pi, [f(I, {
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
							})) : _("", !0)])
						])]),
						_: 1
					}),
					f(a, null, {
						header: y(() => [...t[79] ||= [d("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
						default: y(() => [d("div", mi, [
							d("div", hi, [t[80] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show Payment Plans"), d("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), f(r, {
								modelValue: h.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[58] ||= (e) => h.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							d("div", gi, [t[81] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show future installments"), d("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), f(r, {
								modelValue: h.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[59] ||= (e) => h.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							d("div", _i, [t[82] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), d("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), f(r, {
								modelValue: h.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[60] ||= (e) => h.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d("div", vi, [t[83] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), d("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), f(r, {
								modelValue: h.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[61] ||= (e) => h.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])]),
							d("div", yi, [t[84] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow editing active plans"), d("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), f(r, {
								modelValue: h.allow_editing_active_plans,
								"onUpdate:modelValue": t[62] ||= (e) => h.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							d("div", bi, [t[85] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), d("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), f(r, {
								modelValue: h.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[63] ||= (e) => h.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					d("div", xi, [f(R, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: y(() => [...t[86] ||= [p("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function Ci(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: E(Si),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: E(Pr),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: E(ht),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: E(Un),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: E(Cr),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var wi = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Ti = { class: "flex flex-wrap items-start justify-between gap-3" }, Ei = { class: "text-base font-semibold text-heading" }, Di = { class: "mt-1 text-sm text-subtle" }, Oi = {
	key: 1,
	class: "text-right text-sm"
}, ki = { class: "font-semibold text-heading" }, Ai = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, ji = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Mi = { class: "font-semibold text-heading" }, Ni = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Pi = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Fi = { class: "flex flex-wrap items-center justify-between gap-3" }, Ii = { class: "flex flex-wrap items-center gap-5" }, Li = { class: "mt-4 max-w-md" }, Ri = { class: "mt-4" }, zi = {
	key: 0,
	class: "grid gap-3 md:grid-cols-4"
}, Bi = {
	key: 1,
	class: "space-y-3"
}, Vi = { class: "grid gap-3 md:grid-cols-4" }, Hi = { class: "overflow-x-auto rounded-lg border border-line-default" }, Ui = { class: "min-w-full divide-y divide-line-light text-sm" }, Wi = { class: "divide-y divide-line-light" }, Gi = { class: "w-12 px-3 py-2 text-body" }, Ki = { class: "min-w-44 px-3 py-2" }, qi = { class: "min-w-44 px-3 py-2" }, Ji = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Yi = { class: "ms-2 font-semibold text-heading" }, Xi = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Zi = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Qi = { class: "grid gap-2 text-sm sm:grid-cols-3" }, $i = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ea = { class: "font-semibold text-heading" }, ta = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, na = { class: "font-semibold text-heading" }, ra = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ia = { class: "text-subtle" }, aa = { class: "font-semibold text-heading" }, oa = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlan",
	props: {
		context: {},
		showToggle: { type: Boolean }
	},
	setup(e) {
		let n = e, r = M, o = [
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
			let e = F()?.allowed_frequencies;
			return e?.length ? o.filter((t) => e.includes(t.id)) : o;
		}), p = t(() => {
			let e = F()?.allowed_invoice_relationship_modes, t = [{
				id: "child",
				label: "Child invoice of parent"
			}, {
				id: "independent",
				label: "Independent invoice"
			}];
			return e?.length ? t.filter((t) => e.includes(t.id)) : t;
		}), g = t(() => F()?.maximum_interest_percentage ?? 100), C = t(() => F()?.maximum_installment_count ?? 36), w = t(() => n.context.currency()), E = t(() => {
			let e = F();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(j.value * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, w.value) : 0;
		}), D = [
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
		], O = t(() => {
			let e = F()?.allowed_interest_types;
			return e?.length ? D.filter((t) => e.includes(t.id)) : D;
		}), k = t(() => F()?.allowed_schedule_modes ?? ["automatic", "manual"]), A = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && F()?.enable_payment_plans === !0 && F()?.show_create_payment_plan_on_invoice_create === !0), j = t(() => Math.max(0, Math.round(n.context.total()))), L = t(() => Math.min(j.value, Z(r.downPaymentAmount, w.value))), R = t(() => Q(E.value, w.value)), z = t(() => Math.max(0, j.value - L.value)), ee = t(() => r.interestType === "percentage" ? Math.round(z.value * U(r.interestRate) / 100) : r.interestType === "fixed" ? Z(r.interestAmount, w.value) : 0), B = t(() => z.value + ee.value), V = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(B.value / e);
		}), te = t(() => r.manualInstallments.reduce((e, t) => e + Z(t.amount, w.value), 0)), H = t(() => B.value - te.value);
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function W(e) {
			return ce(e, w.value);
		}
		function G() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function ne(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function q(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), r.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(r.frequencyIntervalDays) || 1)), ne(t));
		}
		function J() {
			let e = G(), t = Math.floor(B.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? B.value - n : t;
				r.amount = Q(Math.max(0, a), w.value), n += a;
			});
		}
		function re(e = !1, t = !0) {
			let n = G();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: q(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = q(t);
			}), t && J();
		}
		function Y(e) {
			let t = Z(r.manualInstallments[e]?.amount ?? 0, w.value), n = te.value - t;
			return Q(Math.max(0, B.value - n), w.value);
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && re(!1, F()?.auto_distribute_manual_installments === !0);
		}), i(() => [
			r.frequency,
			r.frequencyIntervalDays,
			r.firstDueDate
		], () => {
			r.scheduleType === "manual" && re(!0, !1);
		}), i(B, () => {
			r.scheduleType === "manual" && re(!1, F()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				P(await K.getSettings());
			} catch {}
			N(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (F()?.require_down_payment || E.value > 0) && (r.downPaymentAmount = String(R.value)), r.firstDueDate = I(F(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), s(N), (t, n) => {
			let i = v("BaseSwitch"), a = v("BaseInput"), o = v("BaseInputGroup"), s = v("BaseSelectInput"), E = v("BaseRadio");
			return A.value && (e.showToggle || T(r).enabled) ? (l(), u("section", wi, [d("div", Ti, [d("div", null, [d("h2", Ei, m(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), d("p", Di, m(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (l(), b(i, {
				key: 0,
				modelValue: T(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => T(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (l(), u("div", Oi, [n[18] ||= d("div", { class: "text-subtle" }, "Invoice total", -1), d("div", ki, m(W(j.value)), 1)]))]), T(r).enabled ? (l(), u("div", Ai, [
				e.showToggle ? (l(), u("div", ji, [n[19] ||= d("span", { class: "text-subtle" }, "Invoice total", -1), d("span", Mi, m(W(j.value)), 1)])) : _("", !0),
				d("div", Ni, [
					f(o, { label: "Additional down payment" }, {
						default: y(() => [f(a, {
							modelValue: T(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => T(r).downPaymentAmount = e,
							type: "number",
							min: R.value,
							max: T(Q)(j.value, w.value),
							step: T($)(w.value)
						}, null, 8, [
							"modelValue",
							"min",
							"max",
							"step"
						])]),
						_: 1
					}),
					f(o, { label: "Interest" }, {
						default: y(() => [f(s, {
							modelValue: T(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => T(r).interestType = e,
							options: O.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}),
					T(r).interestType === "percentage" ? (l(), b(o, {
						key: 0,
						label: "Interest rate (%)"
					}, {
						default: y(() => [f(a, {
							modelValue: T(r).interestRate,
							"onUpdate:modelValue": n[3] ||= (e) => T(r).interestRate = e,
							type: "number",
							min: "0",
							max: g.value,
							step: T($)(w.value),
							"inline-addon": "%"
						}, null, 8, [
							"modelValue",
							"max",
							"step"
						])]),
						_: 1
					})) : _("", !0),
					T(r).interestType === "fixed" ? (l(), b(o, {
						key: 1,
						label: "Interest amount"
					}, {
						default: y(() => [f(a, {
							modelValue: T(r).interestAmount,
							"onUpdate:modelValue": n[4] ||= (e) => T(r).interestAmount = e,
							type: "number",
							min: "0",
							step: "0.01"
						}, null, 8, ["modelValue"])]),
						_: 1
					})) : _("", !0)
				]),
				d("div", Pi, [
					d("div", Fi, [n[20] ||= d("div", null, [d("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), d("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), d("div", Ii, [k.value.includes("automatic") ? (l(), b(E, {
						key: 0,
						id: "invoice-create-schedule-automatic",
						modelValue: T(r).scheduleType,
						"onUpdate:modelValue": n[5] ||= (e) => T(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "automatic",
						label: "Automatic"
					}, null, 8, ["modelValue"])) : _("", !0), k.value.includes("manual") ? (l(), b(E, {
						key: 1,
						id: "invoice-create-schedule-manual",
						modelValue: T(r).scheduleType,
						"onUpdate:modelValue": n[6] ||= (e) => T(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "manual",
						label: "Manual"
					}, null, 8, ["modelValue"])) : _("", !0)])]),
					d("div", Li, [f(o, { label: "Invoice relationship" }, {
						default: y(() => [f(s, {
							modelValue: T(r).invoiceGenerationMode,
							"onUpdate:modelValue": n[7] ||= (e) => T(r).invoiceGenerationMode = e,
							options: p.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					})]),
					d("div", Ri, [T(r).scheduleType === "automatic" ? (l(), u("div", zi, [
						f(o, { label: "Installments" }, {
							default: y(() => [f(a, {
								modelValue: T(r).installmentCount,
								"onUpdate:modelValue": n[8] ||= (e) => T(r).installmentCount = e,
								type: "number",
								min: "1",
								max: C.value,
								step: "1"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						f(o, { label: "Frequency" }, {
							default: y(() => [f(s, {
								modelValue: T(r).frequency,
								"onUpdate:modelValue": n[9] ||= (e) => T(r).frequency = e,
								options: c.value,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue", "options"])]),
							_: 1
						}),
						T(r).frequency === "days" ? (l(), b(o, {
							key: 0,
							label: "Days between installments",
							required: ""
						}, {
							default: y(() => [f(a, {
								modelValue: T(r).frequencyIntervalDays,
								"onUpdate:modelValue": n[10] ||= (e) => T(r).frequencyIntervalDays = e,
								type: "number",
								min: "1",
								max: "3650",
								step: "1"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : _("", !0),
						f(o, { label: "First due date" }, {
							default: y(() => [f(a, {
								modelValue: T(r).firstDueDate,
								"onUpdate:modelValue": [n[11] ||= (e) => T(r).firstDueDate = e, n[12] ||= (e) => T(r).firstDueDateTouched = !0],
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					])) : _("", !0), T(r).scheduleType === "manual" ? (l(), u("div", Bi, [
						d("div", Vi, [
							f(o, { label: "Installments" }, {
								default: y(() => [f(a, {
									modelValue: T(r).installmentCount,
									"onUpdate:modelValue": n[13] ||= (e) => T(r).installmentCount = e,
									type: "number",
									min: "1",
									max: C.value,
									step: "1"
								}, null, 8, ["modelValue", "max"])]),
								_: 1
							}),
							f(o, { label: "Frequency" }, {
								default: y(() => [f(s, {
									modelValue: T(r).frequency,
									"onUpdate:modelValue": n[14] ||= (e) => T(r).frequency = e,
									options: c.value,
									"value-prop": "id",
									"label-key": "label"
								}, null, 8, ["modelValue", "options"])]),
								_: 1
							}),
							T(r).frequency === "days" ? (l(), b(o, {
								key: 0,
								label: "Days between installments",
								required: ""
							}, {
								default: y(() => [f(a, {
									modelValue: T(r).frequencyIntervalDays,
									"onUpdate:modelValue": n[15] ||= (e) => T(r).frequencyIntervalDays = e,
									type: "number",
									min: "1",
									max: "3650",
									step: "1"
								}, null, 8, ["modelValue"])]),
								_: 1
							})) : _("", !0),
							f(o, { label: "First due date" }, {
								default: y(() => [f(a, {
									modelValue: T(r).firstDueDate,
									"onUpdate:modelValue": [n[16] ||= (e) => T(r).firstDueDate = e, n[17] ||= (e) => T(r).firstDueDateTouched = !0],
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						]),
						d("div", Hi, [d("table", Ui, [n[21] ||= d("thead", { class: "bg-surface-secondary text-left text-muted" }, [d("tr", null, [
							d("th", { class: "px-3 py-2 font-medium" }, "#"),
							d("th", { class: "px-3 py-2 font-medium" }, "Date"),
							d("th", { class: "px-3 py-2 font-medium" }, "Amount")
						])], -1), d("tbody", Wi, [(l(!0), u(S, null, x(T(r).manualInstallments, (e, t) => (l(), u("tr", { key: t }, [
							d("td", Gi, m(t + 1), 1),
							d("td", Ki, [f(a, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							d("td", qi, [f(a, {
								modelValue: e.amount,
								"onUpdate:modelValue": (t) => e.amount = t,
								type: "number",
								min: T($)(w.value),
								max: Y(t),
								step: T($)(w.value)
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"min",
								"max",
								"step"
							])])
						]))), 128))])])]),
						d("div", Ji, [d("div", null, [n[22] ||= d("span", { class: "text-subtle" }, "Allocated:", -1), d("span", Yi, m(W(te.value)), 1)]), d("div", null, [n[23] ||= d("span", { class: "text-subtle" }, "Remaining:", -1), d("span", { class: h(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, m(W(Math.abs(H.value))), 3)])]),
						H.value > 0 ? (l(), u("p", Xi, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (l(), u("p", Zi, " Manual installment amounts cannot exceed the financed total. ")) : _("", !0)
					])) : _("", !0)])
				]),
				d("div", Qi, [
					d("div", $i, [n[24] ||= d("div", { class: "text-subtle" }, "Financed amount", -1), d("div", ea, m(W(z.value)), 1)]),
					d("div", ta, [n[25] ||= d("div", { class: "text-subtle" }, "Interest amount", -1), d("div", na, m(W(ee.value)), 1)]),
					d("div", ra, [d("div", ia, m(T(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), d("div", aa, m(W(T(r).scheduleType === "automatic" ? V.value : te.value)), 1)])
				])
			])) : _("", !0)])) : _("", !0);
		};
	}
}), sa = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, ca = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && F()?.enable_payment_plans === !0 && F()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (M.enabled = !1);
		}), (e, t) => {
			let n = v("BaseSwitch");
			return r.value ? (l(), u("label", sa, [f(n, {
				modelValue: T(M).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => T(M).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= d("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : _("", !0);
		};
	}
}), la = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			return s.value && o.value.length === 0 && e !== null && r.context.can("payment-plan:create") && F()?.enable_payment_plans === !0 && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function u(e) {
			s.value = !1;
			try {
				o.value = (await K.byInvoice(e)).data;
			} catch {
				o.value = [];
			} finally {
				s.value = !0;
			}
		}
		return i(() => a.value?.id, (e) => {
			e ? u(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = v("BaseIcon"), r = v("BaseButton"), i = v("router-link");
			return c.value ? (l(), b(i, {
				key: 0,
				to: `/admin/modules/payment-plan/create?invoice=${a.value?.id}`,
				class: "inline-flex rounded-lg"
			}, {
				default: y(() => [f(r, {
					tag: "span",
					variant: "primary-outline"
				}, {
					left: y((e) => [f(n, {
						name: "CalendarDaysIcon",
						class: h(e.class)
					}, null, 8, ["class"])]),
					default: y(() => [t[0] ||= p(" Create Payment Plan ", -1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["to"])) : _("", !0);
		};
	}
}), ua = { class: "flex flex-wrap items-center justify-between gap-3" }, da = { class: "divide-y divide-line-light" }, fa = { class: "mt-1 text-xs text-muted" }, pa = { class: "flex items-center gap-2" }, ma = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create") || F()?.enable_payment_plans !== !0 || F()?.show_payment_plan_panel_on_invoice_detail !== !0) return !1;
			let t = o.value.some((t) => t.original_invoice.id === e.id);
			return e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null && !t;
		});
		async function h(e) {
			try {
				o.value = (await K.byInvoice(e)).data, s.value = !0;
			} catch {
				o.value = [];
			}
		}
		function g() {
			return a.value?.currency ?? a.value?.customer?.currency ?? null;
		}
		return i(() => a.value?.id, (e) => {
			e ? h(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = v("BaseButton"), r = v("router-link"), i = v("BaseFormatMoney"), s = v("BaseCard");
			return T(F)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (c.value || o.value.length) ? (l(), b(s, { key: 0 }, {
				header: y(() => [d("div", ua, [t[1] ||= d("div", null, [d("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), d("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), c.value ? (l(), b(r, {
					key: 0,
					to: `/admin/modules/payment-plan/create?invoice=${a.value.id}`,
					class: "inline-flex rounded-lg"
				}, {
					default: y(() => [f(n, {
						tag: "span",
						variant: "primary-outline"
					}, {
						default: y(() => [...t[0] ||= [p(" Create Payment Plan ", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["to"])) : _("", !0)])]),
				default: y(() => [d("div", da, [(l(!0), u(S, null, x(o.value, (e) => (l(), u("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [d("div", null, [f(r, {
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: y(() => [p(m(e.reference), 1)]),
					_: 2
				}, 1032, ["to"]), d("div", fa, m(e.status) + " · " + m(e.installment_progress.paid) + " / " + m(e.installment_progress.total) + " installments ", 1)]), d("div", pa, [f(i, {
					amount: e.financed_total,
					currency: g(),
					class: "font-medium text-heading"
				}, null, 8, ["amount", "currency"]), e.actions.edit ? (l(), b(r, {
					key: 0,
					to: `/admin/modules/payment-plan/${e.id}/edit`,
					class: "text-sm font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: y(() => [...t[2] ||= [p(" Edit ", -1)]]),
					_: 1
				}, 8, ["to"])) : _("", !0)])]))), 128))])]),
				_: 1
			})) : _("", !0);
		};
	}
}), ha = /* @__PURE__ */ c({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n([]), o = t(() => r.context.invoice()), s = t(() => i.value[0] ?? null), c = t(() => {
			let e = o.value;
			return s.value === null && e !== null && r.context.can("payment-plan:create") && F()?.enable_payment_plans === !0 && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function d() {
			let e = o.value;
			if (!(!e || !r.context.can("payment-plan:view"))) try {
				i.value = (await K.byInvoice(e.id)).data;
			} catch {
				i.value = [];
			}
		}
		return a(() => {
			d();
		}), (e, t) => {
			let n = v("BaseIcon"), r = v("BaseDropdownItem");
			return l(), u(S, null, [s.value?.actions.view ? (l(), b(r, {
				key: 0,
				to: `/admin/modules/payment-plan/${s.value.id}`
			}, {
				default: y(() => [f(n, {
					name: "EyeIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[0] ||= p(" View Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : _("", !0), s.value?.actions.edit ? (l(), b(r, {
				key: 1,
				to: `/admin/modules/payment-plan/${s.value.id}/edit`
			}, {
				default: y(() => [f(n, {
					name: "PencilIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[1] ||= p(" Edit Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : c.value ? (l(), b(r, {
				key: 2,
				to: `/admin/modules/payment-plan/create?invoice=${o.value?.id}`
			}, {
				default: y(() => [f(n, {
					name: "CalendarDaysIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[2] ||= p(" Create Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : _("", !0)], 64);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/integrations/invoices.ts
function ga(e) {
	e.registerCreateAction?.({
		id: "payment-plan.create",
		label: "New Payment Plan",
		icon: "DocumentTextIcon",
		to: "/admin/modules/payment-plan/create",
		ability: "payment-plan:create",
		visible: () => F()?.enable_payment_plans === !0
	}), e.registerInvoiceAction?.({
		id: "payment-plan.invoice-action",
		priority: 80,
		component: ha
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: la
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: ca
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: oa,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!M.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || F()?.enable_payment_plans !== !0 || F()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await K.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Z(M.downPaymentAmount, _a(n))),
					interest_type: M.interestType,
					interest_rate: M.interestType === "percentage" ? Math.round(va(M.interestRate) * 100) : 0,
					interest_amount: M.interestType === "fixed" ? Z(M.interestAmount, _a(n)) : 0,
					schedule_type: M.scheduleType,
					invoice_generation_mode: M.invoiceGenerationMode,
					installment_count: Math.max(1, Math.trunc(Number(M.installmentCount) || 1)),
					frequency: M.frequency,
					frequency_interval_days: M.frequency === "days" ? Math.max(1, Math.trunc(Number(M.frequencyIntervalDays) || 1)) : void 0,
					first_due_date: M.scheduleType === "manual" ? M.manualInstallments[0]?.dueDate ?? M.firstDueDate : M.firstDueDateTouched ? M.firstDueDate : void 0,
					installments: M.scheduleType === "manual" ? M.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Z(e.amount, _a(n))
					})) : void 0
				});
				await z().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", ya(n)), await z().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: ma,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => F()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function _a(e) {
	return e.currency();
}
function va(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function ya(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	L(n.client, t), K.setClient(n.client), n.on?.("company:changing", () => {
		V();
	}), Ci(n), ga(n), K.getSettings().then(P).catch(() => void 0);
});
//#endregion
