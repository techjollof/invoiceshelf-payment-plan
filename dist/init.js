//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onBeforeUnmount, s = e.defineComponent, c = e.openBlock, l = e.createElementBlock, u = e.createElementVNode, d = e.createVNode, f = e.createTextVNode, p = e.toDisplayString, m = e.normalizeClass, h = e.normalizeStyle, g = e.createCommentVNode, _ = e.resolveComponent;
e.resolveDynamicComponent;
var v = e.withCtx, y = e.createBlock;
e.createSlots;
var b = e.renderList, x = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps;
var ee = e.withModifiers, S = e.withKeys;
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
	let n = P(k.value, e, t);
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
function P(e, t, n) {
	let r = e?.default_first_due_date_rule ?? "invoice_due_date", i = Math.max(0, e?.default_first_due_date_days ?? 0);
	if (r === "invoice_due_date" && n) return n.slice(0, 10);
	let a = r === "days_after_invoice_date" && t ? /* @__PURE__ */ new Date(`${t.slice(0, 10)}T00:00:00`) : /* @__PURE__ */ new Date();
	return (r === "days_after_confirmation" || r === "days_after_invoice_date") && a.setDate(a.getDate() + i), H(a);
}
function F(e, t) {
	T = e, E = t, D.value = null, O = null;
}
function I() {
	if (!T) throw Error("Payment Plan runtime has not been initialized.");
	return T;
}
function L() {
	if (!E) throw Error("Payment Plan router has not been initialized.");
	return E;
}
function R() {
	return L().currentRoute.value;
}
function z() {
	return D.value;
}
function B() {
	D.value = null, O = null;
}
async function te() {
	if (D.value) return D.value;
	if (O) return O;
	let e = I().get("/api/v1/bootstrap").then((t) => (O === e && (D.value = t.data.current_company_currency ?? null), t.data.current_company_currency ?? null)).catch((t) => {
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
var U = "/api/v1/payment-plans", W = /* @__PURE__ */ new Map(), G = null, K = {
	client: null,
	setClient(e) {
		this.client = e, W.clear(), G = null;
	},
	async list(e = {}) {
		let t = this.client ?? I(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${U}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? I()).get(`${U}/${e}`)).data.data;
	},
	async byInvoice(e) {
		let t = W.get(e);
		if (t) return t;
		let n = (this.client ?? I()).get(`${U}/by-invoice/${e}`).then((e) => e.data).catch((t) => {
			throw W.delete(e), t;
		});
		return W.set(e, n), n;
	},
	async searchEligibleInvoices(e = "", t = 20) {
		return (await (this.client ?? I()).get(`${U}/eligible-invoices`, { params: {
			search: e,
			limit: t
		} })).data;
	},
	async getEligibleInvoice(e) {
		return (await (this.client ?? I()).get(`${U}/eligible-invoices/${e}`)).data.data;
	},
	async create(e) {
		let t = await (this.client ?? I()).post(U, e);
		return W.delete(e.original_invoice_id), t.data.data;
	},
	async update(e, t) {
		return (await (this.client ?? I()).put(`${U}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? I()).post(`${U}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? I()).post(`${U}/${e}/cancel`)).data;
	},
	async delete(e) {
		return (await (this.client ?? I()).delete(`${U}/${e}`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? I()).get(`${U}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? I()).get(`${U}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async deleteInstallment(e, t) {
		return (await (this.client ?? I()).delete(`${U}/${e}/installments/${t}`)).data.data;
	},
	async mergeInstallments(e, t, n) {
		return (await (this.client ?? I()).post(`${U}/${e}/installments/merge`, {
			installment_ids: t,
			due_date: n || void 0
		})).data.data;
	},
	async splitInstallment(e, t, n) {
		return (await (this.client ?? I()).post(`${U}/${e}/installments/${t}/split`, { installments: n })).data.data;
	},
	async rescheduleInstallments(e, t) {
		return (await (this.client ?? I()).put(`${U}/${e}/installments/reschedule`, { installments: t })).data.data;
	},
	async recalculateSchedule(e) {
		return (await (this.client ?? I()).post(`${U}/${e}/installments/recalculate`)).data.data;
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? I()).post(`${U}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? I()).post(`${U}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return G || (G = (this.client ?? I()).get(`${U}/settings`).then((e) => e.data.data).catch((e) => {
			throw G = null, e;
		}), G);
	},
	async updateSettings(e) {
		let t = await (this.client ?? I()).put(`${U}/settings`, e);
		return G = Promise.resolve(t.data.data), t.data.data;
	}
}, q = n([]), J = n(null), ne = n(null), Y = n(!1), X = n(null), re = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ie() {
	let e = t(() => q.value);
	async function n(e = {}) {
		Y.value = !0, X.value = null;
		try {
			let t = await K.list(e);
			q.value = t.data, t.meta && (re.value = t.meta);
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
			return ne.value = t, t;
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
		J.value = null, ne.value = null;
	}
	function b() {
		X.value = null;
	}
	return r({
		plans: q,
		currentPlan: J,
		progress: ne,
		loading: Y,
		error: X,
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
function ae(e) {
	return Math.max(0, Math.trunc(e?.precision ?? 2));
}
function oe(e) {
	return 10 ** ae(e);
}
function Z(e, t) {
	let n = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(n) ? Math.round(n * oe(t)) : 0;
}
function Q(e, t) {
	return (e / oe(t)).toFixed(ae(t));
}
function $(e) {
	let t = ae(e);
	return t === 0 ? "1" : `0.${"0".repeat(t - 1)}1`;
}
function se(e, t) {
	let n = ae(t), r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = Q(e, t).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "flex flex-wrap items-center justify-between gap-4" }, le = { class: "text-lg font-medium text-heading" }, ue = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, de = { class: "space-y-6" }, fe = {
	key: 0,
	class: "space-y-4"
}, pe = {
	key: 1,
	class: "space-y-4"
}, me = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, he = { class: "flex items-center justify-between gap-3" }, ge = { class: "flex items-center justify-between gap-3" }, _e = { class: "flex items-center justify-between gap-3" }, ve = {
	key: 2,
	class: "space-y-4"
}, ye = { class: "space-y-3" }, be = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, xe = { class: "flex justify-between" }, Se = { class: "flex justify-between" }, Ce = { class: "flex justify-between border-t border-line-default pt-2" }, we = {
	key: 3,
	class: "space-y-4"
}, Te = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Ee = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, De = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Oe = { class: "overflow-x-auto rounded-lg border border-line-default" }, ke = { class: "min-w-full divide-y divide-line-default" }, Ae = { class: "divide-y divide-line-light" }, je = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Me = { class: "px-4 py-3" }, Ne = { class: "px-4 py-3" }, Pe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Fe = { class: "flex justify-between" }, Ie = { class: "flex justify-between" }, Le = { class: "flex justify-between" }, Re = {
	key: 0,
	class: "text-alert-error-text"
}, ze = {
	key: 1,
	class: "text-alert-warning-text"
}, Be = {
	key: 4,
	class: "space-y-4"
}, Ve = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, He = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ue = { class: "font-medium text-heading" }, We = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ge = { class: "font-medium text-heading" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ye = { class: "font-medium text-heading" }, Xe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ze = { class: "font-medium text-heading" }, Qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, $e = { class: "font-medium text-heading" }, et = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, tt = { class: "font-medium text-heading" }, nt = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, rt = { class: "font-semibold text-primary-500" }, it = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, at = { class: "font-medium text-heading" }, ot = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, st = { class: "font-medium capitalize text-heading" }, ct = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, lt = { class: "font-medium text-heading" }, ut = { class: "flex flex-wrap items-center justify-between gap-3" }, dt = { key: 1 }, ft = { class: "flex gap-3" }, pt = 5, mt = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = ie(), ee = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), S = n(!1), w = n(null), T = n(1), E = r({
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
		], N = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], F = t(() => {
			let e = A.value?.allowed_frequencies;
			return e?.length ? j.filter((t) => e.includes(t.id)) : j;
		}), I = t(() => {
			let e = A.value?.allowed_invoice_relationship_modes;
			return e?.length ? N.filter((t) => e.includes(t.id)) : N;
		}), z = t(() => A.value?.allowed_schedule_modes ?? ["automatic", "manual"]), B = t(() => A.value?.maximum_installment_count ?? 36), te = t(() => A.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), V = t(() => A.value?.maximum_interest_percentage ?? 100), H = t(() => {
			let e = A.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(E.original_amount * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, J.value) : 0;
		}), U = t(() => wt(E.installment_count)), W = t(() => Z(E.down_payment_amount, J.value)), G = t(() => Math.max(0, E.original_amount - (D.value?.due_amount ?? 0))), q = t(() => G.value > 0), J = t(() => D.value?.currency ?? D.value?.customer?.currency ?? null), ne = t(() => D.value?.due_amount ?? 0), Y = t(() => E.interest_type === "percentage" ? Math.round(ne.value * Number(E.interest_rate || 0) / 100) : E.interest_type === "fixed" ? Z(E.interest_amount, J.value) : 0), X = t(() => ne.value + Y.value), re = t(() => k.value.reduce((e, t) => e + Z(t.amount, J.value), 0)), ae = t(() => X.value - re.value);
		function oe(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${Tt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function mt(e) {
			let t = (await K.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: oe(e)
			}));
			return D.value && !t.some((e) => e.id === D.value?.id) && t.unshift({
				...D.value,
				label: oe(D.value)
			}), t;
		}
		async function ht(e) {
			if (!e) {
				E.original_invoice_id = null, D.value = null, O.value = null;
				return;
			}
			E.original_invoice_id = e.id, D.value = e, O.value = {
				...e,
				label: oe(e)
			}, E.original_amount = e.total, E.reference = "", E.down_payment_amount = Q((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) > 0 ? 0 : H.value, J.value), E.first_due_date = P(A.value, e.invoice_date, e.due_date), E.schedule_type === "manual" && At(A.value?.auto_distribute_manual_installments === !0);
		}
		function gt() {
			return E.original_invoice_id !== null;
		}
		function _t() {
			let e = Z(E.down_payment_amount, J.value);
			return G.value + e >= H.value && e >= 0 && e <= ne.value;
		}
		function vt() {
			return te.value.includes(E.interest_type) ? E.interest_type === "percentage" ? Number(E.interest_rate) >= 0 && Number(E.interest_rate) <= V.value : E.interest_type !== "fixed" || Z(E.interest_amount, J.value) >= 0 : !1;
		}
		function yt() {
			return X.value <= 0 ? !0 : E.schedule_type === "automatic" ? U.value > 0 && U.value <= B.value && !!E.first_due_date && (E.frequency !== "days" || Number.isInteger(Number(E.frequency_interval_days)) && Number(E.frequency_interval_days) >= 1 && Number(E.frequency_interval_days) <= 3650) && (W.value === 0 || W.value === X.value && U.value === 1 || W.value < X.value && U.value > 1) : U.value > 0 && U.value <= B.value && (E.frequency !== "days" || Number.isInteger(Number(E.frequency_interval_days)) && Number(E.frequency_interval_days) >= 1 && Number(E.frequency_interval_days) <= 3650) && k.value.length === U.value && k.value.every((e) => e.due_date && Z(e.amount, J.value) > 0) && re.value === X.value && (W.value === 0 || Z(k.value[0]?.amount || 0, J.value) === W.value);
		}
		function bt() {
			return gt() && _t() && vt() && yt();
		}
		function xt() {
			T.value < pt && T.value++;
		}
		function St() {
			T.value > 1 && T.value--;
		}
		async function Ct() {
			if (!bt()) {
				w.value = "Please complete all required fields";
				return;
			}
			S.value = !0, w.value = null;
			try {
				let e = E.schedule_type === "manual" && k.value[0]?.due_date || E.first_due_date, t = {
					original_invoice_id: E.original_invoice_id,
					down_payment_amount: Z(E.down_payment_amount, J.value),
					interest_type: E.interest_type,
					interest_rate: E.interest_type === "percentage" ? Math.round(Number(E.interest_rate || 0) * 100) : 0,
					interest_amount: E.interest_type === "fixed" ? Z(E.interest_amount, J.value) : 0,
					schedule_type: E.schedule_type,
					invoice_generation_mode: E.invoice_generation_mode,
					installment_count: U.value,
					frequency: E.frequency,
					frequency_interval_days: E.frequency === "days" ? Math.max(1, Math.trunc(Number(E.frequency_interval_days) || 0)) : void 0,
					first_due_date: e,
					installments: E.schedule_type === "manual" ? k.value.map((e) => ({
						due_date: e.due_date,
						amount: Z(e.amount, J.value)
					})) : void 0
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				S.value = !1;
			}
		}
		function wt(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function Tt(e, t) {
			return se(e, t ?? D.value?.currency ?? D.value?.customer?.currency);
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
			let e = U.value;
			if (e === 0) return;
			let t = W.value, n = t > 0 ? e - 1 : e, r = X.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			k.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? X.value - a : i;
				n.amount = Q(o, J.value), r === 0 && t > 0 || (a += o);
			});
		}
		function At(e = !1) {
			let t = U.value;
			for (; k.value.length < t;) k.value.push({
				due_date: Ot(k.value.length),
				amount: "0"
			});
			k.value.splice(t), e && kt();
		}
		async function jt(e, t) {
			await ht(t);
		}
		function Mt(e) {
			let t = Z(k.value[e]?.amount || 0, J.value), n = re.value - t;
			return Q(Math.max(0, X.value - n), J.value);
		}
		return a(async () => {
			let e = K.getSettings(), t = ee.value === null ? null : K.getEligibleInvoice(ee.value);
			try {
				A.value = await e, M(A.value), E.schedule_type = A.value.default_schedule_mode, E.invoice_generation_mode = A.value.default_invoice_relationship, E.frequency = A.value.default_frequency, E.frequency_interval_days = A.value.default_frequency_interval_days, E.interest_type = A.value.default_interest_type, E.installment_count = Math.min(A.value.default_installment_count, A.value.maximum_installment_count), E.first_due_date = P(A.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await ht(await t);
			} catch (e) {
				w.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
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
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), h = _("BaseInput"), A = _("BaseInputGrid"), j = _("BaseFormatMoney"), M = _("BaseRadio"), N = _("BaseSelectInput"), P = _("BaseButton"), L = _("BaseCard"), R = _("BasePage");
			return c(), y(R, { class: "mx-auto w-full max-w-5xl" }, {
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
					w.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [w.value]
					}, null, 8, ["errors"])) : g("", !0),
					d(L, { class: "mt-5 w-full" }, {
						header: v(() => [u("div", ce, [u("h2", le, " Step " + p(T.value) + " of " + p(pt), 1), u("div", ue, [(c(), l(x, null, b(pt, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= T.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < pt ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < T.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", ut, [T.value > 1 ? (c(), y(P, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: St
						}, {
							default: v(() => [...t[48] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", dt)), u("div", ft, [T.value < pt ? (c(), y(P, {
							key: 0,
							variant: "primary",
							disabled: T.value === 1 && !gt() || T.value === 2 && !_t() || T.value === 3 && !vt() || T.value === 4 && !yt() || S.value,
							onClick: xt
						}, {
							default: v(() => [...t[49] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(P, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !bt(),
							onClick: Ct
						}, {
							default: v(() => [...t[50] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", de, [
							T.value === 1 ? (c(), l("section", fe, [t[20] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), d(s, {
								label: "Invoice",
								required: ""
							}, {
								default: v(() => [d(o, {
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
									options: mt,
									placeholder: "Select an invoice",
									onSelect: jt,
									onDeselect: t[1] ||= (e) => ht(null),
									onClear: t[2] ||= (e) => ht(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							T.value === 2 ? (c(), l("section", pe, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), u("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								d(A, null, {
									default: v(() => [
										d(s, { label: "Original amount" }, {
											default: v(() => [d(h, {
												"model-value": Tt(E.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, { label: "Already paid on source invoice" }, {
											default: v(() => [d(h, {
												"model-value": Tt(G.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, {
											label: "Additional down payment",
											required: !q.value || H.value > G.value
										}, {
											default: v(() => [d(h, {
												modelValue: E.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => E.down_payment_amount = e,
												type: "number",
												min: "0",
												max: C(Q)(ne.value, J.value),
												step: C($)(J.value)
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
								u("div", me, [
									u("div", he, [t[21] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(j, {
										amount: G.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", ge, [t[22] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(j, {
										amount: W.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", _e, [t[23] ||= u("span", { class: "text-body" }, "Outstanding to finance", -1), d(j, {
										amount: ne.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 3 ? (c(), l("section", ve, [
								t[28] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								u("div", ye, [
									te.value.includes("none") ? (c(), y(M, {
										key: 0,
										id: "interest-none",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : g("", !0),
									te.value.includes("percentage") ? (c(), y(M, {
										key: 1,
										id: "interest-percentage",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0),
									E.interest_type === "percentage" ? (c(), y(s, {
										key: 2,
										label: "Interest rate (%)"
									}, {
										default: v(() => [d(h, {
											modelValue: E.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => E.interest_rate = e,
											type: "number",
											min: "0",
											max: V.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0),
									te.value.includes("fixed") ? (c(), y(M, {
										key: 3,
										id: "interest-fixed",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0),
									E.interest_type === "fixed" ? (c(), y(s, {
										key: 4,
										label: "Interest amount"
									}, {
										default: v(() => [d(h, {
											modelValue: E.interest_amount,
											"onUpdate:modelValue": t[8] ||= (e) => E.interest_amount = e,
											type: "number",
											min: "0",
											step: C($)(J.value)
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})) : g("", !0)
								]),
								u("div", be, [
									u("div", xe, [t[25] ||= u("span", { class: "text-body" }, "Principal", -1), d(j, {
										amount: ne.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Se, [t[26] ||= u("span", { class: "text-body" }, "Interest", -1), d(j, {
										amount: Y.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Ce, [t[27] ||= u("span", { class: "font-medium text-heading" }, "Plan total", -1), d(j, {
										amount: X.value,
										currency: J.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 4 ? (c(), l("section", we, [
								t[35] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								d(s, { label: "Invoice relationship" }, {
									default: v(() => [d(N, {
										modelValue: E.invoice_generation_mode,
										"onUpdate:modelValue": t[9] ||= (e) => E.invoice_generation_mode = e,
										options: I.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								z.value.includes("automatic") ? (c(), y(M, {
									key: 0,
									id: "schedule-automatic",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[10] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "automatic" ? (c(), l("div", Te, [d(A, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: E.installment_count,
												"onUpdate:modelValue": t[11] ||= (e) => E.installment_count = e,
												type: "number",
												min: "1",
												max: B.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(N, {
												modelValue: E.frequency,
												"onUpdate:modelValue": t[12] ||= (e) => E.frequency = e,
												options: F.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										E.frequency === "days" ? (c(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: E.frequency_interval_days,
												"onUpdate:modelValue": t[13] ||= (e) => E.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : g("", !0),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: E.first_due_date,
												"onUpdate:modelValue": t[14] ||= (e) => E.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", Ee, [
									t[29] ||= f(" Approximate installment: ", -1),
									d(j, {
										amount: U.value > 0 ? Math.round(X.value / U.value) : 0,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[30] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								z.value.includes("manual") ? (c(), y(M, {
									key: 2,
									id: "schedule-manual",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[15] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "manual" ? (c(), l("div", De, [
									d(A, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: E.installment_count,
													"onUpdate:modelValue": t[16] ||= (e) => E.installment_count = e,
													type: "number",
													min: "1",
													max: B.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(N, {
													modelValue: E.frequency,
													"onUpdate:modelValue": t[17] ||= (e) => E.frequency = e,
													options: F.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											E.frequency === "days" ? (c(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: E.frequency_interval_days,
													"onUpdate:modelValue": t[18] ||= (e) => E.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : g("", !0),
											d(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: E.first_due_date,
													"onUpdate:modelValue": t[19] ||= (e) => E.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Oe, [u("table", ke, [t[31] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Ae, [(c(!0), l(x, null, b(k.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", je, p(t + 1), 1),
										u("td", Me, [d(h, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Ne, [d(h, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: C($)(J.value),
											max: Mt(t),
											step: C($)(J.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									u("div", Pe, [
										u("div", Fe, [t[32] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: re.value,
											currency: J.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Ie, [t[33] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: X.value,
											currency: J.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Le, [t[34] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, ae.value),
											currency: J.value,
											class: m(["font-semibold", ae.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										re.value > X.value ? (c(), l("p", Re, " Manual schedule total cannot exceed the financed total. ")) : re.value < X.value ? (c(), l("p", ze, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							T.value === 5 ? (c(), l("section", Be, [t[47] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Ve, [
								u("div", He, [t[36] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Ue, p(D.value?.invoice_number), 1)]),
								u("div", We, [t[37] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Ge, p(D.value?.customer?.name || "Customer"), 1)]),
								u("div", Ke, [t[38] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", qe, [d(j, {
									amount: E.original_amount,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Je, [t[39] ||= u("dt", { class: "text-muted" }, "Already paid on source invoice", -1), u("dd", Ye, [d(j, {
									amount: G.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Xe, [t[40] ||= u("dt", { class: "text-muted" }, "Additional down payment", -1), u("dd", Ze, [d(j, {
									amount: W.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Qe, [t[41] ||= u("dt", { class: "text-muted" }, "Outstanding to finance", -1), u("dd", $e, [d(j, {
									amount: ne.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", et, [t[42] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", tt, [d(j, {
									amount: Y.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", nt, [t[43] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", rt, [d(j, {
									amount: X.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", it, [t[44] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", at, p(U.value), 1)]),
								u("div", ot, [t[45] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", st, p(E.schedule_type) + " (" + p(E.frequency === "days" ? `Every ${E.frequency_interval_days} days` : E.frequency) + ") ", 1)]),
								u("div", ct, [t[46] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", lt, p(E.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), ht = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, gt = { class: "space-y-5 lg:col-span-2" }, _t = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, vt = { class: "space-y-5" }, yt = { class: "mb-1 flex justify-between text-sm" }, bt = { class: "font-medium text-heading" }, xt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, St = { class: "mt-1 text-xs text-muted" }, Ct = { class: "mb-1 flex justify-between text-sm" }, wt = { class: "font-medium text-heading" }, Tt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, Et = { class: "mt-1 text-xs text-muted" }, Dt = { class: "flex flex-wrap items-center justify-between gap-3" }, Ot = [
	"aria-label",
	"checked",
	"onChange"
], kt = {
	key: 1,
	class: "text-muted"
}, At = {
	key: 0,
	class: "font-medium text-body"
}, jt = {
	key: 1,
	class: "text-muted"
}, Mt = {
	key: 0,
	class: "space-y-1"
}, Nt = { key: 0 }, Pt = { key: 1 }, Ft = { key: 2 }, It = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Lt = {
	key: 1,
	class: "text-muted"
}, Rt = {
	key: 1,
	class: "flex justify-end gap-2"
}, zt = {
	key: 2,
	class: "text-sm text-muted"
}, Bt = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-3 text-sm text-body"
}, Vt = { class: "text-muted" }, Ht = { class: "space-y-3" }, Ut = { key: 0 }, Wt = { key: 1 }, Gt = { key: 2 }, Kt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, qt = { class: "space-y-5" }, Jt = { class: "divide-y divide-line-light" }, Yt = { class: "flex justify-between gap-4 py-3 text-sm" }, Xt = { class: "flex justify-between gap-4 py-3 text-sm" }, Zt = { class: "capitalize text-body" }, Qt = { class: "flex justify-between gap-4 py-3 text-sm" }, $t = { class: "text-body" }, en = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, tn = { class: "text-body" }, nn = { class: "flex justify-between gap-4 py-3 text-sm" }, rn = { class: "text-right text-body" }, an = { class: "flex justify-between gap-4 py-3 text-sm" }, on = { class: "text-muted" }, sn = { class: "text-right" }, cn = {
	key: 0,
	class: "block text-xs text-muted"
}, ln = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, un = { class: "text-body" }, dn = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, fn = { class: "text-body" }, pn = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, mn = { class: "text-body" }, hn = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, gn = { class: "text-body" }, _n = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, vn = { class: "text-body" }, yn = { class: "space-y-3" }, bn = { class: "font-medium text-heading" }, xn = { class: "text-xs text-muted" }, Sn = {
	key: 0,
	class: "text-sm text-muted"
}, Cn = { class: "space-y-4 p-4 md:p-6" }, wn = { class: "text-sm text-muted" }, Tn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, En = { class: "space-y-4 p-4 md:p-6" }, Dn = { class: "flex items-center text-sm font-medium text-heading" }, On = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, kn = { class: "space-y-4 p-4 md:p-6" }, An = {
	key: 1,
	class: "text-sm text-muted"
}, jn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, Mn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Nn = {
	key: 1,
	class: "flex justify-center py-12"
}, Pn = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = ie(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => o.value?.original_invoice?.currency ?? z()), S = t(() => r.progress), w = t(() => r.loading), T = t(() => o.value?.installments || []), E = t(() => o.value?.charges || []), D = t(() => E.value.filter((e) => e.installment_id === null)), O = t(() => o.value?.pending_penalty_drafts ?? {
			count: 0,
			amount: 0
		}), k = t(() => o.value?.actions), A = n([]), j = n(!1), M = n(!1), N = n(!1), P = n(""), F = n([]), I = n(null), B = n([]), V = n(null), H = t(() => S.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), U = t(() => S.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), W = t(() => T.value.filter((e) => A.value.includes(e.id) && !e.is_generated)), G = t(() => B.value.reduce((e, t) => e + Z(t.amount, s.value), 0)), K = t(() => I.value !== null && B.value.length >= 2 && B.value.every((e) => e.dueDate && Z(e.amount, s.value) > 0) && G.value === I.value.amount), q = [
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
		function ne(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function Y() {
			return o.value?.frequency ? o.value.frequency === "days" ? `Every ${o.value.frequency_interval_days ?? 30} days` : ne(o.value.frequency) : "-";
		}
		function X(e) {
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
		function re(e) {
			return e.outstanding_amount > 0 ? "text-alert-error-text" : "text-alert-success-text";
		}
		function ae(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function oe(e, t) {
			A.value = t ? [...A.value, e] : A.value.filter((t) => t !== e);
		}
		function se(e) {
			return k.value?.merge_installments === !0 && !e.is_generated;
		}
		function ce(e) {
			return e.target.checked;
		}
		function le(e) {
			return e.slice(0, 10);
		}
		function ue(e) {
			return Q(e, s.value);
		}
		function de() {
			j.value = !1, M.value = !1, N.value = !1, P.value = "", F.value = [], I.value = null, B.value = [], V.value = null;
		}
		async function fe() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), A.value = [], de();
		}
		async function pe() {
			await r.confirmPlan(i.value), await fe();
		}
		async function me() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await fe());
		}
		async function he() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), L().push("/admin/modules/payment-plan"));
		}
		async function ge(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function _e() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function ve(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function ye() {
			W.value.length < 2 || (P.value = W.value.map((e) => le(e.due_date)).sort().pop() ?? "", V.value = null, j.value = !0);
		}
		async function be() {
			if (!(W.value.length < 2)) try {
				await r.mergeInstallments(i.value, W.value.map((e) => e.id), P.value || void 0), await r.fetchProgress(i.value), A.value = [], de();
			} catch {
				V.value = r.error || "Failed to merge installments";
			}
		}
		function xe() {
			W.value.length < 1 || (F.value = W.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: le(e.due_date)
			})), V.value = null, M.value = !0);
		}
		async function Se() {
			if (!(!F.value.length || F.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, F.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), A.value = [], de();
			} catch {
				V.value = r.error || "Failed to reschedule installments";
			}
		}
		function Ce(e) {
			let t = Math.floor(e.amount / 2);
			I.value = e, B.value = [{
				dueDate: le(e.due_date),
				amount: ue(t)
			}, {
				dueDate: le(e.due_date),
				amount: ue(e.amount - t)
			}], V.value = null, N.value = !0;
		}
		function we() {
			I.value && B.value.push({
				dueDate: le(I.value.due_date),
				amount: Q(0, s.value)
			});
		}
		function Te(e) {
			B.value.length <= 2 || B.value.splice(e, 1);
		}
		async function Ee() {
			if (!(!I.value || !K.value)) try {
				await r.splitInstallment(i.value, I.value.id, B.value.map((e) => ({
					due_date: e.dueDate,
					amount: Z(e.amount, s.value)
				}))), await r.fetchProgress(i.value), de();
			} catch {
				V.value = r.error || "Failed to split installment";
			}
		}
		async function De() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			Promise.all([te(), fe()]);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), S = _("router-link"), E = _("BasePageHeader"), L = _("BaseErrorAlert"), R = _("BaseFormatMoney"), z = _("BaseCard"), te = _("BaseTable"), ie = _("BaseInput"), Z = _("BaseInputGroup"), Q = _("BaseModal"), le = _("BaseIcon"), ue = _("BaseSpinner"), fe = _("BasePage");
			return c(), y(fe, null, {
				default: v(() => [
					o.value ? (c(), l(x, { key: 0 }, [
						d(E, { title: o.value.reference }, {
							actions: v(() => [
								k.value?.confirm ? (c(), y(a, {
									key: 0,
									variant: "primary",
									loading: w.value,
									onClick: pe
								}, {
									default: v(() => [...t[1] ||= [f(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								k.value?.generate_invoice ? (c(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: w.value,
									onClick: _e
								}, {
									default: v(() => [...t[2] ||= [f(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								k.value?.merge_installments ? (c(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: W.value.length < 2 || w.value,
									onClick: ye
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								k.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: W.value.length < 1 || w.value,
									onClick: xe
								}, {
									default: v(() => [...t[4] ||= [f(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								k.value?.recalculate_schedule ? (c(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: w.value,
									onClick: De
								}, {
									default: v(() => [...t[5] ||= [f(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								k.value?.cancel ? (c(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: w.value,
									onClick: me
								}, {
									default: v(() => [...t[6] ||= [f(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								k.value?.delete ? (c(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: w.value,
									onClick: he
								}, {
									default: v(() => [...t[7] ||= [f(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								k.value?.edit ? (c(), y(S, {
									key: 7,
									to: `/admin/modules/payment-plan/${o.value.id}/edit`,
									class: "ml-3"
								}, {
									default: v(() => [d(a, {
										variant: "white",
										disabled: w.value
									}, {
										default: v(() => [...t[8] ||= [f("Edit", -1)]]),
										_: 1
									}, 8, ["disabled"])]),
									_: 1
								}, 8, ["to"])) : g("", !0)
							]),
							default: v(() => [d(i, null, {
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
										title: o.value.reference,
										to: "#",
										active: ""
									}, null, 8, ["title"])
								]),
								_: 1
							})]),
							_: 1
						}, 8, ["title"]),
						C(r).error ? (c(), y(L, {
							key: 0,
							class: "mt-5",
							errors: [C(r).error]
						}, null, 8, ["errors"])) : g("", !0),
						u("div", ht, [u("div", gt, [
							d(z, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", _t, [
									u("div", null, [t[10] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(R, {
										amount: o.value.original_amount,
										currency: s.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", null, [t[11] ||= u("p", { class: "text-sm text-muted" }, "Already paid on source invoice", -1), d(R, {
										amount: o.value.already_paid_amount,
										currency: s.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", null, [t[12] ||= u("p", { class: "text-sm text-muted" }, "Additional down payment", -1), d(R, {
										amount: o.value.down_payment_amount,
										currency: s.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", null, [t[13] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(R, {
										amount: o.value.interest_amount,
										currency: s.value,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", null, [t[14] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(R, {
										amount: o.value.financed_total,
										currency: s.value,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])]),
								_: 1
							}),
							d(z, null, {
								header: v(() => [...t[15] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [u("div", vt, [u("div", null, [
									u("div", yt, [t[16] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", bt, p(H.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", xt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, H.value.percentage)}%` })
									}, null, 4)]),
									u("p", St, [
										d(R, {
											amount: H.value.paid,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[17] ||= f(" / ", -1),
										d(R, {
											amount: H.value.total,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[18] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", Ct, [t[19] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", wt, p(U.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", Tt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, U.value.percentage)}%` })
									}, null, 4)]),
									u("p", Et, p(U.value.paid) + " / " + p(U.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(z, { "container-class": "p-0" }, {
								header: v(() => [u("div", Dt, [t[21] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), k.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: w.value,
									onClick: _e
								}, {
									default: v(() => [...t[20] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(te, {
									data: T.value,
									columns: q,
									loading: w.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [se(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: A.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => oe(e.data.id, ce(t))
									}, null, 40, Ot)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(J(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(R, {
										amount: e.data.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", X(e.data.financial_status)]) }, p(ne(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(R, {
										amount: e.data.paid_amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(R, {
										amount: e.data.outstanding_amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(S, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", kt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", At, p(e.data.invoice_reference), 1)) : (c(), l("span", jt, "-"))]),
									"cell-charges": v(({ row: e }) => [e.data.charges.length ? (c(), l("div", Mt, [(c(!0), l(x, null, b(e.data.charges, (e) => (c(), l("div", {
										key: e.id,
										class: "text-sm"
									}, [
										d(S, {
											to: `/admin/invoices/${e.invoice_id}/view`,
											class: "font-medium text-primary-500 hover:text-primary-600"
										}, {
											default: v(() => [f(p(e.label), 1)]),
											_: 2
										}, 1032, ["to"]),
										u("div", { class: m(["text-xs", re(e)]) }, [d(R, {
											amount: e.amount,
											currency: s.value
										}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (c(), l("span", Nt, " · Pending release")) : e.outstanding_amount > 0 ? (c(), l("span", Pt, [
											t[22] ||= f(" · ", -1),
											d(R, {
												amount: e.outstanding_amount,
												currency: s.value
											}, null, 8, ["amount", "currency"]),
											t[23] ||= f(" outstanding ", -1)
										])) : (c(), l("span", Ft, " · Paid"))], 2),
										e.delivery_failure_message ? (c(), l("div", It, " Delivery failed: " + p(e.delivery_failure_message), 1)) : g("", !0)
									]))), 128))])) : (c(), l("span", Lt, "-"))]),
									"cell-actions": v(({ row: e }) => [k.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: w.value,
										onClick: (t) => ge(e.data)
									}, {
										default: v(() => [...t[24] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : k.value?.delete_installment && !e.data.is_generated ? (c(), l("div", Rt, [d(a, {
										size: "sm",
										variant: "white",
										disabled: w.value,
										onClick: (t) => Ce(e.data)
									}, {
										default: v(() => [...t[25] ||= [f(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), d(a, {
										size: "sm",
										variant: "danger",
										disabled: w.value,
										onClick: (t) => ve(e.data)
									}, {
										default: v(() => [...t[26] ||= [f(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (c(), l("span", zt, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							O.value.count > 0 ? (c(), l("div", Bt, [
								f(p(O.value.count) + " penalt" + p(O.value.count === 1 ? "y is" : "ies are") + " pending release ", 1),
								u("span", Vt, [
									t[27] ||= f("(", -1),
									d(R, {
										amount: O.value.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"]),
									t[28] ||= f(")", -1)
								]),
								t[29] ||= f(". ", -1)
							])) : g("", !0),
							D.value.length ? (c(), y(z, {
								key: 1,
								class: "h-fit"
							}, {
								header: v(() => [...t[30] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: v(() => [u("div", Ht, [(c(!0), l(x, null, b(D.value, (e) => (c(), l("div", {
									key: e.id,
									class: "text-sm"
								}, [
									d(S, {
										to: `/admin/invoices/${e.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.label), 1)]),
										_: 2
									}, 1032, ["to"]),
									u("div", { class: m(["text-xs", re(e)]) }, [d(R, {
										amount: e.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (c(), l("span", Ut, " · Pending release")) : e.outstanding_amount > 0 ? (c(), l("span", Wt, [
										t[31] ||= f(" · ", -1),
										d(R, {
											amount: e.outstanding_amount,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[32] ||= f(" outstanding ", -1)
									])) : (c(), l("span", Gt, " · Paid"))], 2),
									e.delivery_failure_message ? (c(), l("div", Kt, " Delivery failed: " + p(e.delivery_failure_message), 1)) : g("", !0)
								]))), 128))])]),
								_: 1
							})) : g("", !0)
						]), u("div", qt, [d(z, { class: "h-fit" }, {
							header: v(() => [...t[33] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", Jt, [
								u("div", Yt, [t[34] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", X(o.value.state)]) }, p(ne(o.value.state)), 3)])]),
								u("div", Xt, [t[35] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", Zt, p(o.value.schedule_type), 1)]),
								u("div", Qt, [t[36] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", $t, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", en, [t[37] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", tn, p(Y()), 1)])) : g("", !0),
								u("div", nn, [t[38] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", rn, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", an, [u("dt", on, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", sn, [d(S, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", cn, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", ln, [t[39] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", un, p(J(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", dn, [t[40] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", fn, p(J(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", pn, [t[41] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", mn, p(J(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", hn, [t[42] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", gn, p(J(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", _n, [t[43] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", vn, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(R, {
									key: 0,
									amount: o.value.interest_amount,
									currency: s.value
								}, null, 8, ["amount", "currency"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(z, { class: "h-fit" }, {
							header: v(() => [...t[44] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", yn, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", bn, p(ae(e.action)), 1), u("div", xn, p(J(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", Sn, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(Q, {
						show: j.value,
						closable: "",
						onClose: de
					}, {
						header: v(() => [...t[45] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", Tn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: de
						}, {
							default: v(() => [...t[46] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: w.value,
							disabled: W.value.length < 2
						}, {
							default: v(() => [...t[47] ||= [f("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-merge-form",
							onSubmit: ee(be, ["prevent"])
						}, [u("div", Cn, [
							V.value ? (c(), y(L, {
								key: 0,
								errors: [V.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", wn, " Combine " + p(W.value.length) + " selected draft installments into one. ", 1),
							d(Z, { label: "Merged due date" }, {
								default: v(() => [d(ie, {
									modelValue: P.value,
									"onUpdate:modelValue": t[0] ||= (e) => P.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(Q, {
						show: M.value,
						closable: "",
						size: "lg",
						onClose: de
					}, {
						header: v(() => [...t[48] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", On, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: de
						}, {
							default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: w.value,
							disabled: !F.value.length || F.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[50] ||= [f(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: ee(Se, ["prevent"])
						}, [u("div", En, [V.value ? (c(), y(L, {
							key: 0,
							errors: [V.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(F.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", Dn, " Installment " + p(e.installmentNumber), 1), d(Z, { label: "Due date" }, {
							default: v(() => [d(ie, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(Q, {
						show: N.value,
						closable: "",
						size: "lg",
						onClose: de
					}, {
						header: v(() => [...t[51] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", Mn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: de
						}, {
							default: v(() => [...t[57] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: w.value,
							disabled: !K.value
						}, {
							default: v(() => [...t[58] ||= [f("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-split-form",
							onSubmit: ee(Ee, ["prevent"])
						}, [u("div", kn, [
							V.value ? (c(), y(L, {
								key: 0,
								errors: [V.value]
							}, null, 8, ["errors"])) : g("", !0),
							I.value ? (c(), l("p", An, [
								t[52] ||= f(" Replacement amounts must equal ", -1),
								d(R, {
									amount: I.value.amount,
									currency: s.value
								}, null, 8, ["amount", "currency"]),
								t[53] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(B.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d(Z, { label: "Due date" }, {
									default: v(() => [d(ie, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(Z, { label: "Amount" }, {
									default: v(() => [d(ie, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: C($)(s.value),
										step: C($)(s.value)
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"min",
										"step"
									])]),
									_: 2
								}, 1024),
								d(a, {
									type: "button",
									size: "sm",
									variant: "danger",
									disabled: B.value.length <= 2,
									onClick: (e) => Te(n)
								}, {
									left: v((e) => [d(le, {
										name: "TrashIcon",
										class: m(e.class)
									}, null, 8, ["class"])]),
									default: v(() => [t[54] ||= f(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							d(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: we
							}, {
								left: v((e) => [d(le, {
									name: "PlusIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[55] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", jn, [t[56] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(R, {
								amount: G.value,
								currency: s.value,
								class: m(["font-semibold", I.value && G.value !== I.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, [
								"amount",
								"currency",
								"class"
							])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && w.value ? (c(), l("div", Nn, [d(ue, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Fn = { class: "text-base font-semibold text-heading" }, In = { class: "font-normal text-muted" }, Ln = { class: "space-y-6" }, Rn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, zn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Bn = { class: "flex flex-wrap items-end gap-3" }, Vn = { class: "flex flex-wrap items-end gap-3" }, Hn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, Un = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, Wn = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, Gn = { class: "flex items-center justify-between gap-3" }, Kn = { class: "flex items-center justify-between gap-3" }, qn = { class: "flex items-center justify-between gap-3" }, Jn = { class: "flex items-center justify-between gap-3" }, Yn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, Xn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, Zn = { class: "font-medium capitalize text-heading" }, Qn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, $n = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, er = { class: "overflow-x-auto rounded-lg border border-line-default" }, tr = { class: "min-w-full divide-y divide-line-default" }, nr = { class: "divide-y divide-line-light" }, rr = { class: "px-4 py-3 text-sm text-body" }, ir = { class: "px-4 py-3" }, ar = { class: "px-4 py-3" }, or = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, sr = { class: "flex justify-between" }, cr = { class: "flex justify-between" }, lr = { class: "flex justify-between" }, ur = {
	key: 0,
	class: "text-alert-error-text"
}, dr = {
	key: 1,
	class: "text-alert-warning-text"
}, fr = { class: "flex justify-end gap-3" }, pr = {
	key: 2,
	class: "flex justify-center py-12"
}, mr = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = ie(), ee = t(() => Number(o.value.params.id)), S = n(null), w = n(!1), T = n(null), E = n(null), D = n(!0), O = n(!0), k = r({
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
		}), A = n([]), j = t(() => de(k.installment_count)), N = t(() => S.value?.already_paid_amount ?? 0), P = t(() => S.value?.original_invoice?.currency ?? z()), F = t(() => Z(k.down_payment_amount, P.value)), I = t(() => S.value?.plan_principal_amount ?? 0), B = t(() => k.interest_type === "percentage" ? Math.round(I.value * ue(k.interest_rate) / 100) : k.interest_type === "fixed" ? Z(k.interest_amount, P.value) : 0), V = t(() => I.value + B.value), H = t(() => A.value.reduce((e, t) => e + Z(t.amount, P.value), 0)), U = t(() => V.value - H.value), W = t(() => {
			let e = j.value - (F.value > 0 ? 1 : 0), t = V.value - F.value;
			return e > 0 ? Math.round(t / e) : 0;
		}), G = t(() => k.frequency !== "days" || Number.isInteger(Number(k.frequency_interval_days)) && Number(k.frequency_interval_days) >= 1 && Number(k.frequency_interval_days) <= 3650), q = [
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
		], J = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], ne = t(() => {
			let e = E.value?.allowed_frequencies ?? q.map((e) => e.id);
			return q.filter((t) => e.includes(t.id) || t.id === k.frequency);
		}), Y = t(() => {
			let e = E.value?.allowed_invoice_relationship_modes ?? J.map((e) => e.id);
			return J.filter((t) => e.includes(t.id) || t.id === k.invoice_generation_mode);
		}), X = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), re = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), ae = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, k.interest_type === "percentage" ? ue(k.interest_rate) : 0)), oe = t(() => Math.max(E.value?.maximum_installment_count ?? 36, de(k.installment_count)));
		async function ce() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(ee.value);
				S.value = e, e && (k.reference = e.reference, k.original_amount = e.original_amount, k.down_payment_amount = Q(e.down_payment_amount, P.value), k.interest_type = e.interest_type, k.interest_rate = String(e.interest_rate / 100), k.interest_amount = Q(e.interest_amount, P.value), k.schedule_type = e.schedule_type, k.invoice_generation_mode = e.invoice_generation_mode, k.installment_count = e.installment_count, k.frequency = e.frequency || "monthly", k.frequency_interval_days = e.frequency_interval_days ?? 30, k.first_due_date = e.first_due_date || pe(), A.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: Q(e.amount, P.value)
				})), O.value = !0);
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				D.value = !1, w.value = !1;
			}
		}
		function le(e) {
			return se(e, P.value);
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
			let t = Z(A.value[e]?.amount || 0, P.value), n = H.value - t;
			return Q(Math.max(0, V.value - n), P.value);
		}
		function ge() {
			let e = j.value;
			if (e === 0) return;
			let t = Math.min(F.value, V.value), n = t > 0 ? e - 1 : e, r = V.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			A.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? V.value - a : i;
				n.amount = Q(o, P.value), r === 0 && t > 0 || (a += o);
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
				if (!G.value) {
					T.value = "Days frequency requires an interval between 1 and 3650 days.";
					return;
				}
				w.value = !0, T.value = null;
				try {
					let e = k.schedule_type === "manual" && A.value[0]?.due_date || k.first_due_date;
					await h.updatePlan(ee.value, {
						reference: k.reference,
						down_payment_amount: Z(k.down_payment_amount, P.value),
						interest_type: k.interest_type,
						interest_rate: k.interest_type === "percentage" ? Math.round(ue(k.interest_rate) * 100) : 0,
						interest_amount: k.interest_type === "fixed" ? Z(k.interest_amount, P.value) : 0,
						schedule_type: k.schedule_type,
						invoice_generation_mode: k.invoice_generation_mode,
						installment_count: j.value,
						frequency: k.frequency,
						frequency_interval_days: k.frequency === "days" ? Math.max(1, Math.trunc(Number(k.frequency_interval_days) || 1)) : void 0,
						first_due_date: e,
						installments: k.schedule_type === "manual" ? A.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount, P.value)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${ee.value}`);
				} catch (e) {
					T.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					w.value = !1;
				}
			}
		}
		return a(async () => {
			try {
				E.value = await K.getSettings(), M(E.value);
			} catch {}
			await Promise.all([te(), ce()]);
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
			V.value
		], () => {
			D.value || k.schedule_type !== "manual" || !O.value || _e(!0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), E = _("BaseRadio"), D = _("BaseSelectInput"), O = _("BaseFormatMoney"), j = _("BaseButton"), M = _("router-link"), L = _("BaseCard"), R = _("BaseSpinner"), z = _("BasePage");
			return c(), y(z, { class: "mx-auto w-full max-w-5xl" }, {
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
					S.value ? (c(), y(L, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", Fn, [f(p(S.value.reference) + " ", 1), u("span", In, "(" + p(S.value.status) + ")", 1)])]),
						footer: v(() => [u("div", fr, [d(M, { to: `/admin/modules/payment-plan/${ee.value}` }, {
							default: v(() => [d(j, { variant: "white" }, {
								default: v(() => [...t[31] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), S.value.actions.edit ? (c(), y(j, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: ye
						}, {
							default: v(() => [...t[32] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Ln, [
							S.value.actions.edit ? g("", !0) : (c(), l("div", Rn, " This plan cannot be modified because its state or financial history is locked. ")),
							d(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: k.reference,
									"onUpdate:modelValue": t[0] ||= (e) => k.reference = e,
									disabled: !S.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							S.value.actions.edit ? (c(), y(h, { key: 1 }, {
								default: v(() => [
									d(s, { label: "Original amount" }, {
										default: v(() => [d(o, {
											"model-value": le(k.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									d(s, { label: "Already paid on source invoice" }, {
										default: v(() => [d(o, {
											"model-value": le(N.value),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									d(s, {
										label: "Additional down payment",
										required: ""
									}, {
										default: v(() => [d(o, {
											modelValue: k.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => k.down_payment_amount = e,
											type: "number",
											min: "0",
											max: C(Q)(I.value, P.value),
											step: C($)(P.value)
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
							S.value.actions.edit ? (c(), l("section", zn, [
								t[18] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								re.value.includes("none") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-none",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", Bn, [re.value.includes("percentage") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : g("", !0), k.interest_type === "percentage" ? (c(), y(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: v(() => [d(o, {
										modelValue: k.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => k.interest_rate = e,
										type: "number",
										min: "0",
										max: ae.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", Vn, [re.value.includes("fixed") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: k.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => k.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : g("", !0), k.interest_type === "fixed" ? (c(), y(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: v(() => [d(o, {
										modelValue: k.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => k.interest_amount = e,
										type: "number",
										min: "0",
										step: C($)(P.value)
									}, null, 8, ["modelValue", "step"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							S.value.actions.edit ? (c(), l("section", Hn, [
								t[30] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								d(s, { label: "Invoice relationship" }, {
									default: v(() => [d(D, {
										modelValue: k.invoice_generation_mode,
										"onUpdate:modelValue": t[7] ||= (e) => k.invoice_generation_mode = e,
										options: Y.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								X.value.includes("automatic") ? (c(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: k.schedule_type,
									"onUpdate:modelValue": t[8] ||= (e) => k.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								k.schedule_type === "automatic" ? (c(), l("div", Un, [d(h, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: k.installment_count,
												"onUpdate:modelValue": t[9] ||= (e) => k.installment_count = e,
												type: "number",
												min: "1",
												max: oe.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(D, {
												modelValue: k.frequency,
												"onUpdate:modelValue": t[10] ||= (e) => k.frequency = e,
												options: ne.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										k.frequency === "days" ? (c(), y(s, {
											key: 0,
											label: "Days between installments",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: k.frequency_interval_days,
												"onUpdate:modelValue": t[11] ||= (e) => k.frequency_interval_days = e,
												type: "number",
												min: "1",
												max: "3650",
												step: "1"
											}, null, 8, ["modelValue"])]),
											_: 1
										})) : g("", !0),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: k.first_due_date,
												"onUpdate:modelValue": t[12] ||= (e) => k.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", Wn, [
									u("div", Gn, [t[19] ||= u("span", { class: "text-body" }, "Principal", -1), d(O, {
										amount: I.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Kn, [t[20] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(O, {
										amount: N.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", qn, [t[21] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(O, {
										amount: F.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Jn, [t[22] ||= u("span", { class: "text-body" }, "Interest", -1), d(O, {
										amount: B.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Yn, [t[23] ||= u("span", { class: "font-medium text-heading" }, "Financed total", -1), d(O, {
										amount: V.value,
										currency: P.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									u("div", Xn, [t[24] ||= u("span", { class: "text-body" }, "Frequency", -1), u("span", Zn, p(k.frequency === "days" ? `Every ${k.frequency_interval_days} days` : k.frequency), 1)]),
									u("div", Qn, [t[25] ||= u("span", { class: "text-body" }, "Approximate installment", -1), d(O, {
										amount: W.value,
										currency: P.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : g("", !0),
								X.value.includes("manual") ? (c(), y(E, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: k.schedule_type,
									"onUpdate:modelValue": t[13] ||= (e) => k.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								k.schedule_type === "manual" ? (c(), l("div", $n, [
									d(h, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: k.installment_count,
													"onUpdate:modelValue": t[14] ||= (e) => k.installment_count = e,
													type: "number",
													min: "1",
													max: oe.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(D, {
													modelValue: k.frequency,
													"onUpdate:modelValue": t[15] ||= (e) => k.frequency = e,
													options: ne.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											k.frequency === "days" ? (c(), y(s, {
												key: 0,
												label: "Days between installments",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: k.frequency_interval_days,
													"onUpdate:modelValue": t[16] ||= (e) => k.frequency_interval_days = e,
													type: "number",
													min: "1",
													max: "3650",
													step: "1"
												}, null, 8, ["modelValue"])]),
												_: 1
											})) : g("", !0),
											d(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: k.first_due_date,
													"onUpdate:modelValue": t[17] ||= (e) => k.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", er, [u("table", tr, [t[26] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", nr, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", rr, p(t + 1), 1),
										u("td", ir, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", ar, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, ve],
											type: "number",
											min: C($)(P.value),
											max: he(t),
											step: C($)(P.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									u("div", or, [
										u("div", sr, [t[27] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(O, {
											amount: H.value,
											currency: P.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", cr, [t[28] ||= u("span", { class: "text-body" }, "Financed total", -1), d(O, {
											amount: V.value,
											currency: P.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", lr, [t[29] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(O, {
											amount: Math.max(0, U.value),
											currency: P.value,
											class: m(["font-semibold", U.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										H.value > V.value ? (c(), l("p", ur, " Manual schedule total cannot exceed the financed total. ")) : H.value < V.value ? (c(), l("p", dr, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : w.value ? (c(), l("div", pr, [d(R, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), hr = { class: "min-w-36" }, gr = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, _r = {
	key: 1,
	class: "text-xs text-muted"
}, vr = { class: "min-w-36 text-sm" }, yr = { class: "font-medium text-heading" }, br = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, xr = { class: "mt-1 text-xs text-muted" }, Sr = { class: "text-xs text-muted" }, Cr = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, wr = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Tr = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = ie(), o = n(""), s = n("ALL"), b = n(!1), x = t(() => i.loading), ee = [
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
		function D(e) {
			return {
				draft: "Draft",
				active: "Active",
				partially_paid: "Partially paid",
				expired: "Expired",
				completed: "Completed",
				cancelled: "Cancelled"
			}[e] ?? e;
		}
		function O(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				expired: "bg-alert-error-bg text-alert-error-text",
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
		async function A(e) {
			await i.confirmPlan(e.id), await k(i.pagination.current_page);
		}
		async function j(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await k(i.pagination.current_page));
		}
		async function M(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await k(i.pagination.current_page));
		}
		function N() {
			o.value = "", s.value = "ALL", k();
		}
		function P() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			k();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), F = _("BaseButton"), I = _("BasePageHeader"), L = _("BaseInput"), R = _("BaseInputGroup"), z = _("BaseSelectInput"), B = _("BaseFilterWrapper"), te = _("BaseErrorAlert"), V = _("BaseEmptyPlaceholder"), H = _("router-link"), U = _("BaseFormatMoney"), W = _("BaseDropdownItem"), G = _("BaseDropdown"), K = _("BaseTable"), q = _("BaseTablePagination"), J = _("BasePage");
			return c(), y(J, null, {
				default: v(() => [
					d(I, { title: "Payment Plans" }, {
						actions: v(() => [d(F, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => b.value = !b.value
						}, {
							left: v((e) => [d(a, {
								name: b.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(b.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), d(F, {
							variant: "primary",
							class: "ml-3",
							onClick: P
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
					d(B, {
						show: b.value,
						class: "mt-5",
						onClear: N
					}, {
						default: v(() => [d(R, { label: "Search" }, {
							default: v(() => [d(L, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= S((e) => k(), ["enter"])
							}, {
								left: v((e) => [d(a, {
									name: "MagnifyingGlassIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), d(R, { label: "Status" }, {
							default: v(() => [d(z, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => k()],
								options: ee,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					C(i).error ? (c(), y(te, {
						key: 0,
						class: "mt-5",
						errors: [C(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!x.value && !w.value.length ? (c(), y(V, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [d(F, {
							variant: "primary-outline",
							onClick: P
						}, {
							left: v((e) => [d(a, {
								name: "PlusIcon",
								class: m(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[6] ||= f(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (c(), y(K, {
						key: 2,
						data: w.value,
						columns: E,
						loading: x.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(H, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(H, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financial_summary": v(({ row: e }) => [u("div", hr, [
							d(U, {
								amount: e.data.financed_total,
								currency: e.data.original_invoice.currency,
								class: "font-medium text-heading"
							}, null, 8, ["amount", "currency"]),
							t[9] ||= u("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (c(), l("p", gr, [t[7] ||= f(" Source paid: ", -1), d(U, {
								amount: e.data.already_paid_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0),
							e.data.down_payment_amount > 0 ? (c(), l("p", _r, [t[8] ||= f(" Extra down payment: ", -1), d(U, {
								amount: e.data.down_payment_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0)
						])]),
						"cell-installment_summary": v(({ row: e }) => [u("div", vr, [
							u("p", yr, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total) + " paid ", 1),
							u("div", br, [u("div", {
								class: "h-full bg-primary-500 transition-all",
								style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							u("p", xr, [t[10] ||= f(" Paid: ", -1), d(U, {
								amount: e.data.financial_progress.paid,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])]),
							u("p", Sr, [t[11] ||= f(" Balance: ", -1), d(U, {
								amount: e.data.financial_progress.outstanding,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])
						])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (c(), l("span", Cr, " Review required ")) : (c(), l("span", {
							key: 1,
							class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", O(e.data.state)])
						}, p(D(e.data.state)), 3))]),
						"cell-actions": v(({ row: e }) => [d(G, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", wr, [d(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								d(W, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [d(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[12] ||= f(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (c(), y(W, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [d(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[13] ||= f(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (c(), y(W, {
									key: 1,
									onClick: (t) => A(e.data)
								}, {
									default: v(() => [d(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[14] ||= f(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(W, {
									key: 2,
									onClick: (t) => j(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[15] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (c(), y(W, {
									key: 3,
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [d(a, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[16] ||= f(" Delete Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					T.value.totalPages > 1 ? (c(), y(q, {
						key: 3,
						pagination: T.value,
						onPageChange: k
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Er = { class: "space-y-6" }, Dr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Or = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, kr = { class: "space-y-4" }, Ar = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, jr = { class: "grid gap-4 md:grid-cols-2" }, Mr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Nr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Pr = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Fr = { class: "space-y-5" }, Ir = { class: "flex flex-wrap gap-4" }, Lr = { class: "flex flex-wrap gap-4" }, Rr = { class: "flex flex-wrap gap-4" }, zr = { class: "flex flex-wrap gap-4" }, Br = { class: "flex flex-wrap gap-4" }, Vr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Hr = { class: "rounded-lg border border-line-light p-4" }, Ur = { class: "flex items-center justify-between gap-4" }, Wr = { class: "space-y-4" }, Gr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Kr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, qr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Jr = { class: "flex items-center justify-between gap-4" }, Yr = { class: "text-sm text-muted" }, Xr = { class: "flex flex-wrap gap-4" }, Zr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Qr = { class: "flex items-center justify-between gap-4" }, $r = { class: "flex flex-wrap gap-4" }, ei = { class: "flex flex-wrap gap-4" }, ti = { class: "rounded-lg border border-line-light p-4 space-y-4" }, ni = { class: "flex items-center justify-between gap-4" }, ri = { class: "flex flex-wrap gap-4" }, ii = { class: "flex flex-wrap gap-4" }, ai = { class: "space-y-4" }, oi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, si = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ci = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, li = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ui = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, di = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, fi = { class: "flex justify-end" }, pi = /* @__PURE__ */ s({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), m = n(!1), h = r({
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
		}), S = [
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
		], T = t(() => S.filter((e) => h.allowed_frequencies.includes(e.id)));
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
				let e = await K.getSettings();
				Object.assign(h, e), M(e), te().catch(() => void 0);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function j() {
			o.value = !0, m.value = !1, s.value = null;
			try {
				let e = await K.updateSettings({ ...h });
				Object.assign(h, e), M(e), m.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(A), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), A = _("BaseSelectInput"), M = _("BaseInputGroup"), N = _("BaseInput"), P = _("BaseInputGrid"), F = _("BaseCheckbox"), I = _("BaseTextarea"), L = _("BaseButton");
			return c(), l("div", Er, [
				t[87] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				m.value ? (c(), l("div", Dr, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", Or, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: ee(j, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[64] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", kr, [u("div", Ar, [t[65] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: h.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => h.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", jr, [u("div", Mr, [t[66] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: h.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => h.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", Nr, [t[67] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: h.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => h.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[68] ||= [u("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
						default: v(() => [d(P, null, {
							default: v(() => [
								d(M, { label: "Invoice relationship" }, {
									default: v(() => [d(A, {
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
								d(M, { label: "Schedule mode" }, {
									default: v(() => [d(A, {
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
								d(M, { label: "Default frequency" }, {
									default: v(() => [d(A, {
										modelValue: h.default_frequency,
										"onUpdate:modelValue": t[5] ||= (e) => h.default_frequency = e,
										options: T.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								h.default_frequency === "days" ? (c(), y(M, {
									key: 0,
									label: "Days between installments"
								}, {
									default: v(() => [d(N, {
										modelValue: h.default_frequency_interval_days,
										"onUpdate:modelValue": t[6] ||= (e) => h.default_frequency_interval_days = e,
										type: "number",
										min: "1",
										max: "3650",
										step: "1"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0),
								d(M, { label: "Default installment count" }, {
									default: v(() => [d(N, {
										modelValue: h.default_installment_count,
										"onUpdate:modelValue": t[7] ||= (e) => h.default_installment_count = e,
										type: "number",
										min: "1",
										max: h.maximum_installment_count
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								}),
								d(M, { label: "First due date" }, {
									default: v(() => [d(A, {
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
								h.default_first_due_date_rule.includes("days_after") ? (c(), y(M, {
									key: 1,
									label: "Number of days"
								}, {
									default: v(() => [d(N, {
										modelValue: h.default_first_due_date_days,
										"onUpdate:modelValue": t[9] ||= (e) => h.default_first_due_date_days = e,
										type: "number",
										min: "0"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0),
								d(M, { label: "Generated invoice status" }, {
									default: v(() => [d(A, {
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
						}), u("div", Pr, [t[69] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), u("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), d(r, {
							modelValue: h.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[11] ||= (e) => h.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[70] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", Fr, [
							d(M, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Ir, [d(F, {
									"model-value": h.allowed_schedule_modes.includes("automatic"),
									label: "Automatic",
									"onUpdate:modelValue": t[12] ||= (e) => O("automatic")
								}, null, 8, ["model-value"]), d(F, {
									"model-value": h.allowed_schedule_modes.includes("manual"),
									label: "Manual",
									"onUpdate:modelValue": t[13] ||= (e) => O("manual")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed invoice relationships" }, {
								default: v(() => [u("div", Lr, [d(F, {
									"model-value": h.allowed_invoice_relationship_modes.includes("child"),
									label: "Child invoice of parent",
									"onUpdate:modelValue": t[14] ||= (e) => E(h.allowed_invoice_relationship_modes, "child")
								}, null, 8, ["model-value"]), d(F, {
									"model-value": h.allowed_invoice_relationship_modes.includes("independent"),
									label: "Independent invoice",
									"onUpdate:modelValue": t[15] ||= (e) => E(h.allowed_invoice_relationship_modes, "independent")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed parent invoice statuses" }, {
								default: v(() => [u("div", Rr, [(c(), l(x, null, b(w, (e) => d(F, {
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
							d(M, { label: "Allowed frequencies" }, {
								default: v(() => [u("div", zr, [(c(), l(x, null, b(S, (e) => d(F, {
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
							d(P, null, {
								default: v(() => [
									d(M, { label: "Maximum installments" }, {
										default: v(() => [d(N, {
											modelValue: h.maximum_installment_count,
											"onUpdate:modelValue": t[16] ||= (e) => h.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Overdue grace period (days)" }, {
										default: v(() => [d(N, {
											modelValue: h.overdue_grace_period_days,
											"onUpdate:modelValue": t[17] ||= (e) => h.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Minimum initial payment type" }, {
										default: v(() => [d(A, {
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
									d(M, { label: "Minimum initial payment" }, {
										default: v(() => [d(N, {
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
							d(M, { label: "Allowed interest types" }, {
								default: v(() => [u("div", Br, [
									d(F, {
										"model-value": h.allowed_interest_types.includes("none"),
										label: "None",
										"onUpdate:modelValue": t[20] ||= (e) => E(h.allowed_interest_types, "none")
									}, null, 8, ["model-value"]),
									d(F, {
										"model-value": h.allowed_interest_types.includes("percentage"),
										label: "Percentage",
										"onUpdate:modelValue": t[21] ||= (e) => E(h.allowed_interest_types, "percentage")
									}, null, 8, ["model-value"]),
									d(F, {
										"model-value": h.allowed_interest_types.includes("fixed"),
										label: "Fixed amount",
										"onUpdate:modelValue": t[22] ||= (e) => E(h.allowed_interest_types, "fixed")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							}),
							d(P, null, {
								default: v(() => [d(M, { label: "Default interest type" }, {
									default: v(() => [d(A, {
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
								}), d(M, { label: "Maximum interest percentage" }, {
									default: v(() => [d(N, {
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
							u("div", Vr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require initial payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: h.require_down_payment,
								"onUpdate:modelValue": t[25] ||= (e) => h.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							u("div", Hr, [u("div", Ur, [t[72] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), u("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), d(r, {
								modelValue: h.enable_overdue_penalties,
								"onUpdate:modelValue": t[26] ||= (e) => h.enable_overdue_penalties = e
							}, null, 8, ["modelValue"])]), h.enable_overdue_penalties ? (c(), y(P, {
								key: 0,
								class: "mt-4"
							}, {
								default: v(() => [
									d(M, { label: "Penalty type" }, {
										default: v(() => [d(A, {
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
									h.overdue_penalty_type === "percentage" ? (c(), y(M, {
										key: 0,
										label: "Penalty percentage"
									}, {
										default: v(() => [d(N, {
											modelValue: h.overdue_penalty_percentage,
											"onUpdate:modelValue": t[28] ||= (e) => h.overdue_penalty_percentage = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : (c(), y(M, {
										key: 1,
										label: "Penalty amount"
									}, {
										default: v(() => [d(N, {
											modelValue: h.overdue_penalty_amount,
											"onUpdate:modelValue": t[29] ||= (e) => h.overdue_penalty_amount = e,
											type: "number",
											min: "0",
											step: C($)(C(z)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})),
									d(M, { label: "Maximum penalty amount per charge (0 = no limit)" }, {
										default: v(() => [d(N, {
											modelValue: h.overdue_penalty_max_amount,
											"onUpdate:modelValue": t[30] ||= (e) => h.overdue_penalty_max_amount = e,
											type: "number",
											min: "0",
											step: C($)(C(z)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									}),
									d(M, { label: "Apply penalty to" }, {
										default: v(() => [d(A, {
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
									d(M, { label: "Calculate penalty from" }, {
										default: v(() => [d(A, {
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
									d(M, { label: "Penalty invoice status" }, {
										default: v(() => [d(A, {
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
					d(a, null, {
						header: v(() => [...t[73] ||= [u("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
						default: v(() => [u("div", Wr, [
							d(M, { label: "Payment Plan reference format" }, {
								default: v(() => [d(N, {
									modelValue: h.payment_plan_reference_format,
									"onUpdate:modelValue": t[34] ||= (e) => h.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Installment invoice reference format" }, {
								default: v(() => [d(N, {
									modelValue: h.installment_invoice_reference_format,
									"onUpdate:modelValue": t[35] ||= (e) => h.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Generated invoice item name" }, {
								default: v(() => [d(I, {
									modelValue: h.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[36] ||= (e) => h.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(P, null, {
								default: v(() => [
									d(M, { label: "Template source" }, {
										default: v(() => [d(A, {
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
									d(M, { label: "Attachment" }, {
										default: v(() => [d(A, {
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
									d(M, { label: "Generate before due date (days)" }, {
										default: v(() => [d(N, {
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
							u("div", Gr, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), d(r, {
								modelValue: h.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[40] ||= (e) => h.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", Kr, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Email generated invoices"), u("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), d(r, {
								modelValue: h.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[41] ||= (e) => h.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", qr, [u("div", Jr, [u("div", null, [t[76] ||= u("div", { class: "font-medium text-heading" }, "Notify for penalty invoices", -1), u("div", Yr, p(h.penalty_invoice_status === "draft" ? "Delivery starts when the draft is released." : "Notify when a penalty invoice is issued."), 1)]), d(r, {
								modelValue: h.penalty_invoice_auto_email,
								"onUpdate:modelValue": t[42] ||= (e) => h.penalty_invoice_auto_email = e
							}, null, 8, ["modelValue"])]), h.penalty_invoice_auto_email ? (c(), y(P, { key: 0 }, {
								default: v(() => [d(M, { label: "Recipients" }, {
									default: v(() => [u("div", Xr, [d(F, {
										modelValue: h.penalty_invoice_notify_customer,
										"onUpdate:modelValue": t[43] ||= (e) => h.penalty_invoice_notify_customer = e,
										label: "Customer"
									}, null, 8, ["modelValue"]), d(F, {
										modelValue: h.penalty_invoice_notify_company_users,
										"onUpdate:modelValue": t[44] ||= (e) => h.penalty_invoice_notify_company_users = e,
										label: "Company users"
									}, null, 8, ["modelValue"])])]),
									_: 1
								}), d(M, { label: "Attachment" }, {
									default: v(() => [d(F, {
										modelValue: h.penalty_invoice_attach_pdf,
										"onUpdate:modelValue": t[45] ||= (e) => h.penalty_invoice_attach_pdf = e,
										label: "Attach PDF to customer email"
									}, null, 8, ["modelValue"])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0)]),
							d(M, { label: "Generated invoice notes" }, {
								default: v(() => [d(I, {
									modelValue: h.generated_invoice_notes_template,
									"onUpdate:modelValue": t[46] ||= (e) => h.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", Zr, [u("div", Qr, [t[77] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
								modelValue: h.notify_before_installment_due,
								"onUpdate:modelValue": t[47] ||= (e) => h.notify_before_installment_due = e
							}, null, 8, ["modelValue"])]), h.notify_before_installment_due ? (c(), y(P, { key: 0 }, {
								default: v(() => [
									d(M, { label: "Days before due date" }, {
										default: v(() => [d(N, {
											modelValue: h.notify_before_installment_due_days,
											"onUpdate:modelValue": t[48] ||= (e) => h.notify_before_installment_due_days = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Recipients" }, {
										default: v(() => [u("div", $r, [d(F, {
											"model-value": h.notify_before_installment_due_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[49] ||= (e) => E(h.notify_before_installment_due_recipients, "customer")
										}, null, 8, ["model-value"]), d(F, {
											"model-value": h.notify_before_installment_due_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[50] ||= (e) => E(h.notify_before_installment_due_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}),
									d(M, { label: "Channels" }, {
										default: v(() => [u("div", ei, [d(F, {
											"model-value": h.notify_before_installment_due_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[51] ||= (e) => E(h.notify_before_installment_due_channels, "email")
										}, null, 8, ["model-value"]), d(F, {
											"model-value": h.notify_before_installment_due_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[52] ||= (e) => E(h.notify_before_installment_due_channels, "in_app")
										}, null, 8, ["model-value"])])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0)]),
							u("div", ti, [u("div", ni, [t[78] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), d(r, {
								modelValue: h.notify_when_installment_invoice_generated,
								"onUpdate:modelValue": t[53] ||= (e) => h.notify_when_installment_invoice_generated = e
							}, null, 8, ["modelValue"])]), h.notify_when_installment_invoice_generated ? (c(), y(P, { key: 0 }, {
								default: v(() => [d(M, { label: "Recipients" }, {
									default: v(() => [u("div", ri, [d(F, {
										"model-value": h.notify_when_installment_invoice_generated_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[54] ||= (e) => E(h.notify_when_installment_invoice_generated_recipients, "customer")
									}, null, 8, ["model-value"]), d(F, {
										"model-value": h.notify_when_installment_invoice_generated_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[55] ||= (e) => E(h.notify_when_installment_invoice_generated_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}), d(M, { label: "Channels" }, {
									default: v(() => [u("div", ii, [d(F, {
										"model-value": h.notify_when_installment_invoice_generated_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[56] ||= (e) => E(h.notify_when_installment_invoice_generated_channels, "email")
									}, null, 8, ["model-value"]), d(F, {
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
					d(a, null, {
						header: v(() => [...t[79] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
						default: v(() => [u("div", ai, [
							u("div", oi, [t[80] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: h.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[58] ||= (e) => h.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", si, [t[81] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), d(r, {
								modelValue: h.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[59] ||= (e) => h.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", ci, [t[82] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), u("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), d(r, {
								modelValue: h.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[60] ||= (e) => h.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", li, [t[83] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), u("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), d(r, {
								modelValue: h.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[61] ||= (e) => h.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])]),
							u("div", ui, [t[84] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), d(r, {
								modelValue: h.allow_editing_active_plans,
								"onUpdate:modelValue": t[62] ||= (e) => h.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", di, [t[85] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), d(r, {
								modelValue: h.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[63] ||= (e) => h.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", fi, [d(L, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[86] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function mi(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: w(pi),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: w(Tr),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: w(mt),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: w(Pn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: w(mr),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var hi = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, gi = { class: "flex flex-wrap items-start justify-between gap-3" }, _i = { class: "text-base font-semibold text-heading" }, vi = { class: "mt-1 text-sm text-subtle" }, yi = {
	key: 1,
	class: "text-right text-sm"
}, bi = { class: "font-semibold text-heading" }, xi = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, Si = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Ci = { class: "font-semibold text-heading" }, wi = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Ti = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Ei = { class: "flex flex-wrap items-center justify-between gap-3" }, Di = { class: "flex flex-wrap items-center gap-5" }, Oi = { class: "mt-4 max-w-md" }, ki = { class: "mt-4" }, Ai = {
	key: 0,
	class: "grid gap-3 md:grid-cols-4"
}, ji = {
	key: 1,
	class: "space-y-3"
}, Mi = { class: "grid gap-3 md:grid-cols-4" }, Ni = { class: "overflow-x-auto rounded-lg border border-line-default" }, Pi = { class: "min-w-full divide-y divide-line-light text-sm" }, Fi = { class: "divide-y divide-line-light" }, Ii = { class: "w-12 px-3 py-2 text-body" }, Li = { class: "min-w-44 px-3 py-2" }, Ri = { class: "min-w-44 px-3 py-2" }, zi = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Bi = { class: "ms-2 font-semibold text-heading" }, Vi = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Hi = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Ui = { class: "grid gap-2 text-sm sm:grid-cols-3" }, Wi = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Gi = { class: "font-semibold text-heading" }, Ki = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, qi = { class: "font-semibold text-heading" }, Ji = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Yi = { class: "text-subtle" }, Xi = { class: "font-semibold text-heading" }, Zi = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlan",
	props: {
		context: {},
		showToggle: { type: Boolean }
	},
	setup(e) {
		let n = e, r = A, s = [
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
		], f = t(() => {
			let e = N()?.allowed_frequencies;
			return e?.length ? s.filter((t) => e.includes(t.id)) : s;
		}), h = t(() => {
			let e = N()?.allowed_invoice_relationship_modes, t = [{
				id: "child",
				label: "Child invoice of parent"
			}, {
				id: "independent",
				label: "Independent invoice"
			}];
			return e?.length ? t.filter((t) => e.includes(t.id)) : t;
		}), ee = t(() => N()?.maximum_interest_percentage ?? 100), S = t(() => N()?.maximum_installment_count ?? 36), w = t(() => n.context.currency()), T = t(() => {
			let e = N();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(F.value * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, w.value) : 0;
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
			let e = N()?.allowed_interest_types;
			return e?.length ? E.filter((t) => e.includes(t.id)) : E;
		}), O = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), F = t(() => Math.max(0, Math.round(n.context.total()))), I = t(() => Math.min(F.value, Z(r.downPaymentAmount, w.value))), L = t(() => Q(T.value, w.value)), R = t(() => Math.max(0, F.value - I.value)), z = t(() => r.interestType === "percentage" ? Math.round(R.value * U(r.interestRate) / 100) : r.interestType === "fixed" ? Z(r.interestAmount, w.value) : 0), B = t(() => R.value + z.value), te = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(B.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + Z(t.amount, w.value), 0)), H = t(() => B.value - V.value);
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function W(e) {
			return se(e, w.value);
		}
		function G() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function q(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function J(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), r.frequency === "days" && t.setDate(t.getDate() + e * Math.max(1, Number(r.frequencyIntervalDays) || 1)), q(t));
		}
		function ne() {
			let e = G(), t = Math.floor(B.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? B.value - n : t;
				r.amount = Q(Math.max(0, a), w.value), n += a;
			});
		}
		function Y(e = !1, t = !0) {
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
			}), t && ne();
		}
		function X(e) {
			let t = Z(r.manualInstallments[e]?.amount ?? 0, w.value), n = V.value - t;
			return Q(Math.max(0, B.value - n), w.value);
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && Y(!1, N()?.auto_distribute_manual_installments === !0);
		}), i(() => [
			r.frequency,
			r.frequencyIntervalDays,
			r.firstDueDate
		], () => {
			r.scheduleType === "manual" && Y(!0, !1);
		}), i(B, () => {
			r.scheduleType === "manual" && Y(!1, N()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await K.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || T.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), T = _("BaseRadio");
			return k.value && (e.showToggle || C(r).enabled) ? (c(), l("section", hi, [u("div", gi, [u("div", null, [u("h2", _i, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", vi, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: C(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => C(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", yi, [n[18] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", bi, p(W(F.value)), 1)]))]), C(r).enabled ? (c(), l("div", xi, [
				e.showToggle ? (c(), l("div", Si, [n[19] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", Ci, p(W(F.value)), 1)])) : g("", !0),
				u("div", wi, [
					d(o, { label: "Additional down payment" }, {
						default: v(() => [d(a, {
							modelValue: C(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => C(r).downPaymentAmount = e,
							type: "number",
							min: L.value,
							max: C(Q)(F.value, w.value),
							step: C($)(w.value)
						}, null, 8, [
							"modelValue",
							"min",
							"max",
							"step"
						])]),
						_: 1
					}),
					d(o, { label: "Interest" }, {
						default: v(() => [d(s, {
							modelValue: C(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => C(r).interestType = e,
							options: D.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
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
							max: ee.value,
							step: C($)(w.value),
							"inline-addon": "%"
						}, null, 8, [
							"modelValue",
							"max",
							"step"
						])]),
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
				u("div", Ti, [
					u("div", Ei, [n[20] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", Di, [O.value.includes("automatic") ? (c(), y(T, {
						key: 0,
						id: "invoice-create-schedule-automatic",
						modelValue: C(r).scheduleType,
						"onUpdate:modelValue": n[5] ||= (e) => C(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "automatic",
						label: "Automatic"
					}, null, 8, ["modelValue"])) : g("", !0), O.value.includes("manual") ? (c(), y(T, {
						key: 1,
						id: "invoice-create-schedule-manual",
						modelValue: C(r).scheduleType,
						"onUpdate:modelValue": n[6] ||= (e) => C(r).scheduleType = e,
						name: "invoice-create-schedule-type",
						value: "manual",
						label: "Manual"
					}, null, 8, ["modelValue"])) : g("", !0)])]),
					u("div", Oi, [d(o, { label: "Invoice relationship" }, {
						default: v(() => [d(s, {
							modelValue: C(r).invoiceGenerationMode,
							"onUpdate:modelValue": n[7] ||= (e) => C(r).invoiceGenerationMode = e,
							options: h.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					})]),
					u("div", ki, [C(r).scheduleType === "automatic" ? (c(), l("div", Ai, [
						d(o, { label: "Installments" }, {
							default: v(() => [d(a, {
								modelValue: C(r).installmentCount,
								"onUpdate:modelValue": n[8] ||= (e) => C(r).installmentCount = e,
								type: "number",
								min: "1",
								max: S.value,
								step: "1"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						d(o, { label: "Frequency" }, {
							default: v(() => [d(s, {
								modelValue: C(r).frequency,
								"onUpdate:modelValue": n[9] ||= (e) => C(r).frequency = e,
								options: f.value,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue", "options"])]),
							_: 1
						}),
						C(r).frequency === "days" ? (c(), y(o, {
							key: 0,
							label: "Days between installments",
							required: ""
						}, {
							default: v(() => [d(a, {
								modelValue: C(r).frequencyIntervalDays,
								"onUpdate:modelValue": n[10] ||= (e) => C(r).frequencyIntervalDays = e,
								type: "number",
								min: "1",
								max: "3650",
								step: "1"
							}, null, 8, ["modelValue"])]),
							_: 1
						})) : g("", !0),
						d(o, { label: "First due date" }, {
							default: v(() => [d(a, {
								modelValue: C(r).firstDueDate,
								"onUpdate:modelValue": [n[11] ||= (e) => C(r).firstDueDate = e, n[12] ||= (e) => C(r).firstDueDateTouched = !0],
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					])) : g("", !0), C(r).scheduleType === "manual" ? (c(), l("div", ji, [
						u("div", Mi, [
							d(o, { label: "Installments" }, {
								default: v(() => [d(a, {
									modelValue: C(r).installmentCount,
									"onUpdate:modelValue": n[13] ||= (e) => C(r).installmentCount = e,
									type: "number",
									min: "1",
									max: S.value,
									step: "1"
								}, null, 8, ["modelValue", "max"])]),
								_: 1
							}),
							d(o, { label: "Frequency" }, {
								default: v(() => [d(s, {
									modelValue: C(r).frequency,
									"onUpdate:modelValue": n[14] ||= (e) => C(r).frequency = e,
									options: f.value,
									"value-prop": "id",
									"label-key": "label"
								}, null, 8, ["modelValue", "options"])]),
								_: 1
							}),
							C(r).frequency === "days" ? (c(), y(o, {
								key: 0,
								label: "Days between installments",
								required: ""
							}, {
								default: v(() => [d(a, {
									modelValue: C(r).frequencyIntervalDays,
									"onUpdate:modelValue": n[15] ||= (e) => C(r).frequencyIntervalDays = e,
									type: "number",
									min: "1",
									max: "3650",
									step: "1"
								}, null, 8, ["modelValue"])]),
								_: 1
							})) : g("", !0),
							d(o, { label: "First due date" }, {
								default: v(() => [d(a, {
									modelValue: C(r).firstDueDate,
									"onUpdate:modelValue": [n[16] ||= (e) => C(r).firstDueDate = e, n[17] ||= (e) => C(r).firstDueDateTouched = !0],
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						]),
						u("div", Ni, [u("table", Pi, [n[21] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
							u("th", { class: "px-3 py-2 font-medium" }, "#"),
							u("th", { class: "px-3 py-2 font-medium" }, "Date"),
							u("th", { class: "px-3 py-2 font-medium" }, "Amount")
						])], -1), u("tbody", Fi, [(c(!0), l(x, null, b(C(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
							u("td", Ii, p(t + 1), 1),
							u("td", Li, [d(a, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							u("td", Ri, [d(a, {
								modelValue: e.amount,
								"onUpdate:modelValue": (t) => e.amount = t,
								type: "number",
								min: C($)(w.value),
								max: X(t),
								step: C($)(w.value)
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"min",
								"max",
								"step"
							])])
						]))), 128))])])]),
						u("div", zi, [u("div", null, [n[22] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Bi, p(W(V.value)), 1)]), u("div", null, [n[23] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(W(Math.abs(H.value))), 3)])]),
						H.value > 0 ? (c(), l("p", Vi, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (c(), l("p", Hi, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
					])) : g("", !0)])
				]),
				u("div", Ui, [
					u("div", Wi, [n[24] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", Gi, p(W(R.value)), 1)]),
					u("div", Ki, [n[25] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", qi, p(W(z.value)), 1)]),
					u("div", Ji, [u("div", Yi, p(C(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", Xi, p(W(C(r).scheduleType === "automatic" ? te.value : V.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), Qi = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, $i = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", Qi, [d(n, {
				modelValue: C(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => C(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), ea = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), l = t(() => {
			let e = a.value;
			return s.value && o.value.length === 0 && e !== null && r.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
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
}), ta = { class: "flex flex-wrap items-center justify-between gap-3" }, na = { class: "divide-y divide-line-light" }, ra = { class: "mt-1 text-xs text-muted" }, ia = { class: "flex items-center gap-2" }, aa = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), m = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_payment_plan_panel_on_invoice_detail !== !0) return !1;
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
		function ee() {
			return a.value?.currency ?? a.value?.customer?.currency ?? null;
		}
		return i(() => a.value?.id, (e) => {
			e ? h(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseButton"), r = _("router-link"), i = _("BaseFormatMoney"), s = _("BaseCard");
			return C(N)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (m.value || o.value.length) ? (c(), y(s, { key: 0 }, {
				header: v(() => [u("div", ta, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", na, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [d(r, {
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [f(p(e.reference), 1)]),
					_: 2
				}, 1032, ["to"]), u("div", ra, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1)]), u("div", ia, [d(i, {
					amount: e.financed_total,
					currency: ee(),
					class: "font-medium text-heading"
				}, null, 8, ["amount", "currency"]), e.actions.edit ? (c(), y(r, {
					key: 0,
					to: `/admin/modules/payment-plan/${e.id}/edit`,
					class: "text-sm font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [...t[2] ||= [f(" Edit ", -1)]]),
					_: 1
				}, 8, ["to"])) : g("", !0)])]))), 128))])]),
				_: 1
			})) : g("", !0);
		};
	}
}), oa = /* @__PURE__ */ s({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n([]), o = t(() => r.context.invoice()), s = t(() => i.value[0] ?? null), u = t(() => {
			let e = o.value;
			return s.value === null && e !== null && r.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function p() {
			let e = o.value;
			if (!(!e || !r.context.can("payment-plan:view"))) try {
				i.value = (await K.byInvoice(e.id)).data;
			} catch {
				i.value = [];
			}
		}
		return a(() => {
			p();
		}), (e, t) => {
			let n = _("BaseIcon"), r = _("BaseDropdownItem");
			return c(), l(x, null, [s.value?.actions.view ? (c(), y(r, {
				key: 0,
				to: `/admin/modules/payment-plan/${s.value.id}`
			}, {
				default: v(() => [d(n, {
					name: "EyeIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[0] ||= f(" View Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : g("", !0), s.value?.actions.edit ? (c(), y(r, {
				key: 1,
				to: `/admin/modules/payment-plan/${s.value.id}/edit`
			}, {
				default: v(() => [d(n, {
					name: "PencilIcon",
					class: "w-5 h-5 me-3 text-subtle group-hover:text-muted"
				}), t[1] ||= f(" Edit Payment Plan ", -1)]),
				_: 1
			}, 8, ["to"])) : u.value ? (c(), y(r, {
				key: 2,
				to: `/admin/modules/payment-plan/create?invoice=${o.value?.id}`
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
function sa(e) {
	e.registerCreateAction?.({
		id: "payment-plan.create",
		label: "New Payment Plan",
		icon: "DocumentTextIcon",
		to: "/admin/modules/payment-plan/create",
		ability: "payment-plan:create",
		visible: () => N()?.enable_payment_plans === !0
	}), e.registerInvoiceAction?.({
		id: "payment-plan.invoice-action",
		priority: 80,
		component: oa
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: ea
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: $i
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: Zi,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await K.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Z(A.downPaymentAmount, ca(n))),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(la(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? Z(A.interestAmount, ca(n)) : 0,
					schedule_type: A.scheduleType,
					invoice_generation_mode: A.invoiceGenerationMode,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					frequency_interval_days: A.frequency === "days" ? Math.max(1, Math.trunc(Number(A.frequencyIntervalDays) || 1)) : void 0,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Z(e.amount, ca(n))
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", ua(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: aa,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function ca(e) {
	return e.currency();
}
function la(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function ua(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), K.setClient(n.client), n.on?.("company:changing", () => {
		B();
	}), mi(n), sa(n), K.getSettings().then(M).catch(() => void 0);
});
//#endregion
