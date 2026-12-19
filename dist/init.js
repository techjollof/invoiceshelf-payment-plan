//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onActivated, s = e.onBeforeUnmount, c = e.defineComponent, l = e.openBlock, u = e.createElementBlock, d = e.createElementVNode, f = e.createVNode, p = e.createTextVNode, m = e.toDisplayString, h = e.normalizeClass, ee = e.normalizeStyle, g = e.createCommentVNode, _ = e.resolveComponent;
e.resolveDynamicComponent;
var v = e.withCtx, y = e.createBlock;
e.createSlots;
var te = e.renderList, b = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps;
var x = e.withModifiers, S = e.withKeys;
e.withDirectives, e.vShow;
var C = e.unref;
e.isRef;
var w = e.markRaw, T = null, E = null, D = n(null), O = null, k = n(null), A = r({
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
	firstDueDate: V(),
	firstDueDateTouched: !1,
	manualInstallments: []
});
function j(e, t) {
	let n = F(k.value, e, t);
	Object.assign(A, {
		enabled: !1,
		downPaymentAmount: "0",
		interestType: k.value?.default_interest_type ?? "none",
		interestRate: "0",
		interestAmount: "0",
		scheduleType: k.value?.default_schedule_mode ?? "automatic",
		invoiceGenerationMode: k.value?.default_invoice_relationship ?? "child",
		installmentCount: k.value?.default_installment_count ?? 12,
		frequency: k.value?.default_frequency ?? "monthly",
		frequencyIntervalDays: k.value?.default_frequency_interval_days ?? 30,
		firstDueDate: n,
		firstDueDateTouched: !1,
		manualInstallments: []
	});
}
function M(e) {
	k.value = e;
}
function N() {
	return k.value;
}
function P() {
	return k.value?.global_enabled === !0 && k.value?.enable_payment_plans === !0;
}
function F(e, t, n) {
	let r = e?.default_first_due_date_rule ?? "invoice_due_date", i = Math.max(0, e?.default_first_due_date_days ?? 0);
	if (r === "invoice_due_date" && n) return n.slice(0, 10);
	let a = r === "days_after_invoice_date" && t ? /* @__PURE__ */ new Date(`${t.slice(0, 10)}T00:00:00`) : /* @__PURE__ */ new Date();
	return (r === "days_after_confirmation" || r === "days_after_invoice_date") && a.setDate(a.getDate() + i), H(a);
}
function I(e, t) {
	T = e, E = t, D.value = null, O = null;
}
function L() {
	if (!T) throw Error("Payment Plan runtime has not been initialized.");
	return T;
}
function R() {
	if (!E) throw Error("Payment Plan router has not been initialized.");
	return E;
}
function ne() {
	return R().currentRoute.value;
}
function z() {
	return D.value;
}
function B() {
	D.value = null, O = null;
}
async function re() {
	if (D.value) return D.value;
	if (O) return O;
	let e = L().get("/api/v1/bootstrap").then((t) => (O === e && (D.value = t.data.current_company_currency ?? null), t.data.current_company_currency ?? null)).catch((t) => {
		throw O === e && (O = null), t;
	});
	return O = e, e;
}
function V() {
	let e = /* @__PURE__ */ new Date();
	return e.setMonth(e.getMonth() + 1, 1), H(e);
}
function H(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/services/api.ts
var U = "/api/v1/payment-plans", ie = /* @__PURE__ */ new Map(), W = null, G = {
	client: null,
	setClient(e) {
		this.client = e, ie.clear(), W = null;
	},
	async list(e = {}) {
		let t = this.client ?? L(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${U}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? L()).get(`${U}/${e}`)).data.data;
	},
	async byInvoice(e) {
		let t = ie.get(e);
		if (t) return t;
		let n = (this.client ?? L()).get(`${U}/by-invoice/${e}`).then((e) => e.data).catch((t) => {
			throw ie.delete(e), t;
		});
		return ie.set(e, n), n;
	},
	async searchEligibleInvoices(e = "", t = 20) {
		return (await (this.client ?? L()).get(`${U}/eligible-invoices`, { params: {
			search: e,
			limit: t
		} })).data;
	},
	async getEligibleInvoice(e) {
		return (await (this.client ?? L()).get(`${U}/eligible-invoices/${e}`)).data.data;
	},
	async create(e) {
		let t = await (this.client ?? L()).post(U, e);
		return ie.delete(e.original_invoice_id), t.data.data;
	},
	async update(e, t) {
		return (await (this.client ?? L()).put(`${U}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? L()).post(`${U}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? L()).post(`${U}/${e}/cancel`)).data;
	},
	async delete(e) {
		return (await (this.client ?? L()).delete(`${U}/${e}`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? L()).get(`${U}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? L()).get(`${U}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async deleteInstallment(e, t) {
		return (await (this.client ?? L()).delete(`${U}/${e}/installments/${t}`)).data.data;
	},
	async mergeInstallments(e, t, n) {
		return (await (this.client ?? L()).post(`${U}/${e}/installments/merge`, {
			installment_ids: t,
			due_date: n || void 0
		})).data.data;
	},
	async splitInstallment(e, t, n) {
		return (await (this.client ?? L()).post(`${U}/${e}/installments/${t}/split`, { installments: n })).data.data;
	},
	async rescheduleInstallments(e, t) {
		return (await (this.client ?? L()).put(`${U}/${e}/installments/reschedule`, { installments: t })).data.data;
	},
	async recalculateSchedule(e) {
		return (await (this.client ?? L()).post(`${U}/${e}/installments/recalculate`)).data.data;
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? L()).post(`${U}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? L()).post(`${U}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return W || (W = (this.client ?? L()).get(`${U}/settings`).then((e) => e.data.data).catch((e) => {
			throw W = null, e;
		}), W);
	},
	async updateSettings(e) {
		let t = await (this.client ?? L()).put(`${U}/settings`, e);
		return W = Promise.resolve(t.data.data), t.data.data;
	},
	async getAdministrationSettings() {
		return (await (this.client ?? L()).get(`${U}/administration`)).data.data;
	},
	async updateAdministrationSettings(e) {
		let t = await (this.client ?? L()).put(`${U}/administration`, e);
		return W = null, t.data.data;
	}
}, K = n([]), q = n(null), J = n(null), Y = n(!1), X = n(null), ae = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function oe() {
	let e = t(() => K.value);
	async function n(e = {}) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.list(e);
			K.value = t.data, t.meta && (ae.value = t.meta);
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			Y.value = !1;
		}
	}
	async function i(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.get(e);
			return q.value = t, t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function a(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.create(e);
			return K.value.unshift(t), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function o(e, t) {
		Y.value = !0, X.value = null;
		try {
			let n = await G.update(e, t), r = K.value.findIndex((t) => t.id === e);
			return r !== -1 && (K.value[r] = n), q.value?.id === e && (q.value = n), n;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function s(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.confirm(e), n = K.value.findIndex((t) => t.id === e);
			return n !== -1 && (K.value[n] = t), q.value?.id === e && (q.value = t), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function c(e) {
		Y.value = !0, X.value = null;
		try {
			await G.cancel(e);
			let t = K.value.findIndex((t) => t.id === e);
			t !== -1 && (K.value[t].status = "cancelled"), q.value?.id === e && (q.value.status = "cancelled");
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function l(e) {
		Y.value = !0, X.value = null;
		try {
			await G.delete(e), K.value = K.value.filter((t) => t.id !== e), q.value?.id === e && (q.value = null);
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			Y.value = !1;
		}
	}
	async function u(e) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.getProgress(e);
			return J.value = t, t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			Y.value = !1;
		}
	}
	async function d(e, t) {
		Y.value = !0, X.value = null;
		try {
			let n = await G.generateInvoice(e, t);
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
			let t = await G.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			Y.value = !1;
		}
	}
	function p(e) {
		let t = K.value.findIndex((t) => t.id === e.id);
		t !== -1 && (K.value[t] = e), q.value = e;
	}
	async function m(e, t) {
		Y.value = !0, X.value = null;
		try {
			p(await G.deleteInstallment(e, t));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			Y.value = !1;
		}
	}
	async function h(e, t, n) {
		Y.value = !0, X.value = null;
		try {
			p(await G.mergeInstallments(e, t, n));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			Y.value = !1;
		}
	}
	async function ee(e, t, n) {
		Y.value = !0, X.value = null;
		try {
			p(await G.splitInstallment(e, t, n));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			Y.value = !1;
		}
	}
	async function g(e, t) {
		Y.value = !0, X.value = null;
		try {
			p(await G.rescheduleInstallments(e, t));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			Y.value = !1;
		}
	}
	async function _(e) {
		Y.value = !0, X.value = null;
		try {
			p(await G.recalculateSchedule(e));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			Y.value = !1;
		}
	}
	function v() {
		q.value = null, J.value = null;
	}
	function y() {
		X.value = null;
	}
	return r({
		plans: K,
		currentPlan: q,
		progress: J,
		loading: Y,
		error: X,
		pagination: ae,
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
		splitInstallment: ee,
		rescheduleInstallments: g,
		recalculateSchedule: _,
		clearCurrentPlan: v,
		clearError: y
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/utils/money.ts
function se(e) {
	return Math.max(0, Math.trunc(e?.precision ?? 2));
}
function ce(e) {
	return 10 ** se(e);
}
function Z(e, t) {
	let n = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(n) ? Math.round(n * ce(t)) : 0;
}
function Q(e, t) {
	return (e / ce(t)).toFixed(se(t));
}
function $(e) {
	let t = se(e);
	return t === 0 ? "1" : `0.${"0".repeat(t - 1)}1`;
}
function le(e, t) {
	let n = se(t), r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = Q(e, t).split(".");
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
		let o = R(), s = t(() => ne()), c = oe(), ee = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), x = n(!1), S = n(null), w = n(1), T = r({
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
		}), E = n(null), D = n(null), O = n([]), k = n(null), A = [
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
		], j = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], N = t(() => {
			let e = k.value?.allowed_frequencies;
			return e?.length ? A.filter((t) => e.includes(t.id)) : A;
		}), P = t(() => {
			let e = k.value?.allowed_invoice_relationship_modes;
			return e?.length ? j.filter((t) => e.includes(t.id)) : j;
		}), I = t(() => k.value?.allowed_schedule_modes ?? ["automatic", "manual"]), L = t(() => k.value?.maximum_installment_count ?? 36), z = t(() => k.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), B = t(() => k.value?.maximum_interest_percentage ?? 100), re = t(() => {
			let e = k.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(T.original_amount * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, W.value) : 0;
		}), V = t(() => wt(T.installment_count)), H = t(() => Z(T.down_payment_amount, W.value)), U = t(() => Math.max(0, T.original_amount - (E.value?.due_amount ?? 0))), ie = t(() => U.value > 0), W = t(() => E.value?.currency ?? E.value?.customer?.currency ?? null), K = t(() => E.value?.due_amount ?? 0), q = t(() => T.interest_type === "percentage" ? Math.round(K.value * Number(T.interest_rate || 0) / 100) : T.interest_type === "fixed" ? Z(T.interest_amount, W.value) : 0), J = t(() => K.value + q.value), Y = t(() => O.value.reduce((e, t) => e + Z(t.amount, W.value), 0)), X = t(() => J.value - Y.value);
		function ae(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${Tt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function se(e) {
			let t = (await G.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: ae(e)
			}));
			return E.value && !t.some((e) => e.id === E.value?.id) && t.unshift({
				...E.value,
				label: ae(E.value)
			}), t;
		}
		async function ce(e) {
			if (!e) {
				T.original_invoice_id = null, E.value = null, D.value = null;
				return;
			}
			T.original_invoice_id = e.id, E.value = e, D.value = {
				...e,
				label: ae(e)
			}, T.original_amount = e.total, T.reference = "", T.down_payment_amount = Q((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) > 0 ? 0 : re.value, W.value), T.first_due_date = F(k.value, e.invoice_date, e.due_date), T.schedule_type === "manual" && At(k.value?.auto_distribute_manual_installments === !0);
		}
		function gt() {
			return T.original_invoice_id !== null;
		}
		function _t() {
			let e = Z(T.down_payment_amount, W.value);
			return U.value + e >= re.value && e >= 0 && e <= K.value;
		}
		function vt() {
			return z.value.includes(T.interest_type) ? T.interest_type === "percentage" ? Number(T.interest_rate) >= 0 && Number(T.interest_rate) <= B.value : T.interest_type !== "fixed" || Z(T.interest_amount, W.value) >= 0 : !1;
		}
		function yt() {
			return J.value <= 0 ? !0 : T.schedule_type === "automatic" ? V.value > 0 && V.value <= L.value && !!T.first_due_date && (T.frequency !== "days" || Number.isInteger(Number(T.frequency_interval_days)) && Number(T.frequency_interval_days) >= 1 && Number(T.frequency_interval_days) <= 3650) && (H.value === 0 || H.value === J.value && V.value === 1 || H.value < J.value && V.value > 1) : V.value > 0 && V.value <= L.value && (T.frequency !== "days" || Number.isInteger(Number(T.frequency_interval_days)) && Number(T.frequency_interval_days) >= 1 && Number(T.frequency_interval_days) <= 3650) && O.value.length === V.value && O.value.every((e) => e.due_date && Z(e.amount, W.value) > 0) && Y.value === J.value && (H.value === 0 || Z(O.value[0]?.amount || 0, W.value) === H.value);
		}
		function bt() {
			return gt() && _t() && vt() && yt();
		}
		function xt() {
			w.value < ht && w.value++;
		}
		function St() {
			w.value > 1 && w.value--;
		}
		async function Ct() {
			if (!bt()) {
				S.value = "Please complete all required fields";
				return;
			}
			x.value = !0, S.value = null;
			try {
				let e = T.schedule_type === "manual" && O.value[0]?.due_date || T.first_due_date, t = {
					original_invoice_id: T.original_invoice_id,
					down_payment_amount: Z(T.down_payment_amount, W.value),
					interest_type: T.interest_type,
					interest_rate: T.interest_type === "percentage" ? Math.round(Number(T.interest_rate || 0) * 100) : 0,
					interest_amount: T.interest_type === "fixed" ? Z(T.interest_amount, W.value) : 0,
					schedule_type: T.schedule_type,
					invoice_generation_mode: T.invoice_generation_mode,
					installment_count: V.value,
					frequency: T.frequency,
					frequency_interval_days: T.frequency === "days" ? Math.max(1, Math.trunc(Number(T.frequency_interval_days) || 0)) : void 0,
					first_due_date: e,
					installments: T.schedule_type === "manual" ? O.value.map((e) => ({
						due_date: e.due_date,
						amount: Z(e.amount, W.value)
					})) : void 0
				}, n = await c.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				S.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				x.value = !1;
			}
		}
		function wt(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function Tt(e, t) {
			return le(e, t ?? E.value?.currency ?? E.value?.customer?.currency);
		}
		function Et(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function Dt() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), Et(e);
		}
		function Ot(e) {
			let t = /* @__PURE__ */ new Date(`${T.first_due_date}T00:00:00`);
			return T.frequency === "weekly" && t.setDate(t.getDate() + e * 7), T.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), T.frequency === "monthly" && t.setMonth(t.getMonth() + e), T.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), T.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(T.frequency_interval_days) || 1)), Et(t);
		}
		function kt() {
			let e = V.value;
			if (e === 0) return;
			let t = H.value, n = t > 0 ? e - 1 : e, r = J.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			O.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? J.value - a : i;
				n.amount = Q(o, W.value), r === 0 && t > 0 || (a += o);
			});
		}
		function At(e = !1) {
			let t = V.value;
			for (; O.value.length < t;) O.value.push({
				due_date: Ot(O.value.length),
				amount: "0"
			});
			O.value.splice(t), e && kt();
		}
		async function jt(e, t) {
			await ce(t);
		}
		function Mt(e) {
			let t = Z(O.value[e]?.amount || 0, W.value), n = Y.value - t;
			return Q(Math.max(0, J.value - n), W.value);
		}
		return a(async () => {
			let e = G.getSettings(), t = ee.value === null ? null : G.getEligibleInvoice(ee.value);
			try {
				k.value = await e, M(k.value), T.schedule_type = k.value.default_schedule_mode, T.invoice_generation_mode = k.value.default_invoice_relationship, T.frequency = k.value.default_frequency, T.frequency_interval_days = k.value.default_frequency_interval_days, T.interest_type = k.value.default_interest_type, T.installment_count = Math.min(k.value.default_installment_count, k.value.maximum_installment_count), T.first_due_date = F(k.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await ce(await t);
			} catch (e) {
				S.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => T.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || At(k.value?.auto_distribute_manual_installments === !0);
		}), i(() => T.frequency, (e) => {
			e === "days" && (!T.frequency_interval_days || T.frequency_interval_days < 1) && (T.frequency_interval_days = k.value?.default_frequency_interval_days ?? 30), T.schedule_type === "manual" && At(k.value?.auto_distribute_manual_installments === !0);
		}), i(() => T.frequency_interval_days, () => {
			T.schedule_type === "manual" && T.frequency === "days" && At(k.value?.auto_distribute_manual_installments === !0);
		}), i(() => T.installment_count, () => {
			T.schedule_type === "manual" && At(k.value?.auto_distribute_manual_installments === !0);
		}), i(J, () => {
			T.schedule_type === "manual" && At(k.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), c = _("BaseInput"), k = _("BaseInputGrid"), A = _("BaseFormatMoney"), j = _("BaseRadio"), M = _("BaseSelectInput"), F = _("BaseButton"), R = _("BaseCard"), ne = _("BasePage");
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
					S.value ? (l(), y(a, {
						key: 0,
						errors: [S.value]
					}, null, 8, ["errors"])) : g("", !0),
					f(R, null, {
						header: v(() => [d("div", ue, [d("h2", de, " Step " + m(w.value) + " of " + m(ht), 1), d("div", fe, [(l(), u(b, null, te(ht, (e) => (l(), u(b, { key: e }, [d("span", { class: h(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= w.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, m(e), 3), e < ht ? (l(), u("span", {
							key: 0,
							class: h(["h-1 w-8", e < w.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [d("div", ft, [w.value > 1 ? (l(), y(F, {
							key: 0,
							variant: "white",
							disabled: x.value,
							onClick: St
						}, {
							default: v(() => [...t[48] ||= [p(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), u("span", pt)), d("div", mt, [w.value < ht ? (l(), y(F, {
							key: 0,
							variant: "primary",
							disabled: w.value === 1 && !gt() || w.value === 2 && !_t() || w.value === 3 && !vt() || w.value === 4 && !yt() || x.value,
							onClick: xt
						}, {
							default: v(() => [...t[49] ||= [p(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (l(), y(F, {
							key: 1,
							variant: "primary",
							loading: x.value,
							disabled: !bt(),
							onClick: Ct
						}, {
							default: v(() => [...t[50] ||= [p(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [d("div", pe, [
							w.value === 1 ? (l(), u("section", me, [t[20] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), d("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), f(s, {
								label: "Invoice",
								required: ""
							}, {
								default: v(() => [f(o, {
									modelValue: D.value,
									"onUpdate:modelValue": t[0] ||= (e) => D.value = e,
									"value-prop": "id",
									"track-by": "label",
									label: "label",
									object: "",
									"filter-results": !1,
									delay: 300,
									"resolve-on-load": ee.value === null,
									searchable: "",
									options: se,
									placeholder: "Select an invoice",
									onSelect: jt,
									onDeselect: t[1] ||= (e) => ce(null),
									onClear: t[2] ||= (e) => ce(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							w.value === 2 ? (l(), u("section", he, [
								t[24] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), d("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								f(k, null, {
									default: v(() => [
										f(s, { label: "Original amount" }, {
											default: v(() => [f(c, {
												"model-value": Tt(T.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, { label: "Already paid on source invoice" }, {
											default: v(() => [f(c, {
												"model-value": Tt(U.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										f(s, {
											label: "Additional down payment",
											required: !ie.value || re.value > U.value
										}, {
											default: v(() => [f(c, {
												modelValue: T.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => T.down_payment_amount = e,
												type: "number",
												min: "0",
												max: C(Q)(K.value, W.value),
												step: C($)(W.value)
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
									d("div", _e, [t[21] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(A, {
										amount: U.value,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ve, [t[22] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(A, {
										amount: H.value,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ye, [t[23] ||= d("span", { class: "text-body" }, "Outstanding to finance", -1), f(A, {
										amount: K.value,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							w.value === 3 ? (l(), u("section", be, [
								t[28] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Interest"), d("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								d("div", xe, [
									z.value.includes("none") ? (l(), y(j, {
										key: 0,
										id: "interest-none",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : g("", !0),
									z.value.includes("percentage") ? (l(), y(j, {
										key: 1,
										id: "interest-percentage",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0),
									T.interest_type === "percentage" ? (l(), y(s, {
										key: 2,
										label: "Interest rate (%)"
									}, {
										default: v(() => [f(c, {
											modelValue: T.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => T.interest_rate = e,
											type: "number",
											min: "0",
											max: B.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0),
									z.value.includes("fixed") ? (l(), y(j, {
										key: 3,
										id: "interest-fixed",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0),
									T.interest_type === "fixed" ? (l(), y(s, {
										key: 4,
										label: "Interest amount"
									}, {
										default: v(() => [f(c, {
											modelValue: T.interest_amount,
											"onUpdate:modelValue": t[8] ||= (e) => T.interest_amount = e,
											type: "number",
											min: "0",
											step: C($)(W.value)
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})) : g("", !0)
								]),
								d("div", Se, [
									d("div", Ce, [t[25] ||= d("span", { class: "text-body" }, "Principal", -1), f(A, {
										amount: K.value,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", we, [t[26] ||= d("span", { class: "text-body" }, "Interest", -1), f(A, {
										amount: q.value,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", Te, [t[27] ||= d("span", { class: "font-medium text-heading" }, "Plan total", -1), f(A, {
										amount: J.value,
										currency: W.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							w.value === 4 ? (l(), u("section", Ee, [
								t[35] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), d("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								f(s, { label: "Invoice relationship" }, {
									default: v(() => [f(M, {
										modelValue: T.invoice_generation_mode,
										"onUpdate:modelValue": t[9] ||= (e) => T.invoice_generation_mode = e,
										options: P.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								I.value.includes("automatic") ? (l(), y(j, {
									key: 0,
									id: "schedule-automatic",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[10] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "automatic" ? (l(), u("div", De, [f(k, null, {
									default: v(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [f(c, {
												modelValue: T.installment_count,
												"onUpdate:modelValue": t[11] ||= (e) => T.installment_count = e,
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
											default: v(() => [f(M, {
												modelValue: T.frequency,
												"onUpdate:modelValue": t[12] ||= (e) => T.frequency = e,
												options: N.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										T.frequency === "days" ? (l(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [f(c, {
												modelValue: T.frequency_interval_days,
												"onUpdate:modelValue": t[13] ||= (e) => T.frequency_interval_days = e,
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
												modelValue: T.first_due_date,
												"onUpdate:modelValue": t[14] ||= (e) => T.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", Oe, [
									t[29] ||= p(" Approximate installment: ", -1),
									f(A, {
										amount: V.value > 0 ? Math.round(J.value / V.value) : 0,
										currency: W.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[30] ||= d("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								I.value.includes("manual") ? (l(), y(j, {
									key: 2,
									id: "schedule-manual",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[15] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "manual" ? (l(), u("div", ke, [
									f(k, null, {
										default: v(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [f(c, {
													modelValue: T.installment_count,
													"onUpdate:modelValue": t[16] ||= (e) => T.installment_count = e,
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
												default: v(() => [f(M, {
													modelValue: T.frequency,
													"onUpdate:modelValue": t[17] ||= (e) => T.frequency = e,
													options: N.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											T.frequency === "days" ? (l(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [f(c, {
													modelValue: T.frequency_interval_days,
													"onUpdate:modelValue": t[18] ||= (e) => T.frequency_interval_days = e,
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
													modelValue: T.first_due_date,
													"onUpdate:modelValue": t[19] ||= (e) => T.first_due_date = e,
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
									])], -1), d("tbody", Me, [(l(!0), u(b, null, te(O.value, (e, t) => (l(), u("tr", { key: t }, [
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
											min: C($)(W.value),
											max: Mt(t),
											step: C($)(W.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", Ie, [
										d("div", Le, [t[32] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(A, {
											amount: Y.value,
											currency: W.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", Re, [t[33] ||= d("span", { class: "text-body" }, "Financed total", -1), f(A, {
											amount: J.value,
											currency: W.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", ze, [t[34] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(A, {
											amount: Math.max(0, X.value),
											currency: W.value,
											class: h(["font-semibold", X.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										Y.value > J.value ? (l(), u("p", Be, " Manual schedule total cannot exceed the financed total. ")) : Y.value < J.value ? (l(), u("p", Ve, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							w.value === 5 ? (l(), u("section", He, [t[47] ||= d("div", null, [d("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), d("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), d("dl", Ue, [
								d("div", We, [t[36] ||= d("dt", { class: "text-muted" }, "Invoice", -1), d("dd", Ge, m(E.value?.invoice_number), 1)]),
								d("div", Ke, [t[37] ||= d("dt", { class: "text-muted" }, "Customer", -1), d("dd", qe, m(E.value?.customer?.name || "Customer"), 1)]),
								d("div", Je, [t[38] ||= d("dt", { class: "text-muted" }, "Original amount", -1), d("dd", Ye, [f(A, {
									amount: T.original_amount,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Xe, [t[39] ||= d("dt", { class: "text-muted" }, "Already paid on source invoice", -1), d("dd", Ze, [f(A, {
									amount: U.value,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", Qe, [t[40] ||= d("dt", { class: "text-muted" }, "Additional down payment", -1), d("dd", $e, [f(A, {
									amount: H.value,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", et, [t[41] ||= d("dt", { class: "text-muted" }, "Outstanding to finance", -1), d("dd", tt, [f(A, {
									amount: K.value,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", nt, [t[42] ||= d("dt", { class: "text-muted" }, "Interest", -1), d("dd", rt, [f(A, {
									amount: q.value,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", it, [t[43] ||= d("dt", { class: "font-medium text-body" }, "Financed total", -1), d("dd", at, [f(A, {
									amount: J.value,
									currency: W.value
								}, null, 8, ["amount", "currency"])])]),
								d("div", ot, [t[44] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", st, m(V.value), 1)]),
								d("div", ct, [t[45] ||= d("dt", { class: "text-muted" }, "Schedule", -1), d("dd", lt, m(T.schedule_type) + " (" + m(T.frequency === "days" ? `Every ${T.frequency_interval_days} days` : T.frequency) + ") ", 1)]),
								d("div", ut, [t[46] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", dt, m(T.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), _t = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, vt = { class: "space-y-5 lg:col-span-2" }, yt = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, bt = { class: "space-y-5" }, xt = { class: "mb-1 flex justify-between text-sm" }, St = { class: "font-medium text-heading" }, Ct = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, wt = { class: "mt-1 text-xs text-muted" }, Tt = { class: "mb-1 flex justify-between text-sm" }, Et = { class: "font-medium text-heading" }, Dt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Ot = { class: "mt-1 text-xs text-muted" }, kt = { class: "flex flex-wrap items-center justify-between gap-3" }, At = [
	"aria-label",
	"checked",
	"onChange"
], jt = {
	key: 1,
	class: "text-muted"
}, Mt = {
	key: 0,
	class: "font-medium text-body"
}, Nt = {
	key: 1,
	class: "text-muted"
}, Pt = {
	key: 0,
	class: "space-y-1"
}, Ft = { key: 0 }, It = { key: 1 }, Lt = { key: 2 }, Rt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, zt = {
	key: 1,
	class: "text-muted"
}, Bt = {
	key: 1,
	class: "flex justify-end gap-2"
}, Vt = {
	key: 2,
	class: "flex flex-wrap items-center justify-end gap-2"
}, Ht = {
	key: 2,
	class: "text-sm font-medium text-alert-success-text"
}, Ut = {
	key: 3,
	class: "text-sm text-muted"
}, Wt = {
	key: 4,
	class: "basis-full text-right text-xs text-muted"
}, Gt = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-3 text-sm text-body"
}, Kt = { class: "text-muted" }, qt = { class: "space-y-3" }, Jt = { key: 0 }, Yt = { key: 1 }, Xt = { key: 2 }, Zt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Qt = { class: "space-y-5" }, $t = { class: "divide-y divide-line-light" }, en = { class: "flex justify-between gap-4 py-3 text-sm" }, tn = { class: "flex justify-between gap-4 py-3 text-sm" }, nn = { class: "capitalize text-body" }, rn = { class: "flex justify-between gap-4 py-3 text-sm" }, an = { class: "text-body" }, on = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, sn = { class: "text-body" }, cn = { class: "flex justify-between gap-4 py-3 text-sm" }, ln = { class: "text-right text-body" }, un = { class: "flex justify-between gap-4 py-3 text-sm" }, dn = { class: "text-muted" }, fn = { class: "text-right" }, pn = {
	key: 0,
	class: "block text-xs text-muted"
}, mn = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, hn = { class: "text-body" }, gn = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, _n = { class: "text-body" }, vn = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, yn = { class: "text-body" }, bn = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, xn = { class: "text-body" }, Sn = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Cn = { class: "text-body" }, wn = { class: "space-y-3" }, Tn = { class: "font-medium text-heading" }, En = { class: "text-xs text-muted" }, Dn = { class: "text-body" }, On = { class: "text-xs text-muted" }, kn = { key: 1 }, An = { class: "text-xs text-muted" }, jn = { key: 0 }, Mn = {
	key: 0,
	class: "text-sm text-muted"
}, Nn = { class: "space-y-4 p-4 md:p-6" }, Pn = { class: "text-sm text-muted" }, Fn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, In = { class: "space-y-4 p-4 md:p-6" }, Ln = { class: "flex items-center text-sm font-medium text-heading" }, Rn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, zn = { class: "space-y-4 p-4 md:p-6" }, Bn = {
	key: 1,
	class: "text-sm text-muted"
}, Vn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, Hn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Un = {
	key: 1,
	class: "flex justify-center py-12"
}, Wn = /* @__PURE__ */ c({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = oe(), i = t(() => Number(ne().params.id)), s = t(() => r.currentPlan), c = t(() => s.value?.original_invoice?.currency ?? z()), S = t(() => r.progress), w = t(() => r.loading), T = t(() => s.value?.installments || []), E = t(() => s.value?.charges || []), D = t(() => s.value?.payment_history || []), O = t(() => E.value.filter((e) => e.installment_id === null)), k = t(() => s.value?.pending_penalty_drafts ?? {
			count: 0,
			amount: 0
		}), A = t(() => s.value?.actions), j = n([]), M = n(!1), N = n(!1), P = n(!1), F = n(""), I = n([]), L = n(null), B = n([]), V = n(null), H = n(!1), U = t(() => S.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), ie = t(() => S.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), W = t(() => T.value.filter((e) => j.value.includes(e.id) && !e.is_generated)), G = t(() => B.value.reduce((e, t) => e + Z(t.amount, c.value), 0)), K = t(() => L.value !== null && B.value.length >= 2 && B.value.every((e) => e.dueDate && Z(e.amount, c.value) > 0) && G.value === L.value.amount), q = [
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
		function J(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function Y(e) {
			return e ? new Date(e).toLocaleString() : "-";
		}
		function X(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function ae() {
			return s.value?.frequency ? s.value.frequency === "days" ? `Every ${s.value.frequency_interval_days ?? 30} days` : X(s.value.frequency) : "-";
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
			j.value = t ? [...j.value, e] : j.value.filter((t) => t !== e);
		}
		function de(e) {
			return A.value?.merge_installments === !0 && !e.is_generated;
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
			M.value = !1, N.value = !1, P.value = !1, F.value = "", I.value = [], L.value = null, B.value = [], V.value = null;
		}
		async function ge() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), H.value = !0, j.value = [], he();
		}
		async function _e() {
			await r.confirmPlan(i.value), await ge();
		}
		async function ve() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await ge());
		}
		async function ye() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), R().push("/admin/modules/payment-plan"));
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
			W.value.length < 2 || (F.value = W.value.map((e) => pe(e.due_date)).sort().pop() ?? "", V.value = null, M.value = !0);
		}
		async function we() {
			if (!(W.value.length < 2)) try {
				await r.mergeInstallments(i.value, W.value.map((e) => e.id), F.value || void 0), await r.fetchProgress(i.value), j.value = [], he();
			} catch {
				V.value = r.error || "Failed to merge installments";
			}
		}
		function Te() {
			W.value.length < 1 || (I.value = W.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: pe(e.due_date)
			})), V.value = null, N.value = !0);
		}
		async function Ee() {
			if (!(!I.value.length || I.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, I.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), j.value = [], he();
			} catch {
				V.value = r.error || "Failed to reschedule installments";
			}
		}
		function De(e) {
			let t = Math.floor(e.amount / 2);
			L.value = e, B.value = [{
				dueDate: pe(e.due_date),
				amount: me(t)
			}, {
				dueDate: pe(e.due_date),
				amount: me(e.amount - t)
			}], V.value = null, P.value = !0;
		}
		function Oe() {
			L.value && B.value.push({
				dueDate: pe(L.value.due_date),
				amount: Q(0, c.value)
			});
		}
		function ke(e) {
			B.value.length <= 2 || B.value.splice(e, 1);
		}
		async function Ae() {
			if (!(!L.value || !K.value)) try {
				await r.splitInstallment(i.value, L.value.id, B.value.map((e) => ({
					due_date: e.dueDate,
					amount: Z(e.amount, c.value)
				}))), await r.fetchProgress(i.value), he();
			} catch {
				V.value = r.error || "Failed to split installment";
			}
		}
		async function je() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			Promise.all([re(), ge()]);
		}), o(() => {
			H.value && ge();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), o = _("router-link"), S = _("BasePageHeader"), E = _("BaseErrorAlert"), R = _("BaseFormatMoney"), ne = _("BaseCard"), z = _("BaseTable"), re = _("BaseInput"), H = _("BaseInputGroup"), oe = _("BaseModal"), Z = _("BaseIcon"), Q = _("BaseSpinner"), pe = _("BasePage");
			return l(), y(pe, null, {
				default: v(() => [
					s.value ? (l(), u(b, { key: 0 }, [
						f(S, { title: s.value.reference }, {
							actions: v(() => [
								A.value?.confirm ? (l(), y(a, {
									key: 0,
									variant: "primary",
									loading: w.value,
									onClick: _e
								}, {
									default: v(() => [...t[1] ||= [p(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								A.value?.generate_invoice ? (l(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: w.value,
									onClick: xe
								}, {
									default: v(() => [...t[2] ||= [p(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								A.value?.merge_installments ? (l(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: W.value.length < 2 || w.value,
									onClick: Ce
								}, {
									default: v(() => [...t[3] ||= [p(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.reschedule_installments ? (l(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: W.value.length < 1 || w.value,
									onClick: Te
								}, {
									default: v(() => [...t[4] ||= [p(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.recalculate_schedule ? (l(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: w.value,
									onClick: je
								}, {
									default: v(() => [...t[5] ||= [p(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.cancel ? (l(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: w.value,
									onClick: ve
								}, {
									default: v(() => [...t[6] ||= [p(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.delete ? (l(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: w.value,
									onClick: ye
								}, {
									default: v(() => [...t[7] ||= [p(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.edit ? (l(), y(o, {
									key: 7,
									to: `/admin/modules/payment-plan/${s.value.id}/edit`,
									class: "ml-3"
								}, {
									default: v(() => [f(a, {
										variant: "white",
										disabled: w.value
									}, {
										default: v(() => [...t[8] ||= [p("Edit", -1)]]),
										_: 1
									}, 8, ["disabled"])]),
									_: 1
								}, 8, ["to"])) : g("", !0)
							]),
							default: v(() => [f(i, null, {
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
										title: s.value.reference,
										to: "#",
										active: ""
									}, null, 8, ["title"])
								]),
								_: 1
							})]),
							_: 1
						}, 8, ["title"]),
						C(r).error ? (l(), y(E, {
							key: 0,
							class: "mt-5",
							errors: [C(r).error]
						}, null, 8, ["errors"])) : g("", !0),
						d("div", _t, [d("div", vt, [
							f(ne, null, {
								header: v(() => [...t[9] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [d("div", yt, [
									d("div", null, [t[10] ||= d("p", { class: "text-sm text-muted" }, "Original amount", -1), f(R, {
										amount: s.value.original_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[11] ||= d("p", { class: "text-sm text-muted" }, "Already paid on source invoice", -1), f(R, {
										amount: s.value.already_paid_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[12] ||= d("p", { class: "text-sm text-muted" }, "Additional down payment", -1), f(R, {
										amount: s.value.down_payment_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[13] ||= d("p", { class: "text-sm text-muted" }, "Interest", -1), f(R, {
										amount: s.value.interest_amount,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", null, [t[14] ||= d("p", { class: "text-sm text-muted" }, "Financed total", -1), f(R, {
										amount: s.value.financed_total,
										currency: c.value,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])]),
								_: 1
							}),
							f(ne, null, {
								header: v(() => [...t[15] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [d("div", bt, [d("div", null, [
									d("div", xt, [t[16] ||= d("span", { class: "text-body" }, "Financial progress", -1), d("span", St, m(U.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", Ct, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: ee({ width: `${Math.min(100, U.value.percentage)}%` })
									}, null, 4)]),
									d("p", wt, [
										f(R, {
											amount: U.value.paid,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[17] ||= p(" / ", -1),
										f(R, {
											amount: U.value.total,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[18] ||= p(" paid ", -1)
									])
								]), d("div", null, [
									d("div", Tt, [t[19] ||= d("span", { class: "text-body" }, "Schedule progress", -1), d("span", Et, m(ie.value.percentage.toFixed(1)) + "%", 1)]),
									d("div", Dt, [d("div", {
										class: "h-full bg-primary-500 transition-all",
										style: ee({ width: `${Math.min(100, ie.value.percentage)}%` })
									}, null, 4)]),
									d("p", Ot, m(ie.value.paid) + " / " + m(ie.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							f(ne, { "container-class": "p-0" }, {
								header: v(() => [d("div", kt, [t[21] ||= d("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), A.value?.generate_invoice ? (l(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: w.value,
									onClick: xe
								}, {
									default: v(() => [...t[20] ||= [p(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [f(z, {
									data: T.value,
									columns: q,
									loading: w.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [de(e.data) ? (l(), u("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: j.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => ue(e.data.id, fe(t))
									}, null, 40, At)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [p(m(J(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [f(R, {
										amount: e.data.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])]),
									"cell-financial_status": v(({ row: e }) => [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", se(e.data.financial_status)]) }, m(X(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [f(R, {
										amount: e.data.paid_amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])]),
									"cell-outstanding_amount": v(({ row: e }) => [d("span", { class: h(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [f(R, {
										amount: e.data.outstanding_amount,
										currency: c.value
									}, null, 8, ["amount", "currency"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (l(), y(o, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [p(m(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", jt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (l(), u("span", Mt, m(e.data.invoice_reference), 1)) : (l(), u("span", Nt, "-"))]),
									"cell-charges": v(({ row: e }) => [e.data.charges.length ? (l(), u("div", Pt, [(l(!0), u(b, null, te(e.data.charges, (e) => (l(), u("div", {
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
										d("div", { class: h(["text-xs", ce(e)]) }, [f(R, {
											amount: e.amount,
											currency: c.value
										}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", Ft, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", It, [
											t[22] ||= p(" · ", -1),
											f(R, {
												amount: e.outstanding_amount,
												currency: c.value
											}, null, 8, ["amount", "currency"]),
											t[23] ||= p(" outstanding ", -1)
										])) : (l(), u("span", Lt, " · Paid"))], 2),
										e.delivery_failure_message ? (l(), u("div", Rt, " Delivery failed: " + m(e.delivery_failure_message), 1)) : g("", !0)
									]))), 128))])) : (l(), u("span", zt, "-"))]),
									"cell-actions": v(({ row: e }) => [A.value?.generate_invoice && !e.data.is_generated ? (l(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: w.value,
										onClick: (t) => be(e.data)
									}, {
										default: v(() => [...t[24] ||= [p(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : A.value?.delete_installment && !e.data.is_generated ? (l(), u("div", Bt, [f(a, {
										size: "sm",
										variant: "white",
										disabled: w.value,
										onClick: (t) => De(e.data)
									}, {
										default: v(() => [...t[25] ||= [p(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), f(a, {
										size: "sm",
										variant: "danger",
										disabled: w.value,
										onClick: (t) => Se(e.data)
									}, {
										default: v(() => [...t[26] ||= [p(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (l(), u("div", Vt, [
										e.data.actions.view_invoice && e.data.invoice_url ? (l(), y(o, {
											key: 0,
											to: e.data.invoice_url
										}, {
											default: v(() => [f(a, {
												tag: "span",
												size: "sm",
												variant: "white"
											}, {
												default: v(() => [...t[27] ||= [p(" View invoice ", -1)]]),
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
												default: v(() => [...t[28] ||= [p(" Make Payment ", -1)]]),
												_: 1
											})]),
											_: 1
										}, 8, ["to"])) : g("", !0),
										e.data.financial_status === "paid" ? (l(), u("span", Ht, " Paid ")) : e.data.invoice_status === "DRAFT" ? (l(), u("span", Ut, " Draft ")) : e.data.actions.make_payment ? (l(), u("span", Wt, [t[29] ||= p(" Remaining: ", -1), f(R, {
											amount: e.data.outstanding_amount,
											currency: c.value
										}, null, 8, ["amount", "currency"])])) : g("", !0)
									])) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							k.value.count > 0 ? (l(), u("div", Gt, [
								p(m(k.value.count) + " penalt" + m(k.value.count === 1 ? "y is" : "ies are") + " pending release ", 1),
								d("span", Kt, [
									t[30] ||= p("(", -1),
									f(R, {
										amount: k.value.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]),
									t[31] ||= p(")", -1)
								]),
								t[32] ||= p(". ", -1)
							])) : g("", !0),
							O.value.length ? (l(), y(ne, {
								key: 1,
								class: "h-fit"
							}, {
								header: v(() => [...t[33] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: v(() => [d("div", qt, [(l(!0), u(b, null, te(O.value, (e) => (l(), u("div", {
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
									d("div", { class: h(["text-xs", ce(e)]) }, [f(R, {
										amount: e.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (l(), u("span", Jt, " · Pending release")) : e.outstanding_amount > 0 ? (l(), u("span", Yt, [
										t[34] ||= p(" · ", -1),
										f(R, {
											amount: e.outstanding_amount,
											currency: c.value
										}, null, 8, ["amount", "currency"]),
										t[35] ||= p(" outstanding ", -1)
									])) : (l(), u("span", Xt, " · Paid"))], 2),
									e.delivery_failure_message ? (l(), u("div", Zt, " Delivery failed: " + m(e.delivery_failure_message), 1)) : g("", !0)
								]))), 128))])]),
								_: 1
							})) : g("", !0)
						]), d("div", Qt, [f(ne, { class: "h-fit" }, {
							header: v(() => [...t[36] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [d("dl", $t, [
								d("div", en, [t[37] ||= d("dt", { class: "text-muted" }, "Status", -1), d("dd", null, [d("span", { class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", se(s.value.state)]) }, m(X(s.value.state)), 3)])]),
								d("div", tn, [t[38] ||= d("dt", { class: "text-muted" }, "Schedule type", -1), d("dd", nn, m(s.value.schedule_type), 1)]),
								d("div", rn, [t[39] ||= d("dt", { class: "text-muted" }, "Installments", -1), d("dd", an, m(s.value.installment_count), 1)]),
								s.value.frequency ? (l(), u("div", on, [t[40] ||= d("dt", { class: "text-muted" }, "Frequency", -1), d("dd", sn, m(ae()), 1)])) : g("", !0),
								d("div", cn, [t[41] ||= d("dt", { class: "text-muted" }, "Invoice relationship", -1), d("dd", ln, m(s.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								d("div", un, [d("dt", dn, m(s.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), d("dd", fn, [f(o, {
									to: `/admin/invoices/${s.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [p(m(s.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), s.value.original_invoice.reference_number ? (l(), u("span", pn, m(s.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								s.value.first_due_date ? (l(), u("div", mn, [t[42] ||= d("dt", { class: "text-muted" }, "First due", -1), d("dd", hn, m(J(s.value.first_due_date)), 1)])) : g("", !0),
								s.value.last_due_date ? (l(), u("div", gn, [t[43] ||= d("dt", { class: "text-muted" }, "Last due", -1), d("dd", _n, m(J(s.value.last_due_date)), 1)])) : g("", !0),
								s.value.confirmed_at ? (l(), u("div", vn, [t[44] ||= d("dt", { class: "text-muted" }, "Confirmed", -1), d("dd", yn, m(J(s.value.confirmed_at)), 1)])) : g("", !0),
								s.value.cancelled_at ? (l(), u("div", bn, [t[45] ||= d("dt", { class: "text-muted" }, "Cancelled", -1), d("dd", xn, m(J(s.value.cancelled_at)), 1)])) : g("", !0),
								s.value.interest_type === "none" ? g("", !0) : (l(), u("div", Sn, [t[46] ||= d("dt", { class: "text-muted" }, "Interest type", -1), d("dd", Cn, [p(m(s.value.interest_type === "percentage" ? `${s.value.interest_rate / 100}%` : "") + " ", 1), s.value.interest_type === "fixed" ? (l(), y(R, {
									key: 0,
									amount: s.value.interest_amount,
									currency: c.value
								}, null, 8, ["amount", "currency"])) : g("", !0)])]))
							])]),
							_: 1
						}), f(ne, { class: "h-fit" }, {
							header: v(() => [...t[47] ||= [d("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [d("div", wn, [
								(l(!0), u(b, null, te(s.value.activities, (e) => (l(), u("div", {
									key: `activity-${e.id}`,
									class: "text-sm"
								}, [d("div", Tn, m(le(e.action)), 1), d("div", En, m(J(e.created_at)), 1)]))), 128)),
								(l(!0), u(b, null, te(D.value, (e) => (l(), u("div", {
									key: `payment-${e.allocation_id}`,
									class: "border-t border-line-light pt-3 text-sm"
								}, [
									t[48] ||= d("div", { class: "font-medium text-heading" }, "Payment received", -1),
									d("div", Dn, [f(R, {
										amount: e.amount,
										currency: c.value
									}, null, 8, ["amount", "currency"]), p(" allocated to installment " + m(e.installment_number), 1)]),
									d("div", On, [e.payment_id ? (l(), y(o, {
										key: 0,
										to: `/admin/payments/${e.payment_id}/view`,
										class: "text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [p(m(e.payment_number || `Payment #${e.payment_id}`), 1)]),
										_: 2
									}, 1032, ["to"])) : (l(), u("span", kn, "Payment")), p(" · Payment date: " + m(J(e.payment_date)), 1)]),
									d("div", An, [p(" Recorded by: " + m(e.creator_name || "Unknown user") + " ", 1), e.recorded_at ? (l(), u("span", jn, "· " + m(Y(e.recorded_at)), 1)) : g("", !0)])
								]))), 128)),
								!s.value.activities.length && !D.value.length ? (l(), u("div", Mn, " No activity yet ")) : g("", !0)
							])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					f(oe, {
						show: M.value,
						closable: "",
						onClose: he
					}, {
						header: v(() => [...t[49] ||= [p("Merge installments", -1)]]),
						footer: v(() => [d("div", Fn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: v(() => [...t[50] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: w.value,
							disabled: W.value.length < 2
						}, {
							default: v(() => [...t[51] ||= [p("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-merge-form",
							onSubmit: x(we, ["prevent"])
						}, [d("div", Nn, [
							V.value ? (l(), y(E, {
								key: 0,
								errors: [V.value]
							}, null, 8, ["errors"])) : g("", !0),
							d("p", Pn, " Combine " + m(W.value.length) + " selected draft installments into one. ", 1),
							f(H, { label: "Merged due date" }, {
								default: v(() => [f(re, {
									modelValue: F.value,
									"onUpdate:modelValue": t[0] ||= (e) => F.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(oe, {
						show: N.value,
						closable: "",
						size: "lg",
						onClose: he
					}, {
						header: v(() => [...t[52] ||= [p("Reschedule installments", -1)]]),
						footer: v(() => [d("div", Rn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: v(() => [...t[53] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: w.value,
							disabled: !I.value.length || I.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[54] ||= [p(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: x(Ee, ["prevent"])
						}, [d("div", In, [V.value ? (l(), y(E, {
							key: 0,
							errors: [V.value]
						}, null, 8, ["errors"])) : g("", !0), (l(!0), u(b, null, te(I.value, (e) => (l(), u("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [d("div", Ln, " Installment " + m(e.installmentNumber), 1), f(H, { label: "Due date" }, {
							default: v(() => [f(re, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					f(oe, {
						show: P.value,
						closable: "",
						size: "lg",
						onClose: he
					}, {
						header: v(() => [...t[55] ||= [p("Split installment", -1)]]),
						footer: v(() => [d("div", Hn, [f(a, {
							type: "button",
							variant: "primary-outline",
							onClick: he
						}, {
							default: v(() => [...t[61] ||= [p("Cancel", -1)]]),
							_: 1
						}), f(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: w.value,
							disabled: !K.value
						}, {
							default: v(() => [...t[62] ||= [p("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [d("form", {
							id: "payment-plan-split-form",
							onSubmit: x(Ae, ["prevent"])
						}, [d("div", zn, [
							V.value ? (l(), y(E, {
								key: 0,
								errors: [V.value]
							}, null, 8, ["errors"])) : g("", !0),
							L.value ? (l(), u("p", Bn, [
								t[56] ||= p(" Replacement amounts must equal ", -1),
								f(R, {
									amount: L.value.amount,
									currency: c.value
								}, null, 8, ["amount", "currency"]),
								t[57] ||= p(". ", -1)
							])) : g("", !0),
							(l(!0), u(b, null, te(B.value, (e, n) => (l(), u("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								f(H, { label: "Due date" }, {
									default: v(() => [f(re, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								f(H, { label: "Amount" }, {
									default: v(() => [f(re, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: C($)(c.value),
										step: C($)(c.value)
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
									disabled: B.value.length <= 2,
									onClick: (e) => ke(n)
								}, {
									left: v((e) => [f(Z, {
										name: "TrashIcon",
										class: h(e.class)
									}, null, 8, ["class"])]),
									default: v(() => [t[58] ||= p(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							f(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: Oe
							}, {
								left: v((e) => [f(Z, {
									name: "PlusIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[59] ||= p(" Add installment ", -1)]),
								_: 1
							}),
							d("div", Vn, [t[60] ||= d("span", { class: "text-body" }, "Replacement total", -1), f(R, {
								amount: G.value,
								currency: c.value,
								class: h(["font-semibold", L.value && G.value !== L.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, [
								"amount",
								"currency",
								"class"
							])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!s.value && w.value ? (l(), u("div", Un, [f(Q, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Gn = { class: "text-base font-semibold text-heading" }, Kn = { class: "font-normal text-muted" }, qn = { class: "space-y-6" }, Jn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Yn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Xn = { class: "flex flex-wrap items-end gap-3" }, Zn = { class: "flex flex-wrap items-end gap-3" }, Qn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, $n = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, er = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, tr = { class: "flex items-center justify-between gap-3" }, nr = { class: "flex items-center justify-between gap-3" }, rr = { class: "flex items-center justify-between gap-3" }, ir = { class: "flex items-center justify-between gap-3" }, ar = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, or = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, sr = { class: "font-medium capitalize text-heading" }, cr = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, lr = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ur = { class: "overflow-x-auto rounded-lg border border-line-default" }, dr = { class: "min-w-full divide-y divide-line-default" }, fr = { class: "divide-y divide-line-light" }, pr = { class: "px-4 py-3 text-sm text-body" }, mr = { class: "px-4 py-3" }, hr = { class: "px-4 py-3" }, gr = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, _r = { class: "flex justify-between" }, vr = { class: "flex justify-between" }, yr = { class: "flex justify-between" }, br = {
	key: 0,
	class: "text-alert-error-text"
}, xr = {
	key: 1,
	class: "text-alert-warning-text"
}, Sr = { class: "flex justify-end gap-3" }, Cr = {
	key: 2,
	class: "flex justify-center py-12"
}, wr = /* @__PURE__ */ c({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => ne()), s = R(), c = oe(), ee = t(() => Number(o.value.params.id)), x = n(null), S = n(!1), w = n(null), T = n(null), E = n(!0), D = n(!0), O = r({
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
		}), k = n([]), A = t(() => de(O.installment_count)), j = t(() => x.value?.already_paid_amount ?? 0), N = t(() => x.value?.original_invoice?.currency ?? z()), P = t(() => Z(O.down_payment_amount, N.value)), F = t(() => x.value?.plan_principal_amount ?? 0), I = t(() => O.interest_type === "percentage" ? Math.round(F.value * ue(O.interest_rate) / 100) : O.interest_type === "fixed" ? Z(O.interest_amount, N.value) : 0), L = t(() => F.value + I.value), B = t(() => k.value.reduce((e, t) => e + Z(t.amount, N.value), 0)), V = t(() => L.value - B.value), H = t(() => {
			let e = A.value - (P.value > 0 ? 1 : 0), t = L.value - P.value;
			return e > 0 ? Math.round(t / e) : 0;
		}), U = t(() => O.frequency !== "days" || Number.isInteger(Number(O.frequency_interval_days)) && Number(O.frequency_interval_days) >= 1 && Number(O.frequency_interval_days) <= 3650), ie = [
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
		], W = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], K = t(() => {
			let e = T.value?.allowed_frequencies ?? ie.map((e) => e.id);
			return ie.filter((t) => e.includes(t.id) || t.id === O.frequency);
		}), q = t(() => {
			let e = T.value?.allowed_invoice_relationship_modes ?? W.map((e) => e.id);
			return W.filter((t) => e.includes(t.id) || t.id === O.invoice_generation_mode);
		}), J = t(() => T.value?.allowed_schedule_modes ?? ["automatic", "manual"]), Y = t(() => T.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), X = t(() => Math.max(T.value?.maximum_interest_percentage ?? 100, O.interest_type === "percentage" ? ue(O.interest_rate) : 0)), ae = t(() => Math.max(T.value?.maximum_installment_count ?? 36, de(O.installment_count)));
		async function se() {
			S.value = !0, w.value = null;
			try {
				let e = await c.fetchPlan(ee.value);
				x.value = e, e && (O.reference = e.reference, O.original_amount = e.original_amount, O.down_payment_amount = Q(e.down_payment_amount, N.value), O.interest_type = e.interest_type, O.interest_rate = String(e.interest_rate / 100), O.interest_amount = Q(e.interest_amount, N.value), O.schedule_type = e.schedule_type, O.invoice_generation_mode = e.invoice_generation_mode, O.installment_count = e.installment_count, O.frequency = e.frequency || "monthly", O.frequency_interval_days = e.frequency_interval_days ?? 30, O.first_due_date = e.first_due_date || pe(), k.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: Q(e.amount, N.value)
				})), D.value = !0);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				E.value = !1, S.value = !1;
			}
		}
		function ce(e) {
			return le(e, N.value);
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
			let t = /* @__PURE__ */ new Date(`${O.first_due_date}T00:00:00`);
			return O.frequency === "weekly" && t.setDate(t.getDate() + e * 7), O.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), O.frequency === "monthly" && t.setMonth(t.getMonth() + e), O.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), O.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(O.frequency_interval_days) || 1)), fe(t);
		}
		function he(e) {
			let t = Z(k.value[e]?.amount || 0, N.value), n = B.value - t;
			return Q(Math.max(0, L.value - n), N.value);
		}
		function ge() {
			let e = A.value;
			if (e === 0) return;
			let t = Math.min(P.value, L.value), n = t > 0 ? e - 1 : e, r = L.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			k.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? L.value - a : i;
				n.amount = Q(o, N.value), r === 0 && t > 0 || (a += o);
			});
		}
		function _e(e = !1, t = !1) {
			let n = A.value;
			for (; k.value.length < n;) k.value.push({
				due_date: me(k.value.length),
				amount: "0"
			});
			k.value.splice(n), t && k.value.forEach((e, t) => {
				e.due_date = me(t);
			}), e && ge();
		}
		function ve() {
			E.value || (D.value = !1);
		}
		async function ye() {
			if (x.value) {
				if (!U.value) {
					w.value = "Days frequency requires an interval between 1 and 3650 days.";
					return;
				}
				S.value = !0, w.value = null;
				try {
					let e = O.schedule_type === "manual" && k.value[0]?.due_date || O.first_due_date;
					await c.updatePlan(ee.value, {
						reference: O.reference,
						down_payment_amount: Z(O.down_payment_amount, N.value),
						interest_type: O.interest_type,
						interest_rate: O.interest_type === "percentage" ? Math.round(ue(O.interest_rate) * 100) : 0,
						interest_amount: O.interest_type === "fixed" ? Z(O.interest_amount, N.value) : 0,
						schedule_type: O.schedule_type,
						invoice_generation_mode: O.invoice_generation_mode,
						installment_count: A.value,
						frequency: O.frequency,
						frequency_interval_days: O.frequency === "days" ? Math.max(1, Math.trunc(Number(O.frequency_interval_days) || 1)) : void 0,
						first_due_date: e,
						installments: O.schedule_type === "manual" ? k.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount, N.value)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${ee.value}`);
				} catch (e) {
					w.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					S.value = !1;
				}
			}
		}
		return a(async () => {
			try {
				T.value = await G.getSettings(), M(T.value);
			} catch {}
			await Promise.all([re(), se()]);
		}), i(() => [O.schedule_type, O.installment_count], ([e, t]) => {
			E.value || e !== "manual" || (D.value = !0, O.installment_count = de(t), _e(!0, !0));
		}), i(() => O.frequency, (e) => {
			e === "days" && (!O.frequency_interval_days || O.frequency_interval_days < 1 || O.frequency_interval_days > 3650) && (O.frequency_interval_days = T.value?.default_frequency_interval_days ?? 30);
		}), i(() => [
			O.frequency,
			O.frequency_interval_days,
			O.first_due_date
		], () => {
			E.value || O.schedule_type !== "manual" || _e(D.value, !0);
		}), i(() => [
			O.down_payment_amount,
			O.interest_type,
			O.interest_rate,
			O.interest_amount,
			L.value
		], () => {
			E.value || O.schedule_type !== "manual" || !D.value || _e(!0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), c = _("BaseInputGrid"), T = _("BaseRadio"), E = _("BaseSelectInput"), D = _("BaseFormatMoney"), A = _("BaseButton"), M = _("router-link"), R = _("BaseCard"), ne = _("BaseSpinner"), z = _("BasePage");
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
					w.value ? (l(), y(a, {
						key: 0,
						errors: [w.value]
					}, null, 8, ["errors"])) : g("", !0),
					x.value ? (l(), y(R, { key: 1 }, {
						header: v(() => [d("h2", Gn, [p(m(x.value.reference) + " ", 1), d("span", Kn, "(" + m(x.value.status) + ")", 1)])]),
						footer: v(() => [d("div", Sr, [f(M, { to: `/admin/modules/payment-plan/${ee.value}` }, {
							default: v(() => [f(A, { variant: "white" }, {
								default: v(() => [...t[31] ||= [p("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), x.value.actions.edit ? (l(), y(A, {
							key: 0,
							variant: "primary",
							loading: S.value,
							onClick: ye
						}, {
							default: v(() => [...t[32] ||= [p(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [d("div", qn, [
							x.value.actions.edit ? g("", !0) : (l(), u("div", Jn, " This plan cannot be modified because its state or financial history is locked. ")),
							f(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [f(o, {
									modelValue: O.reference,
									"onUpdate:modelValue": t[0] ||= (e) => O.reference = e,
									disabled: !x.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							x.value.actions.edit ? (l(), y(c, { key: 1 }, {
								default: v(() => [
									f(s, { label: "Original amount" }, {
										default: v(() => [f(o, {
											"model-value": ce(O.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, { label: "Already paid on source invoice" }, {
										default: v(() => [f(o, {
											"model-value": ce(j.value),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									f(s, {
										label: "Additional down payment",
										required: ""
									}, {
										default: v(() => [f(o, {
											modelValue: O.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => O.down_payment_amount = e,
											type: "number",
											min: "0",
											max: C(Q)(F.value, N.value),
											step: C($)(N.value)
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
							x.value.actions.edit ? (l(), u("section", Yn, [
								t[18] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								Y.value.includes("none") ? (l(), y(T, {
									key: 0,
									id: "edit-interest-none",
									modelValue: O.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => O.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								d("div", Xn, [Y.value.includes("percentage") ? (l(), y(T, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: O.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => O.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : g("", !0), O.interest_type === "percentage" ? (l(), y(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: v(() => [f(o, {
										modelValue: O.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => O.interest_rate = e,
										type: "number",
										min: "0",
										max: X.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								d("div", Zn, [Y.value.includes("fixed") ? (l(), y(T, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: O.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => O.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : g("", !0), O.interest_type === "fixed" ? (l(), y(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: v(() => [f(o, {
										modelValue: O.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => O.interest_amount = e,
										type: "number",
										min: "0",
										step: C($)(N.value)
									}, null, 8, ["modelValue", "step"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							x.value.actions.edit ? (l(), u("section", Qn, [
								t[30] ||= d("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								f(s, { label: "Invoice relationship" }, {
									default: v(() => [f(E, {
										modelValue: O.invoice_generation_mode,
										"onUpdate:modelValue": t[7] ||= (e) => O.invoice_generation_mode = e,
										options: q.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								J.value.includes("automatic") ? (l(), y(T, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: O.schedule_type,
									"onUpdate:modelValue": t[8] ||= (e) => O.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								O.schedule_type === "automatic" ? (l(), u("div", $n, [f(c, null, {
									default: v(() => [
										f(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [f(o, {
												modelValue: O.installment_count,
												"onUpdate:modelValue": t[9] ||= (e) => O.installment_count = e,
												type: "number",
												min: "1",
												max: ae.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										f(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [f(E, {
												modelValue: O.frequency,
												"onUpdate:modelValue": t[10] ||= (e) => O.frequency = e,
												options: K.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										O.frequency === "days" ? (l(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [f(o, {
												modelValue: O.frequency_interval_days,
												"onUpdate:modelValue": t[11] ||= (e) => O.frequency_interval_days = e,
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
												modelValue: O.first_due_date,
												"onUpdate:modelValue": t[12] ||= (e) => O.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), d("div", er, [
									d("div", tr, [t[19] ||= d("span", { class: "text-body" }, "Principal", -1), f(D, {
										amount: F.value,
										currency: N.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", nr, [t[20] ||= d("span", { class: "text-body" }, "Already paid on source invoice", -1), f(D, {
										amount: j.value,
										currency: N.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", rr, [t[21] ||= d("span", { class: "text-body" }, "Additional down payment", -1), f(D, {
										amount: P.value,
										currency: N.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ir, [t[22] ||= d("span", { class: "text-body" }, "Interest", -1), f(D, {
										amount: I.value,
										currency: N.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									d("div", ar, [t[23] ||= d("span", { class: "font-medium text-heading" }, "Financed total", -1), f(D, {
										amount: L.value,
										currency: N.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									d("div", or, [t[24] ||= d("span", { class: "text-body" }, "Frequency", -1), d("span", sr, m(O.frequency === "days" ? `Every ${O.frequency_interval_days} days` : O.frequency), 1)]),
									d("div", cr, [t[25] ||= d("span", { class: "text-body" }, "Approximate installment", -1), f(D, {
										amount: H.value,
										currency: N.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : g("", !0),
								J.value.includes("manual") ? (l(), y(T, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: O.schedule_type,
									"onUpdate:modelValue": t[13] ||= (e) => O.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								O.schedule_type === "manual" ? (l(), u("div", lr, [
									f(c, null, {
										default: v(() => [
											f(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [f(o, {
													modelValue: O.installment_count,
													"onUpdate:modelValue": t[14] ||= (e) => O.installment_count = e,
													type: "number",
													min: "1",
													max: ae.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											f(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [f(E, {
													modelValue: O.frequency,
													"onUpdate:modelValue": t[15] ||= (e) => O.frequency = e,
													options: K.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											O.frequency === "days" ? (l(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [f(o, {
													modelValue: O.frequency_interval_days,
													"onUpdate:modelValue": t[16] ||= (e) => O.frequency_interval_days = e,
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
													modelValue: O.first_due_date,
													"onUpdate:modelValue": t[17] ||= (e) => O.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									d("div", ur, [d("table", dr, [t[26] ||= d("thead", { class: "bg-surface-secondary" }, [d("tr", null, [
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										d("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										d("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), d("tbody", fr, [(l(!0), u(b, null, te(k.value, (e, t) => (l(), u("tr", { key: t }, [
										d("td", pr, m(t + 1), 1),
										d("td", mr, [f(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										d("td", hr, [f(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, ve],
											type: "number",
											min: C($)(N.value),
											max: he(t),
											step: C($)(N.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									d("div", gr, [
										d("div", _r, [t[27] ||= d("span", { class: "text-body" }, "Manual schedule total", -1), f(D, {
											amount: B.value,
											currency: N.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", vr, [t[28] ||= d("span", { class: "text-body" }, "Financed total", -1), f(D, {
											amount: L.value,
											currency: N.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										d("div", yr, [t[29] ||= d("span", { class: "text-body" }, "Remaining balance", -1), f(D, {
											amount: Math.max(0, V.value),
											currency: N.value,
											class: h(["font-semibold", V.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										B.value > L.value ? (l(), u("p", br, " Manual schedule total cannot exceed the financed total. ")) : B.value < L.value ? (l(), u("p", xr, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : S.value ? (l(), u("div", Cr, [f(ne, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Tr = { class: "min-w-36" }, Er = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, Dr = {
	key: 1,
	class: "text-xs text-muted"
}, Or = { class: "min-w-36 text-sm" }, kr = { class: "font-medium text-heading" }, Ar = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, jr = { class: "mt-1 text-xs text-muted" }, Mr = { class: "text-xs text-muted" }, Nr = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, Pr = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Fr = /* @__PURE__ */ c({
	__name: "PaymentPlansList",
	setup(e) {
		let r = R(), i = oe(), o = n(""), s = n("ALL"), c = n(!1), te = t(() => i.loading), b = [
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
		], x = t(() => {
			let e = o.value.trim().toLowerCase();
			return i.plans.filter((t) => s.value !== "ALL" && t.status !== s.value && t.state !== s.value ? !1 : e ? t.reference.toLowerCase().includes(e) || t.customer.name.toLowerCase().includes(e) || t.original_invoice.invoice_number.toLowerCase().includes(e) : !0).map((e) => ({
				...e,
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
		function E(e) {
			return {
				draft: "Draft",
				active: "Active",
				partially_paid: "Partially paid",
				expired: "Expired",
				completed: "Completed",
				cancelled: "Cancelled"
			}[e] ?? e;
		}
		function D(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				expired: "bg-alert-error-bg text-alert-error-text",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function O(e = 1) {
			await i.fetchPlans({
				status: s.value === "ALL" ? void 0 : s.value,
				search: o.value.trim() || void 0,
				page: e
			});
		}
		async function k(e) {
			await i.confirmPlan(e.id), await O(i.pagination.current_page);
		}
		async function A(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await O(i.pagination.current_page));
		}
		async function j(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await O(i.pagination.current_page));
		}
		function M() {
			o.value = "", s.value = "ALL", O();
		}
		function N() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			O();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), P = _("BaseButton"), F = _("BasePageHeader"), I = _("BaseInput"), L = _("BaseInputGroup"), R = _("BaseSelectInput"), ne = _("BaseFilterWrapper"), z = _("BaseErrorAlert"), B = _("BaseEmptyPlaceholder"), re = _("router-link"), V = _("BaseFormatMoney"), H = _("BaseDropdownItem"), U = _("BaseDropdown"), ie = _("BaseTable"), W = _("BaseTablePagination"), G = _("BasePage");
			return l(), y(G, null, {
				default: v(() => [
					f(F, { title: "Payment Plans" }, {
						actions: v(() => [f(P, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => c.value = !c.value
						}, {
							left: v((e) => [f(a, {
								name: c.value ? "XMarkIcon" : "FunnelIcon",
								class: h(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [p(" " + m(c.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), f(P, {
							variant: "primary",
							class: "ms-4",
							onClick: N
						}, {
							left: v((e) => [f(a, {
								name: "PlusIcon",
								class: h(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[5] ||= p(" Create Payment Plan ", -1)]),
							_: 1
						})]),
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
					f(ne, {
						show: c.value,
						onClear: M
					}, {
						default: v(() => [f(L, { label: "Search" }, {
							default: v(() => [f(I, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= S((e) => O(), ["enter"])
							}, {
								left: v((e) => [f(a, {
									name: "MagnifyingGlassIcon",
									class: h(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), f(L, { label: "Status" }, {
							default: v(() => [f(R, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => O()],
								options: b,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					C(i).error ? (l(), y(z, {
						key: 0,
						errors: [C(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!te.value && !x.value.length ? (l(), y(B, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [f(P, {
							variant: "primary-outline",
							onClick: N
						}, {
							left: v((e) => [f(a, {
								name: "PlusIcon",
								class: h(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[6] ||= p(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (l(), y(ie, {
						key: 2,
						data: x.value,
						columns: T,
						loading: te.value,
						"placeholder-count": 5
					}, {
						"cell-reference": v(({ row: e }) => [f(re, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [p(m(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [p(m(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [f(re, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [p(m(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financial_summary": v(({ row: e }) => [d("div", Tr, [
							f(V, {
								amount: e.data.financed_total,
								currency: e.data.original_invoice.currency,
								class: "font-medium text-heading"
							}, null, 8, ["amount", "currency"]),
							t[9] ||= d("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (l(), u("p", Er, [t[7] ||= p(" Source paid: ", -1), f(V, {
								amount: e.data.already_paid_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0),
							e.data.down_payment_amount > 0 ? (l(), u("p", Dr, [t[8] ||= p(" Extra down payment: ", -1), f(V, {
								amount: e.data.down_payment_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0)
						])]),
						"cell-installment_summary": v(({ row: e }) => [d("div", Or, [
							d("p", kr, m(e.data.installment_progress.paid) + " / " + m(e.data.installment_progress.total) + " paid ", 1),
							d("div", Ar, [d("div", {
								class: "h-full bg-primary-500 transition-all",
								style: ee({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							d("p", jr, [t[10] ||= p(" Paid: ", -1), f(V, {
								amount: e.data.financial_progress.paid,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])]),
							d("p", Mr, [t[11] ||= p(" Balance: ", -1), f(V, {
								amount: e.data.financial_progress.outstanding,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])
						])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (l(), u("span", Nr, " Review required ")) : (l(), u("span", {
							key: 1,
							class: h(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", D(e.data.state)])
						}, m(E(e.data.state)), 3))]),
						"cell-actions": v(({ row: e }) => [f(U, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [d("span", Pr, [f(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								f(H, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [f(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[12] ||= p(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (l(), y(H, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [f(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[13] ||= p(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (l(), y(H, {
									key: 1,
									onClick: (t) => k(e.data)
								}, {
									default: v(() => [f(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[14] ||= p(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (l(), y(H, {
									key: 2,
									onClick: (t) => A(e.data)
								}, {
									default: v(() => [f(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[15] ||= p(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (l(), y(H, {
									key: 3,
									onClick: (t) => j(e.data)
								}, {
									default: v(() => [f(a, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[16] ||= p(" Delete Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					w.value.totalPages > 1 ? (l(), y(W, {
						key: 3,
						pagination: w.value,
						onPageChange: O
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Ir = { class: "space-y-6" }, Lr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Rr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, zr = { class: "space-y-4" }, Br = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Vr = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, Hr = { class: "flex justify-end" }, Ur = /* @__PURE__ */ c({
	__name: "PaymentPlanAdministration",
	setup(e) {
		let t = n(!0), i = n(!1), o = n(!1), s = n(null), c = r({ enabled: !0 });
		async function m() {
			t.value = !0, s.value = null;
			try {
				Object.assign(c, await G.getAdministrationSettings());
			} catch {
				s.value = "Unable to load Payment Plan administration settings.";
			} finally {
				t.value = !1;
			}
		}
		async function h() {
			i.value = !0, o.value = !1, s.value = null;
			try {
				Object.assign(c, await G.updateAdministrationSettings({ ...c })), o.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan administration settings.";
			} finally {
				i.value = !1;
			}
		}
		return a(m), (e, n) => {
			let r = _("BaseErrorAlert"), a = _("BaseSwitch"), m = _("BaseCard"), ee = _("BaseButton");
			return l(), u("div", Ir, [
				n[4] ||= d("div", null, [d("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plan Administration"), d("p", { class: "mt-1 text-sm text-muted" }, " Control instance-wide Payment Plan availability. Company settings still control tenant-level access. ")], -1),
				s.value ? (l(), y(r, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				o.value ? (l(), u("div", Lr, " Payment Plan administration settings were updated. ")) : g("", !0),
				t.value ? (l(), u("div", Rr, " Loading settings... ")) : (l(), u("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: x(h, ["prevent"])
				}, [f(m, null, {
					header: v(() => [...n[1] ||= [d("h3", { class: "font-semibold text-heading" }, "Global availability", -1)]]),
					default: v(() => [d("div", zr, [d("div", Br, [n[2] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable Payment Plan module actions"), d("div", { class: "text-sm text-muted" }, " When disabled, companies can still view existing plans, but no Payment Plan write actions, automatic invoice generation, reminders, or penalties run. ")], -1), f(a, {
						modelValue: c.enabled,
						"onUpdate:modelValue": n[0] ||= (e) => c.enabled = e
					}, null, 8, ["modelValue"])]), c.enabled ? g("", !0) : (l(), u("div", Vr, " Payment Plans are globally disabled. Company users cannot override this from company settings. "))])]),
					_: 1
				}), d("div", Hr, [f(ee, {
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
}), Wr = { class: "space-y-6" }, Gr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Kr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, qr = { class: "space-y-4" }, Jr = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, Yr = {
	key: 1,
	class: "rounded-lg bg-alert-warning-bg p-3 text-sm text-alert-warning-text"
}, Xr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Zr = ["disabled"], Qr = { class: "grid gap-4 md:grid-cols-2" }, $r = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ei = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ti = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ni = { class: "space-y-5" }, ri = { class: "flex flex-wrap gap-4" }, ii = { class: "flex flex-wrap gap-4" }, ai = { class: "flex flex-wrap gap-4" }, oi = { class: "flex flex-wrap gap-4" }, si = { class: "flex flex-wrap gap-4" }, ci = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, li = { class: "rounded-lg border border-line-light p-4" }, ui = { class: "flex items-center justify-between gap-4" }, di = { class: "space-y-4" }, fi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, pi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, mi = { class: "rounded-lg border border-line-light p-4 space-y-4" }, hi = { class: "flex items-center justify-between gap-4" }, gi = { class: "text-sm text-muted" }, _i = { class: "flex flex-wrap gap-4" }, vi = { class: "rounded-lg border border-line-light p-4 space-y-4" }, yi = { class: "flex items-center justify-between gap-4" }, bi = { class: "flex flex-wrap gap-4" }, xi = { class: "flex flex-wrap gap-4" }, Si = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Ci = { class: "flex items-center justify-between gap-4" }, wi = { class: "flex flex-wrap gap-4" }, Ti = { class: "flex flex-wrap gap-4" }, Ei = { class: "space-y-4" }, Di = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Oi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ki = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ai = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ji = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Mi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ni = { class: "flex justify-end" }, Pi = /* @__PURE__ */ c({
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
		], S = [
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
		], w = t(() => ee.filter((e) => h.allowed_frequencies.includes(e.id))), T = t(() => !h.global_enabled || !h.enable_payment_plans);
		function E(e, t) {
			let n = e.indexOf(t);
			if (n >= 0) {
				e.length > 1 && e.splice(n, 1);
				return;
			}
			e.push(t);
		}
		function D(e) {
			E(h.allowed_frequencies, e), h.allowed_frequencies.includes(h.default_frequency) || (h.default_frequency = h.allowed_frequencies[0]);
		}
		function O(e) {
			E(h.allowed_schedule_modes, e), h.allowed_schedule_modes.includes(h.default_schedule_mode) || (h.default_schedule_mode = h.allowed_schedule_modes[0]);
		}
		function k(e) {
			E(h.allowed_parent_invoice_statuses, e);
		}
		async function A() {
			i.value = !0, s.value = null;
			try {
				let e = await G.getSettings();
				Object.assign(h, e), M(e), re().catch(() => void 0);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function j() {
			o.value = !0, c.value = !1, s.value = null;
			try {
				let e = await G.updateSettings({ ...h });
				Object.assign(h, e), M(e), c.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(A), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), A = _("BaseSelectInput"), M = _("BaseInputGroup"), N = _("BaseInput"), P = _("BaseInputGrid"), F = _("BaseCheckbox"), I = _("BaseTextarea"), L = _("BaseButton");
			return l(), u("div", Wr, [
				t[88] ||= d("div", null, [d("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), d("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (l(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				c.value ? (l(), u("div", Gr, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (l(), u("div", Kr, " Loading settings... ")) : (l(), u("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: x(j, ["prevent"])
				}, [
					f(a, null, {
						header: v(() => [...t[64] ||= [d("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [d("div", qr, [h.global_enabled ? h.enable_payment_plans ? g("", !0) : (l(), u("div", Yr, " Payment Plans are disabled for this company. Enable them to edit configuration and use module actions. ")) : (l(), u("div", Jr, " Payment Plans are disabled globally by a super administrator. Company settings cannot be changed until global access is restored. ")), d("div", Xr, [t[65] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable Payment Plans for this company"), d("div", { class: "text-sm text-muted" }, "Controls whether this company can use Payment Plan actions and edit Payment Plan configuration.")], -1), f(r, {
							modelValue: h.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => h.enable_payment_plans = e,
							disabled: !h.global_enabled
						}, null, 8, ["modelValue", "disabled"])])])]),
						_: 1
					}),
					d("fieldset", {
						disabled: T.value,
						class: "space-y-6 disabled:opacity-60"
					}, [
						f(a, null, {
							header: v(() => [...t[66] ||= [d("h3", { class: "font-semibold text-heading" }, "Feature display", -1)]]),
							default: v(() => [d("div", Qr, [d("div", $r, [t[67] ||= d("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), f(r, {
								modelValue: h.show_payment_plan_panel_on_invoice_detail,
								"onUpdate:modelValue": t[1] ||= (e) => h.show_payment_plan_panel_on_invoice_detail = e
							}, null, 8, ["modelValue"])]), d("div", ei, [t[68] ||= d("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), f(r, {
								modelValue: h.show_create_payment_plan_on_invoice_create,
								"onUpdate:modelValue": t[2] ||= (e) => h.show_create_payment_plan_on_invoice_create = e
							}, null, 8, ["modelValue"])])])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[69] ||= [d("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
							default: v(() => [f(P, null, {
								default: v(() => [
									f(M, { label: "Invoice relationship" }, {
										default: v(() => [f(A, {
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
									f(M, { label: "Schedule mode" }, {
										default: v(() => [f(A, {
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
									f(M, { label: "Default frequency" }, {
										default: v(() => [f(A, {
											modelValue: h.default_frequency,
											"onUpdate:modelValue": t[5] ||= (e) => h.default_frequency = e,
											options: w.value,
											"value-prop": "id",
											"label-key": "label"
										}, null, 8, ["modelValue", "options"])]),
										_: 1
									}),
									h.default_frequency === "days" ? (l(), y(M, {
										key: 0,
										label: "Days between installments"
									}, {
										default: v(() => [f(N, {
											modelValue: h.default_frequency_interval_days,
											"onUpdate:modelValue": t[6] ||= (e) => h.default_frequency_interval_days = e,
											type: "number",
											min: "1",
											max: "3650",
											step: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0),
									f(M, { label: "Default installment count" }, {
										default: v(() => [f(N, {
											modelValue: h.default_installment_count,
											"onUpdate:modelValue": t[7] ||= (e) => h.default_installment_count = e,
											type: "number",
											min: "1",
											max: h.maximum_installment_count
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									}),
									f(M, { label: "First due date" }, {
										default: v(() => [f(A, {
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
									h.default_first_due_date_rule.includes("days_after") ? (l(), y(M, {
										key: 1,
										label: "Number of days"
									}, {
										default: v(() => [f(N, {
											modelValue: h.default_first_due_date_days,
											"onUpdate:modelValue": t[9] ||= (e) => h.default_first_due_date_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0),
									f(M, { label: "Generated invoice status" }, {
										default: v(() => [f(A, {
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
							}), d("div", ti, [t[70] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), d("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), f(r, {
								modelValue: h.auto_distribute_manual_installments,
								"onUpdate:modelValue": t[11] ||= (e) => h.auto_distribute_manual_installments = e
							}, null, 8, ["modelValue"])])]),
							_: 1
						}),
						f(a, null, {
							header: v(() => [...t[71] ||= [d("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
							default: v(() => [d("div", ni, [
								f(M, { label: "Allowed schedule modes" }, {
									default: v(() => [d("div", ri, [f(F, {
										"model-value": h.allowed_schedule_modes.includes("automatic"),
										label: "Automatic",
										"onUpdate:modelValue": t[12] ||= (e) => O("automatic")
									}, null, 8, ["model-value"]), f(F, {
										"model-value": h.allowed_schedule_modes.includes("manual"),
										label: "Manual",
										"onUpdate:modelValue": t[13] ||= (e) => O("manual")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								f(M, { label: "Allowed invoice relationships" }, {
									default: v(() => [d("div", ii, [f(F, {
										"model-value": h.allowed_invoice_relationship_modes.includes("child"),
										label: "Child invoice of parent",
										"onUpdate:modelValue": t[14] ||= (e) => E(h.allowed_invoice_relationship_modes, "child")
									}, null, 8, ["model-value"]), f(F, {
										"model-value": h.allowed_invoice_relationship_modes.includes("independent"),
										label: "Independent invoice",
										"onUpdate:modelValue": t[15] ||= (e) => E(h.allowed_invoice_relationship_modes, "independent")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								f(M, { label: "Allowed parent invoice statuses" }, {
									default: v(() => [d("div", ai, [(l(), u(b, null, te(S, (e) => f(F, {
										key: e.id,
										"model-value": h.allowed_parent_invoice_statuses.includes(e.id),
										label: e.label,
										"onUpdate:modelValue": (t) => k(e.id)
									}, null, 8, [
										"model-value",
										"label",
										"onUpdate:modelValue"
									])), 64))])]),
									_: 1
								}),
								f(M, { label: "Allowed frequencies" }, {
									default: v(() => [d("div", oi, [(l(), u(b, null, te(ee, (e) => f(F, {
										key: e.id,
										"model-value": h.allowed_frequencies.includes(e.id),
										label: e.label,
										"onUpdate:modelValue": (t) => D(e.id)
									}, null, 8, [
										"model-value",
										"label",
										"onUpdate:modelValue"
									])), 64))])]),
									_: 1
								}),
								f(P, null, {
									default: v(() => [
										f(M, { label: "Maximum installments" }, {
											default: v(() => [f(N, {
												modelValue: h.maximum_installment_count,
												"onUpdate:modelValue": t[16] ||= (e) => h.maximum_installment_count = e,
												type: "number",
												min: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(M, { label: "Overdue grace period (days)" }, {
											default: v(() => [f(N, {
												modelValue: h.overdue_grace_period_days,
												"onUpdate:modelValue": t[17] ||= (e) => h.overdue_grace_period_days = e,
												type: "number",
												min: "0"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(M, { label: "Minimum initial payment type" }, {
											default: v(() => [f(A, {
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
										f(M, { label: "Minimum initial payment" }, {
											default: v(() => [f(N, {
												modelValue: h.minimum_down_payment_value,
												"onUpdate:modelValue": t[19] ||= (e) => h.minimum_down_payment_value = e,
												type: "number",
												min: "0",
												max: h.minimum_down_payment_type === "percentage" ? 100 : void 0,
												step: h.minimum_down_payment_type === "percentage" ? "0.01" : C($)(C(z)())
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
								f(M, { label: "Allowed interest types" }, {
									default: v(() => [d("div", si, [
										f(F, {
											"model-value": h.allowed_interest_types.includes("none"),
											label: "None",
											"onUpdate:modelValue": t[20] ||= (e) => E(h.allowed_interest_types, "none")
										}, null, 8, ["model-value"]),
										f(F, {
											"model-value": h.allowed_interest_types.includes("percentage"),
											label: "Percentage",
											"onUpdate:modelValue": t[21] ||= (e) => E(h.allowed_interest_types, "percentage")
										}, null, 8, ["model-value"]),
										f(F, {
											"model-value": h.allowed_interest_types.includes("fixed"),
											label: "Fixed amount",
											"onUpdate:modelValue": t[22] ||= (e) => E(h.allowed_interest_types, "fixed")
										}, null, 8, ["model-value"])
									])]),
									_: 1
								}),
								f(P, null, {
									default: v(() => [f(M, { label: "Default interest type" }, {
										default: v(() => [f(A, {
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
									}), f(M, { label: "Maximum interest percentage" }, {
										default: v(() => [f(N, {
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
								d("div", ci, [t[72] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Require initial payment"), d("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), f(r, {
									modelValue: h.require_down_payment,
									"onUpdate:modelValue": t[25] ||= (e) => h.require_down_payment = e
								}, null, 8, ["modelValue"])]),
								d("div", li, [d("div", ui, [t[73] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), d("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), f(r, {
									modelValue: h.enable_overdue_penalties,
									"onUpdate:modelValue": t[26] ||= (e) => h.enable_overdue_penalties = e
								}, null, 8, ["modelValue"])]), h.enable_overdue_penalties ? (l(), y(P, {
									key: 0,
									class: "mt-4"
								}, {
									default: v(() => [
										f(M, { label: "Penalty type" }, {
											default: v(() => [f(A, {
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
										h.overdue_penalty_type === "percentage" ? (l(), y(M, {
											key: 0,
											label: "Penalty percentage"
										}, {
											default: v(() => [f(N, {
												modelValue: h.overdue_penalty_percentage,
												"onUpdate:modelValue": t[28] ||= (e) => h.overdue_penalty_percentage = e,
												type: "number",
												min: "0",
												max: "100",
												step: "0.01"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : (l(), y(M, {
											key: 1,
											label: "Penalty amount"
										}, {
											default: v(() => [f(N, {
												modelValue: h.overdue_penalty_amount,
												"onUpdate:modelValue": t[29] ||= (e) => h.overdue_penalty_amount = e,
												type: "number",
												min: "0",
												step: C($)(C(z)())
											}, null, 8, ["modelValue", "step"])]),
											_: 1
										})),
										f(M, { label: "Maximum penalty amount per charge (0 = no limit)" }, {
											default: v(() => [f(N, {
												modelValue: h.overdue_penalty_max_amount,
												"onUpdate:modelValue": t[30] ||= (e) => h.overdue_penalty_max_amount = e,
												type: "number",
												min: "0",
												step: C($)(C(z)())
											}, null, 8, ["modelValue", "step"])]),
											_: 1
										}),
										f(M, { label: "Apply penalty to" }, {
											default: v(() => [f(A, {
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
										f(M, { label: "Calculate penalty from" }, {
											default: v(() => [f(A, {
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
										f(M, { label: "Penalty invoice status" }, {
											default: v(() => [f(A, {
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
							default: v(() => [d("div", di, [
								f(M, { label: "Payment Plan reference format" }, {
									default: v(() => [f(N, {
										modelValue: h.payment_plan_reference_format,
										"onUpdate:modelValue": t[34] ||= (e) => h.payment_plan_reference_format = e
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(M, { label: "Installment invoice reference format" }, {
									default: v(() => [f(N, {
										modelValue: h.installment_invoice_reference_format,
										"onUpdate:modelValue": t[35] ||= (e) => h.installment_invoice_reference_format = e
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(M, { label: "Generated invoice item name" }, {
									default: v(() => [f(I, {
										modelValue: h.generated_invoice_item_name_template,
										"onUpdate:modelValue": t[36] ||= (e) => h.generated_invoice_item_name_template = e,
										rows: "2"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								f(P, null, {
									default: v(() => [
										f(M, { label: "Template source" }, {
											default: v(() => [f(A, {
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
										f(M, { label: "Attachment" }, {
											default: v(() => [f(A, {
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
										f(M, { label: "Generate before due date (days)" }, {
											default: v(() => [f(N, {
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
								d("div", fi, [t[75] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), d("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), f(r, {
									modelValue: h.automatically_generate_due_invoices,
									"onUpdate:modelValue": t[40] ||= (e) => h.automatically_generate_due_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", pi, [t[76] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Email generated invoices"), d("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), f(r, {
									modelValue: h.automatically_email_generated_invoices,
									"onUpdate:modelValue": t[41] ||= (e) => h.automatically_email_generated_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", mi, [d("div", hi, [d("div", null, [t[77] ||= d("div", { class: "font-medium text-heading" }, "Notify for penalty invoices", -1), d("div", gi, m(h.penalty_invoice_status === "draft" ? "Delivery starts when the draft is released." : "Notify when a penalty invoice is issued."), 1)]), f(r, {
									modelValue: h.penalty_invoice_auto_email,
									"onUpdate:modelValue": t[42] ||= (e) => h.penalty_invoice_auto_email = e
								}, null, 8, ["modelValue"])]), h.penalty_invoice_auto_email ? (l(), y(P, { key: 0 }, {
									default: v(() => [f(M, { label: "Recipients" }, {
										default: v(() => [d("div", _i, [f(F, {
											modelValue: h.penalty_invoice_notify_customer,
											"onUpdate:modelValue": t[43] ||= (e) => h.penalty_invoice_notify_customer = e,
											label: "Customer"
										}, null, 8, ["modelValue"]), f(F, {
											modelValue: h.penalty_invoice_notify_company_users,
											"onUpdate:modelValue": t[44] ||= (e) => h.penalty_invoice_notify_company_users = e,
											label: "Company users"
										}, null, 8, ["modelValue"])])]),
										_: 1
									}), f(M, { label: "Attachment" }, {
										default: v(() => [f(F, {
											modelValue: h.penalty_invoice_attach_pdf,
											"onUpdate:modelValue": t[45] ||= (e) => h.penalty_invoice_attach_pdf = e,
											label: "Attach PDF to customer email"
										}, null, 8, ["modelValue"])]),
										_: 1
									})]),
									_: 1
								})) : g("", !0)]),
								f(M, { label: "Generated invoice notes" }, {
									default: v(() => [f(I, {
										modelValue: h.generated_invoice_notes_template,
										"onUpdate:modelValue": t[46] ||= (e) => h.generated_invoice_notes_template = e,
										rows: "3"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d("div", vi, [d("div", yi, [t[78] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Before installment due date"), d("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), f(r, {
									modelValue: h.notify_before_installment_due,
									"onUpdate:modelValue": t[47] ||= (e) => h.notify_before_installment_due = e
								}, null, 8, ["modelValue"])]), h.notify_before_installment_due ? (l(), y(P, { key: 0 }, {
									default: v(() => [
										f(M, { label: "Days before due date" }, {
											default: v(() => [f(N, {
												modelValue: h.notify_before_installment_due_days,
												"onUpdate:modelValue": t[48] ||= (e) => h.notify_before_installment_due_days = e,
												type: "number",
												min: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										}),
										f(M, { label: "Recipients" }, {
											default: v(() => [d("div", bi, [f(F, {
												"model-value": h.notify_before_installment_due_recipients.includes("customer"),
												label: "Customer",
												"onUpdate:modelValue": t[49] ||= (e) => E(h.notify_before_installment_due_recipients, "customer")
											}, null, 8, ["model-value"]), f(F, {
												"model-value": h.notify_before_installment_due_recipients.includes("company_users"),
												label: "Company users",
												"onUpdate:modelValue": t[50] ||= (e) => E(h.notify_before_installment_due_recipients, "company_users")
											}, null, 8, ["model-value"])])]),
											_: 1
										}),
										f(M, { label: "Channels" }, {
											default: v(() => [d("div", xi, [f(F, {
												"model-value": h.notify_before_installment_due_channels.includes("email"),
												label: "Email",
												"onUpdate:modelValue": t[51] ||= (e) => E(h.notify_before_installment_due_channels, "email")
											}, null, 8, ["model-value"]), f(F, {
												"model-value": h.notify_before_installment_due_channels.includes("in_app"),
												label: "In-app",
												"onUpdate:modelValue": t[52] ||= (e) => E(h.notify_before_installment_due_channels, "in_app")
											}, null, 8, ["model-value"])])]),
											_: 1
										})
									]),
									_: 1
								})) : g("", !0)]),
								d("div", Si, [d("div", Ci, [t[79] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), d("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), f(r, {
									modelValue: h.notify_when_installment_invoice_generated,
									"onUpdate:modelValue": t[53] ||= (e) => h.notify_when_installment_invoice_generated = e
								}, null, 8, ["modelValue"])]), h.notify_when_installment_invoice_generated ? (l(), y(P, { key: 0 }, {
									default: v(() => [f(M, { label: "Recipients" }, {
										default: v(() => [d("div", wi, [f(F, {
											"model-value": h.notify_when_installment_invoice_generated_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[54] ||= (e) => E(h.notify_when_installment_invoice_generated_recipients, "customer")
										}, null, 8, ["model-value"]), f(F, {
											"model-value": h.notify_when_installment_invoice_generated_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[55] ||= (e) => E(h.notify_when_installment_invoice_generated_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}), f(M, { label: "Channels" }, {
										default: v(() => [d("div", Ti, [f(F, {
											"model-value": h.notify_when_installment_invoice_generated_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[56] ||= (e) => E(h.notify_when_installment_invoice_generated_channels, "email")
										}, null, 8, ["model-value"]), f(F, {
											"model-value": h.notify_when_installment_invoice_generated_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[57] ||= (e) => E(h.notify_when_installment_invoice_generated_channels, "in_app")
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
							default: v(() => [d("div", Ei, [
								d("div", Di, [t[81] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show Payment Plans"), d("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), f(r, {
									modelValue: h.show_payment_plans_in_customer_portal,
									"onUpdate:modelValue": t[58] ||= (e) => h.show_payment_plans_in_customer_portal = e
								}, null, 8, ["modelValue"])]),
								d("div", Oi, [t[82] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show future installments"), d("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), f(r, {
									modelValue: h.show_future_installments_in_customer_portal,
									"onUpdate:modelValue": t[59] ||= (e) => h.show_future_installments_in_customer_portal = e
								}, null, 8, ["modelValue"])]),
								d("div", ki, [t[83] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), d("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), f(r, {
									modelValue: h.allow_customer_download_generated_invoices,
									"onUpdate:modelValue": t[60] ||= (e) => h.allow_customer_download_generated_invoices = e
								}, null, 8, ["modelValue"])]),
								d("div", Ai, [t[84] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), d("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), f(r, {
									modelValue: h.show_interest_down_payment_breakdown,
									"onUpdate:modelValue": t[61] ||= (e) => h.show_interest_down_payment_breakdown = e
								}, null, 8, ["modelValue"])]),
								d("div", ji, [t[85] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow editing active plans"), d("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), f(r, {
									modelValue: h.allow_editing_active_plans,
									"onUpdate:modelValue": t[62] ||= (e) => h.allow_editing_active_plans = e
								}, null, 8, ["modelValue"])]),
								d("div", Mi, [t[86] ||= d("div", null, [d("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), d("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), f(r, {
									modelValue: h.allow_cancelling_active_plans,
									"onUpdate:modelValue": t[63] ||= (e) => h.allow_cancelling_active_plans = e
								}, null, 8, ["modelValue"])])
							])]),
							_: 1
						})
					], 8, Zr),
					d("div", Ni, [f(L, {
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
function Fi(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: w(Pi),
		meta: { isOwner: !0 }
	}), e.registerAdminSettingsPage?.({
		id: "payment-plan-administration",
		path: "payment-plan",
		title: "Payment Plan",
		icon: "DocumentTextIcon",
		priority: 85,
		component: w(Ur),
		meta: { isSuperAdmin: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: w(Fr),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: w(gt),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: w(Wn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: w(wr),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/host.ts
function Ii(e) {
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
function Li(e) {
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
var Ri = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, zi = { class: "flex flex-wrap items-start justify-between gap-3" }, Bi = { class: "text-base font-semibold text-heading" }, Vi = { class: "mt-1 text-sm text-subtle" }, Hi = {
	key: 1,
	class: "text-right text-sm"
}, Ui = { class: "font-semibold text-heading" }, Wi = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, Gi = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Ki = { class: "font-semibold text-heading" }, qi = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Ji = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Yi = { class: "flex flex-wrap items-center justify-between gap-3" }, Xi = { class: "flex flex-wrap items-center gap-5" }, Zi = { class: "mt-4 max-w-md" }, Qi = { class: "mt-4" }, $i = {
	key: 0,
	class: "grid gap-3 md:grid-cols-4"
}, ea = {
	key: 1,
	class: "space-y-3"
}, ta = { class: "grid gap-3 md:grid-cols-4" }, na = { class: "overflow-x-auto rounded-lg border border-line-default" }, ra = { class: "min-w-full divide-y divide-line-light text-sm" }, ia = { class: "divide-y divide-line-light" }, aa = { class: "w-12 px-3 py-2 text-body" }, oa = { class: "min-w-44 px-3 py-2" }, sa = { class: "min-w-44 px-3 py-2" }, ca = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, la = { class: "ms-2 font-semibold text-heading" }, ua = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, da = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, fa = { class: "grid gap-2 text-sm sm:grid-cols-3" }, pa = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ma = { class: "font-semibold text-heading" }, ha = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ga = { class: "font-semibold text-heading" }, _a = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, va = { class: "text-subtle" }, ya = { class: "font-semibold text-heading" }, ba = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlan",
	props: {
		context: {},
		showToggle: { type: Boolean }
	},
	setup(e) {
		let n = e, r = A, o = [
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
			let e = N()?.allowed_frequencies;
			return e?.length ? o.filter((t) => e.includes(t.id)) : o;
		}), p = t(() => {
			let e = N()?.allowed_invoice_relationship_modes, t = [{
				id: "child",
				label: "Child invoice of parent"
			}, {
				id: "independent",
				label: "Independent invoice"
			}];
			return e?.length ? t.filter((t) => e.includes(t.id)) : t;
		}), ee = t(() => N()?.maximum_interest_percentage ?? 100), x = t(() => N()?.maximum_installment_count ?? 36), S = t(() => Li(n.context.currencyCode())), w = t(() => {
			let e = N();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(k.value * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, S.value) : 0;
		}), T = [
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
		], E = t(() => {
			let e = N()?.allowed_interest_types;
			return e?.length ? T.filter((t) => e.includes(t.id)) : T;
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && P() && N()?.show_create_payment_plan_on_invoice_create === !0), k = t(() => Math.max(0, Math.round(n.context.total() ?? 0))), I = t(() => Math.min(k.value, Z(r.downPaymentAmount, S.value))), L = t(() => Q(w.value, S.value)), R = t(() => Math.max(0, k.value - I.value)), ne = t(() => r.interestType === "percentage" ? Math.round(R.value * H(r.interestRate) / 100) : r.interestType === "fixed" ? Z(r.interestAmount, S.value) : 0), z = t(() => R.value + ne.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), re = t(() => r.manualInstallments.reduce((e, t) => e + Z(t.amount, S.value), 0)), V = t(() => z.value - re.value);
		function H(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function U(e) {
			return le(e, S.value);
		}
		function ie() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function W(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function K(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), r.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(r.frequencyIntervalDays) || 1)), W(t));
		}
		function q() {
			let e = ie(), t = Math.floor(z.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? z.value - n : t;
				r.amount = Q(Math.max(0, a), S.value), n += a;
			});
		}
		function J(e = !1, t = !0) {
			let n = ie();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: K(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = K(t);
			}), t && q();
		}
		function Y(e) {
			let t = Z(r.manualInstallments[e]?.amount ?? 0, S.value), n = re.value - t;
			return Q(Math.max(0, z.value - n), S.value);
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && J(!1, N()?.auto_distribute_manual_installments === !0);
		}), i(() => [
			r.frequency,
			r.frequencyIntervalDays,
			r.firstDueDate
		], () => {
			r.scheduleType === "manual" && J(!0, !1);
		}), i(z, () => {
			r.scheduleType === "manual" && J(!1, N()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await G.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || w.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = F(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), s(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), w = _("BaseRadio");
			return O.value && (e.showToggle || C(r).enabled) ? (l(), u("section", Ri, [d("div", zi, [d("div", null, [d("h2", Bi, m(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), d("p", Vi, m(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (l(), y(i, {
				key: 0,
				modelValue: C(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => C(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (l(), u("div", Hi, [n[18] ||= d("div", { class: "text-subtle" }, "Invoice total", -1), d("div", Ui, m(U(k.value)), 1)]))]), C(r).enabled ? (l(), u("div", Wi, [
				e.showToggle ? (l(), u("div", Gi, [n[19] ||= d("span", { class: "text-subtle" }, "Invoice total", -1), d("span", Ki, m(U(k.value)), 1)])) : g("", !0),
				d("div", qi, [
					f(o, { label: "Additional down payment" }, {
						default: v(() => [f(a, {
							modelValue: C(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => C(r).downPaymentAmount = e,
							type: "number",
							min: L.value,
							max: C(Q)(k.value, S.value),
							step: C($)(S.value)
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
							modelValue: C(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => C(r).interestType = e,
							options: E.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}),
					C(r).interestType === "percentage" ? (l(), y(o, {
						key: 0,
						label: "Interest rate (%)"
					}, {
						default: v(() => [f(a, {
							modelValue: C(r).interestRate,
							"onUpdate:modelValue": n[3] ||= (e) => C(r).interestRate = e,
							type: "number",
							min: "0",
							max: ee.value,
							step: C($)(S.value),
							"inline-addon": "%"
						}, null, 8, [
							"modelValue",
							"max",
							"step"
						])]),
						_: 1
					})) : g("", !0),
					C(r).interestType === "fixed" ? (l(), y(o, {
						key: 1,
						label: "Interest amount"
					}, {
						default: v(() => [f(a, {
							modelValue: C(r).interestAmount,
							"onUpdate:modelValue": n[4] ||= (e) => C(r).interestAmount = e,
							type: "number",
							min: "0",
							step: "0.01"
						}, null, 8, ["modelValue"])]),
						_: 1
					})) : g("", !0)
				]),
				d("div", Ji, [
					d("div", Yi, [n[20] ||= d("div", null, [d("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), d("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), d("div", Xi, [D.value.includes("automatic") ? (l(), y(w, {
						key: 0,
						id: "invoice-create-schedule-automatic",
						modelValue: C(r).scheduleType,
						"onUpdate:modelValue": n[5] ||= (e) => C(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "automatic",
						label: "Automatic"
					}, null, 8, ["modelValue"])) : g("", !0), D.value.includes("manual") ? (l(), y(w, {
						key: 1,
						id: "invoice-create-schedule-manual",
						modelValue: C(r).scheduleType,
						"onUpdate:modelValue": n[6] ||= (e) => C(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "manual",
						label: "Manual"
					}, null, 8, ["modelValue"])) : g("", !0)])]),
					d("div", Zi, [f(o, { label: "Invoice relationship" }, {
						default: v(() => [f(s, {
							modelValue: C(r).invoiceGenerationMode,
							"onUpdate:modelValue": n[7] ||= (e) => C(r).invoiceGenerationMode = e,
							options: p.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					})]),
					d("div", Qi, [C(r).scheduleType === "automatic" ? (l(), u("div", $i, [
						f(o, { label: "Installments" }, {
							default: v(() => [f(a, {
								modelValue: C(r).installmentCount,
								"onUpdate:modelValue": n[8] ||= (e) => C(r).installmentCount = e,
								type: "number",
								min: "1",
								max: x.value,
								step: "1"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						f(o, { label: "Frequency" }, {
							default: v(() => [f(s, {
								modelValue: C(r).frequency,
								"onUpdate:modelValue": n[9] ||= (e) => C(r).frequency = e,
								options: c.value,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue", "options"])]),
							_: 1
						}),
						C(r).frequency === "days" ? (l(), y(o, {
							key: 0,
							label: "Days between installments",
							required: ""
						}, {
							default: v(() => [f(a, {
								modelValue: C(r).frequencyIntervalDays,
								"onUpdate:modelValue": n[10] ||= (e) => C(r).frequencyIntervalDays = e,
								type: "number",
								min: "1",
								max: "3650",
								step: "1"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						f(o, { label: "First due date" }, {
							default: v(() => [f(a, {
								modelValue: C(r).firstDueDate,
								"onUpdate:modelValue": [n[11] ||= (e) => C(r).firstDueDate = e, n[12] ||= (e) => C(r).firstDueDateTouched = !0],
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					])) : g("", !0), C(r).scheduleType === "manual" ? (l(), u("div", ea, [
						d("div", ta, [
							f(o, { label: "Installments" }, {
								default: v(() => [f(a, {
									modelValue: C(r).installmentCount,
									"onUpdate:modelValue": n[13] ||= (e) => C(r).installmentCount = e,
									type: "number",
									min: "1",
									max: x.value,
									step: "1"
								}, null, 8, ["modelValue", "max"])]),
								_: 1
							}),
							f(o, { label: "Frequency" }, {
								default: v(() => [f(s, {
									modelValue: C(r).frequency,
									"onUpdate:modelValue": n[14] ||= (e) => C(r).frequency = e,
									options: c.value,
									"value-prop": "id",
									"label-key": "label"
								}, null, 8, ["modelValue", "options"])]),
								_: 1
							}),
							C(r).frequency === "days" ? (l(), y(o, {
								key: 0,
								label: "Days between installments",
								required: ""
							}, {
								default: v(() => [f(a, {
									modelValue: C(r).frequencyIntervalDays,
									"onUpdate:modelValue": n[15] ||= (e) => C(r).frequencyIntervalDays = e,
									type: "number",
									min: "1",
									max: "3650",
									step: "1"
								}, null, 8, ["modelValue"])]),
								_: 1
							})) : g("", !0),
							f(o, { label: "First due date" }, {
								default: v(() => [f(a, {
									modelValue: C(r).firstDueDate,
									"onUpdate:modelValue": [n[16] ||= (e) => C(r).firstDueDate = e, n[17] ||= (e) => C(r).firstDueDateTouched = !0],
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						]),
						d("div", na, [d("table", ra, [n[21] ||= d("thead", { class: "bg-surface-secondary text-left text-muted" }, [d("tr", null, [
							d("th", { class: "px-3 py-2 font-medium" }, "#"),
							d("th", { class: "px-3 py-2 font-medium" }, "Date"),
							d("th", { class: "px-3 py-2 font-medium" }, "Amount")
						])], -1), d("tbody", ia, [(l(!0), u(b, null, te(C(r).manualInstallments, (e, t) => (l(), u("tr", { key: t }, [
							d("td", aa, m(t + 1), 1),
							d("td", oa, [f(a, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							d("td", sa, [f(a, {
								modelValue: e.amount,
								"onUpdate:modelValue": (t) => e.amount = t,
								type: "number",
								min: C($)(S.value),
								max: Y(t),
								step: C($)(S.value)
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"min",
								"max",
								"step"
							])])
						]))), 128))])])]),
						d("div", ca, [d("div", null, [n[22] ||= d("span", { class: "text-subtle" }, "Allocated:", -1), d("span", la, m(U(re.value)), 1)]), d("div", null, [n[23] ||= d("span", { class: "text-subtle" }, "Remaining:", -1), d("span", { class: h(["ms-2 font-semibold", V.value === 0 ? "text-heading" : "text-alert-error-text"]) }, m(U(Math.abs(V.value))), 3)])]),
						V.value > 0 ? (l(), u("p", ua, " Manual installment amounts must allocate the full financed total. ")) : V.value < 0 ? (l(), u("p", da, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
					])) : g("", !0)])
				]),
				d("div", fa, [
					d("div", pa, [n[24] ||= d("div", { class: "text-subtle" }, "Financed amount", -1), d("div", ma, m(U(R.value)), 1)]),
					d("div", ha, [n[25] ||= d("div", { class: "text-subtle" }, "Interest amount", -1), d("div", ga, m(U(ne.value)), 1)]),
					d("div", _a, [d("div", va, m(C(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), d("div", ya, m(U(C(r).scheduleType === "automatic" ? B.value : re.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), xa = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, Sa = /* @__PURE__ */ c({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && P() && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (l(), u("label", xa, [f(n, {
				modelValue: C(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => C(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= d("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), Ca = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => Ii(r.context.record())), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			return s.value && o.value.length === 0 && e !== null && r.context.can("payment-plan:create") && P() && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function u(e) {
			s.value = !1;
			try {
				o.value = (await G.byInvoice(e)).data;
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
}), wa = { class: "flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3" }, Ta = {
	key: 0,
	class: "min-w-0 flex-1 divide-y divide-line-light"
}, Ea = { class: "shrink-0 font-medium text-primary-600 hover:text-primary-700" }, Da = { class: "min-w-0 truncate text-muted" }, Oa = /* @__PURE__ */ c({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => Ii(r.context.record())), o = n([]), s = n(!1), c = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create") || !P() || N()?.show_payment_plan_panel_on_invoice_detail !== !0) return !1;
			let t = o.value.some((t) => t.original_invoice.id === e.id);
			return e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null && !t;
		});
		async function h(e) {
			try {
				o.value = (await G.byInvoice(e)).data, s.value = !0;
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
			return C(N)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (c.value || o.value.length) ? (l(), y(i, {
				key: 0,
				"container-class": "p-0"
			}, {
				default: v(() => [d("div", wa, [t[1] ||= d("span", { class: "shrink-0 text-sm font-medium text-heading" }, " Payment Plans ", -1), o.value.length ? (l(), u("div", Ta, [(l(!0), u(b, null, te(o.value, (e) => (l(), y(r, {
					key: e.id,
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "flex min-w-0 items-center gap-2 py-1 text-sm first:pt-0 last:pb-0"
				}, {
					default: v(() => [
						d("span", Ea, m(e.reference), 1),
						d("span", Da, m(e.status) + " · " + m(e.installment_progress.paid) + " / " + m(e.installment_progress.total) + " installments | " + m(ee(e)) + ". ", 1),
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
}), ka = /* @__PURE__ */ c({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n([]), o = t(() => Ii(r.context.record())), s = t(() => i.value[0] ?? null), c = t(() => {
			let e = o.value;
			return s.value === null && e !== null && r.context.can("payment-plan:create") && P() && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function d() {
			let e = o.value;
			if (!(!e || !r.context.can("payment-plan:view"))) try {
				i.value = (await G.byInvoice(e.id)).data;
			} catch {
				i.value = [];
			}
		}
		return a(() => {
			d();
		}), (e, t) => {
			let n = _("BaseIcon"), r = _("BaseDropdownItem");
			return l(), u(b, null, [s.value?.actions.view ? (l(), y(r, {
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
function Aa(e) {
	e.registerCreateAction?.({
		id: "payment-plan.create",
		label: "New Payment Plan",
		icon: "DocumentTextIcon",
		to: "/admin/modules/payment-plan/create",
		ability: "payment-plan:create",
		visible: P
	}), e.registerEntityAction("invoice", "list", {
		id: "payment-plan.invoice-action",
		priority: 80,
		component: ka
	}), e.registerEntityAction("invoice", "detail", {
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: Ca
	}), e.registerEntityAction("invoice", "form", {
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: Sa
	}), e.registerEntityFormSection("invoice", {
		id: "payment-plan.invoice-create",
		priority: 80,
		component: ba,
		props: { showToggle: !1 }
	}), e.registerEntitySaveHook("invoice", {
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || !P() || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			let r = Li(n.currencyCode()), i = n.total() ?? 0;
			try {
				let e = await G.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(i, Z(A.downPaymentAmount, r)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(ja(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? Z(A.interestAmount, r) : 0,
					schedule_type: A.scheduleType,
					invoice_generation_mode: A.invoiceGenerationMode,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					frequency_interval_days: A.frequency === "days" ? Math.max(1, Math.trunc(Number(A.frequencyIntervalDays) || 1)) : void 0,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Z(e.amount, r)
					})) : void 0
				});
				await R().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", Ma(n)), await R().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerEntityPanel("invoice", {
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: Oa,
		props: { showCreateAction: !1 },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function ja(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function Ma(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	I(n.client, t), G.setClient(n.client), n.on?.("company:changing", () => {
		B();
	}), Fi(n), Aa(n), G.getSettings().then(M).catch(() => void 0);
});
//#endregion
