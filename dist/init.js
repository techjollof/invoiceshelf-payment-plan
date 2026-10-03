//#region Modules/PaymentPlan/resources/scripts/runtime/vue-shim.ts
var e = globalThis.__invoiceshelf_vue;
if (!e) throw Error("InvoiceShelf Vue runtime is not available.");
var t = e.computed, n = e.ref, r = e.reactive, i = e.watch, a = e.onMounted, o = e.onBeforeUnmount, s = e.defineComponent, c = e.openBlock, l = e.createElementBlock, u = e.createElementVNode, d = e.createVNode, f = e.createTextVNode, p = e.toDisplayString, m = e.normalizeClass, h = e.normalizeStyle, g = e.createCommentVNode, _ = e.resolveComponent;
e.resolveDynamicComponent;
var v = e.withCtx, y = e.createBlock;
e.createSlots;
var b = e.renderList, x = e.Fragment;
e.createBaseVNode, e.createStaticVNode, e.mergeProps;
var S = e.withModifiers, C = e.withKeys;
e.withDirectives, e.vShow;
var w = e.unref;
e.isRef;
var T = e.markRaw, E = null, D = null, O = null, k = n(null), A = r({
	enabled: !1,
	downPaymentAmount: "0",
	interestType: "none",
	interestRate: "0",
	interestAmount: "0",
	scheduleType: "automatic",
	installmentCount: 12,
	frequency: "monthly",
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
		installmentCount: k.value?.default_installment_count ?? 12,
		frequency: k.value?.default_frequency ?? "monthly",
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
	E = e, D = t;
}
function I() {
	if (!E) throw Error("Payment Plan runtime has not been initialized.");
	return E;
}
function L() {
	if (!D) throw Error("Payment Plan router has not been initialized.");
	return D;
}
function R() {
	return L().currentRoute.value;
}
function z() {
	return O;
}
async function B() {
	return O = (await I().get("/api/v1/bootstrap")).data.current_company_currency ?? null, O;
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
}, q = n([]), J = n(null), Y = n(null), X = n(!1), Z = n(null), Q = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ee() {
	let e = t(() => q.value);
	async function n(e = {}) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.list(e);
			q.value = t.data, t.meta && (Q.value = t.meta);
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			X.value = !1;
		}
	}
	async function i(e) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.get(e);
			return J.value = t, t;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function a(e) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.create(e);
			return q.value.unshift(t), t;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function o(e, t) {
		X.value = !0, Z.value = null;
		try {
			let n = await K.update(e, t), r = q.value.findIndex((t) => t.id === e);
			return r !== -1 && (q.value[r] = n), J.value?.id === e && (J.value = n), n;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function s(e) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.confirm(e), n = q.value.findIndex((t) => t.id === e);
			return n !== -1 && (q.value[n] = t), J.value?.id === e && (J.value = t), t;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function c(e) {
		X.value = !0, Z.value = null;
		try {
			await K.cancel(e);
			let t = q.value.findIndex((t) => t.id === e);
			t !== -1 && (q.value[t].status = "cancelled"), J.value?.id === e && (J.value.status = "cancelled");
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function l(e) {
		X.value = !0, Z.value = null;
		try {
			await K.delete(e), q.value = q.value.filter((t) => t.id !== e), J.value?.id === e && (J.value = null);
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			X.value = !1;
		}
	}
	async function u(e) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.getProgress(e);
			return Y.value = t, t;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			X.value = !1;
		}
	}
	async function d(e, t) {
		X.value = !0, Z.value = null;
		try {
			let n = await K.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			X.value = !1;
		}
	}
	async function f(e) {
		X.value = !0, Z.value = null;
		try {
			let t = await K.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			X.value = !1;
		}
	}
	function p(e) {
		let t = q.value.findIndex((t) => t.id === e.id);
		t !== -1 && (q.value[t] = e), J.value = e;
	}
	async function m(e, t) {
		X.value = !0, Z.value = null;
		try {
			p(await K.deleteInstallment(e, t));
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			X.value = !1;
		}
	}
	async function h(e, t, n) {
		X.value = !0, Z.value = null;
		try {
			p(await K.mergeInstallments(e, t, n));
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			X.value = !1;
		}
	}
	async function g(e, t, n) {
		X.value = !0, Z.value = null;
		try {
			p(await K.splitInstallment(e, t, n));
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			X.value = !1;
		}
	}
	async function _(e, t) {
		X.value = !0, Z.value = null;
		try {
			p(await K.rescheduleInstallments(e, t));
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			X.value = !1;
		}
	}
	async function v(e) {
		X.value = !0, Z.value = null;
		try {
			p(await K.recalculateSchedule(e));
		} catch (e) {
			throw Z.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			X.value = !1;
		}
	}
	function y() {
		J.value = null, Y.value = null;
	}
	function b() {
		Z.value = null;
	}
	return r({
		plans: q,
		currentPlan: J,
		progress: Y,
		loading: X,
		error: Z,
		pagination: Q,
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
function te(e, t) {
	let n = t?.precision ?? 2, r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = (e / 100).toFixed(n).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var $ = { class: "flex flex-wrap items-center justify-between gap-4" }, ne = { class: "text-lg font-medium text-heading" }, re = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, ie = { class: "space-y-6" }, ae = {
	key: 0,
	class: "space-y-4"
}, oe = {
	key: 1,
	class: "space-y-4"
}, se = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, ce = { class: "flex items-center justify-between gap-3" }, le = { class: "flex items-center justify-between gap-3" }, ue = {
	key: 2,
	class: "space-y-4"
}, de = { class: "space-y-3" }, fe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, pe = { class: "flex justify-between" }, me = { class: "flex justify-between" }, he = { class: "flex justify-between border-t border-line-default pt-2" }, ge = {
	key: 3,
	class: "space-y-4"
}, _e = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ve = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, ye = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, be = { class: "overflow-x-auto rounded-lg border border-line-default" }, xe = { class: "min-w-full divide-y divide-line-default" }, Se = { class: "divide-y divide-line-light" }, Ce = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, we = { class: "px-4 py-3" }, Te = { class: "px-4 py-3" }, Ee = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, De = { class: "flex justify-between" }, Oe = { class: "flex justify-between" }, ke = { class: "flex justify-between" }, Ae = {
	key: 0,
	class: "text-alert-error-text"
}, je = {
	key: 1,
	class: "text-alert-warning-text"
}, Me = {
	key: 4,
	class: "space-y-4"
}, Ne = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Pe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Fe = { class: "font-medium text-heading" }, Ie = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Le = { class: "font-medium text-heading" }, Re = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ze = { class: "font-medium text-heading" }, Be = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ve = { class: "text-muted" }, He = { class: "font-medium text-heading" }, Ue = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, We = { class: "font-medium text-heading" }, Ge = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ke = { class: "font-semibold text-primary-500" }, qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Je = { class: "font-medium text-heading" }, Ye = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Xe = { class: "font-medium capitalize text-heading" }, Ze = { class: "flex flex-wrap items-center justify-between gap-3" }, Qe = { key: 1 }, $e = { class: "flex gap-3" }, et = 5, tt = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = ee(), S = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), C = n(!1), w = n(null), T = n(1), E = r({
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
			first_due_date: ht()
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
			}
		], N = t(() => {
			let e = A.value?.allowed_frequencies;
			return e?.length ? j.filter((t) => e.includes(t.id)) : j;
		}), F = t(() => A.value?.allowed_schedule_modes ?? ["automatic", "manual"]), I = t(() => A.value?.maximum_installment_count ?? 36), z = t(() => A.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), B = t(() => A.value?.maximum_interest_percentage ?? 100), V = t(() => {
			let e = A.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(E.original_amount * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
		}), H = t(() => ft(E.installment_count)), U = t(() => dt(E.down_payment_amount)), W = t(() => Math.max(0, E.original_amount - (D.value?.due_amount ?? 0))), G = t(() => W.value > 0), q = t(() => D.value?.due_amount ?? 0), J = t(() => E.interest_type === "percentage" ? Math.round(q.value * Number(E.interest_rate || 0) / 100) : E.interest_type === "fixed" ? dt(E.interest_amount) : 0), Y = t(() => q.value + J.value), X = t(() => k.value.reduce((e, t) => e + dt(t.amount), 0)), Z = t(() => Y.value - X.value);
		function Q(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${pt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function tt(e) {
			let t = (await K.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: Q(e)
			}));
			return D.value && !t.some((e) => e.id === D.value?.id) && t.unshift({
				...D.value,
				label: Q(D.value)
			}), t;
		}
		async function nt(e) {
			if (!e) {
				E.original_invoice_id = null, D.value = null, O.value = null;
				return;
			}
			E.original_invoice_id = e.id, D.value = e, O.value = {
				...e,
				label: Q(e)
			}, E.original_amount = e.total, E.reference = "", E.down_payment_amount = String((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) / 100), (e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) === 0 && (E.down_payment_amount = String(V.value / 100)), E.first_due_date = P(A.value, e.invoice_date, e.due_date), E.schedule_type === "manual" && vt(A.value?.auto_distribute_manual_installments === !0);
		}
		function rt() {
			return E.original_invoice_id !== null;
		}
		function it() {
			let e = dt(E.down_payment_amount);
			return G.value ? !0 : e >= V.value && e <= q.value;
		}
		function at() {
			return z.value.includes(E.interest_type) ? E.interest_type === "percentage" ? Number(E.interest_rate) >= 0 && Number(E.interest_rate) <= B.value : E.interest_type !== "fixed" || dt(E.interest_amount) >= 0 : !1;
		}
		function ot() {
			return Y.value <= 0 ? !0 : E.schedule_type === "automatic" ? H.value > 0 && H.value <= I.value && !!E.first_due_date && (U.value === 0 || U.value === Y.value && H.value === 1 || U.value < Y.value && H.value > 1) : H.value > 0 && H.value <= I.value && k.value.length === H.value && k.value.every((e) => e.due_date && dt(e.amount) > 0) && X.value === Y.value && (!G.value || U.value === 0 || dt(k.value[0]?.amount || 0) === U.value);
		}
		function st() {
			return rt() && it() && at() && ot();
		}
		function ct() {
			T.value < et && T.value++;
		}
		function lt() {
			T.value > 1 && T.value--;
		}
		async function ut() {
			if (!st()) {
				w.value = "Please complete all required fields";
				return;
			}
			C.value = !0, w.value = null;
			try {
				let e = E.schedule_type === "manual" && k.value[0]?.due_date || E.first_due_date, t = {
					original_invoice_id: E.original_invoice_id,
					down_payment_amount: dt(E.down_payment_amount),
					interest_type: E.interest_type,
					interest_rate: E.interest_type === "percentage" ? Math.round(Number(E.interest_rate || 0) * 100) : 0,
					interest_amount: E.interest_type === "fixed" ? dt(E.interest_amount) : 0,
					schedule_type: E.schedule_type,
					installment_count: H.value,
					frequency: E.frequency,
					first_due_date: e,
					installments: E.schedule_type === "manual" ? k.value.map((e) => ({
						due_date: e.due_date,
						amount: dt(e.amount)
					})) : void 0
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				C.value = !1;
			}
		}
		function dt(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function ft(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function pt(e, t) {
			return te(e, t ?? D.value?.currency ?? D.value?.customer?.currency);
		}
		function mt(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ht() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), mt(e);
		}
		function gt(e) {
			let t = /* @__PURE__ */ new Date(`${E.first_due_date}T00:00:00`);
			return E.frequency === "weekly" && t.setDate(t.getDate() + e * 7), E.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), E.frequency === "monthly" && t.setMonth(t.getMonth() + e), E.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), mt(t);
		}
		function _t() {
			let e = H.value;
			if (e === 0) return;
			let t = G.value ? 0 : U.value, n = t > 0 ? e - 1 : e, r = Y.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			k.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? Y.value - a : i;
				n.amount = String(o / 100), r === 0 && t > 0 || (a += o);
			});
		}
		function vt(e = !1) {
			let t = H.value;
			for (; k.value.length < t;) k.value.push({
				due_date: gt(k.value.length),
				amount: "0"
			});
			k.value.splice(t), e && _t();
		}
		async function yt(e, t) {
			await nt(t);
		}
		function bt(e) {
			let t = dt(k.value[e]?.amount || 0), n = X.value - t;
			return Math.max(0, Y.value - n) / 100;
		}
		return a(async () => {
			let e = K.getSettings(), t = S.value === null ? null : K.getEligibleInvoice(S.value);
			try {
				A.value = await e, M(A.value), E.schedule_type = A.value.default_schedule_mode, E.frequency = A.value.default_frequency, E.interest_type = A.value.default_interest_type, E.installment_count = Math.min(A.value.default_installment_count, A.value.maximum_installment_count), E.first_due_date = P(A.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await nt(await t);
			} catch (e) {
				w.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => E.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || vt(A.value?.auto_distribute_manual_installments === !0);
		}), i(() => E.installment_count, () => {
			E.schedule_type === "manual" && vt(A.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), h = _("BaseInput"), A = _("BaseInputGrid"), j = _("BaseFormatMoney"), M = _("BaseRadio"), P = _("BaseSelectInput"), L = _("BaseButton"), R = _("BaseCard"), V = _("BasePage");
			return c(), y(V, null, {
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
					d(R, { class: "mt-5 w-full" }, {
						header: v(() => [u("div", $, [u("h2", ne, " Step " + p(T.value) + " of " + p(et), 1), u("div", re, [(c(), l(x, null, b(et, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= T.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < et ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < T.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", Ze, [T.value > 1 ? (c(), y(L, {
							key: 0,
							variant: "white",
							disabled: C.value,
							onClick: lt
						}, {
							default: v(() => [...t[40] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", Qe)), u("div", $e, [T.value < et ? (c(), y(L, {
							key: 0,
							variant: "primary",
							disabled: T.value === 1 && !rt() || T.value === 2 && !it() || T.value === 3 && !at() || T.value === 4 && !ot() || C.value,
							onClick: ct
						}, {
							default: v(() => [...t[41] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(L, {
							key: 1,
							variant: "primary",
							loading: C.value,
							disabled: !st(),
							onClick: ut
						}, {
							default: v(() => [...t[42] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", ie, [
							T.value === 1 ? (c(), l("section", ae, [t[17] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), d(s, {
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
									"resolve-on-load": S.value === null,
									searchable: "",
									options: tt,
									placeholder: "Select an invoice",
									onSelect: yt,
									onDeselect: t[1] ||= (e) => nt(null),
									onClear: t[2] ||= (e) => nt(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							T.value === 2 ? (c(), l("section", oe, [
								t[20] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), u("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								d(A, null, {
									default: v(() => [d(s, { label: "Original amount" }, {
										default: v(() => [d(h, {
											"model-value": pt(E.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}), d(s, {
										label: G.value ? "Already paid on source invoice" : "Initial payment due",
										required: !G.value
									}, {
										default: v(() => [d(h, {
											modelValue: E.down_payment_amount,
											"onUpdate:modelValue": t[3] ||= (e) => E.down_payment_amount = e,
											type: "number",
											min: "0",
											max: q.value / 100,
											step: "0.01",
											disabled: G.value
										}, null, 8, [
											"modelValue",
											"max",
											"disabled"
										])]),
										_: 1
									}, 8, ["label", "required"])]),
									_: 1
								}),
								u("div", se, [u("div", ce, [t[18] ||= u("span", { class: "text-body" }, "Already paid", -1), d(j, {
									amount: W.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", le, [t[19] ||= u("span", { class: "text-body" }, "Outstanding to finance", -1), d(j, {
									amount: q.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							T.value === 3 ? (c(), l("section", ue, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								u("div", de, [
									z.value.includes("none") ? (c(), y(M, {
										key: 0,
										id: "interest-none",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : g("", !0),
									z.value.includes("percentage") ? (c(), y(M, {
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
											max: B.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0),
									z.value.includes("fixed") ? (c(), y(M, {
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
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0)
								]),
								u("div", fe, [
									u("div", pe, [t[21] ||= u("span", { class: "text-body" }, "Principal", -1), d(j, {
										amount: q.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", me, [t[22] ||= u("span", { class: "text-body" }, "Interest", -1), d(j, {
										amount: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", he, [t[23] ||= u("span", { class: "font-medium text-heading" }, "Plan total", -1), d(j, {
										amount: Y.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount"])])
								])
							])) : g("", !0),
							T.value === 4 ? (c(), l("section", ge, [
								t[31] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								F.value.includes("automatic") ? (c(), y(M, {
									key: 0,
									id: "schedule-automatic",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[9] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "automatic" ? (c(), l("div", _e, [d(A, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: E.installment_count,
												"onUpdate:modelValue": t[10] ||= (e) => E.installment_count = e,
												type: "number",
												min: "1",
												max: I.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(P, {
												modelValue: E.frequency,
												"onUpdate:modelValue": t[11] ||= (e) => E.frequency = e,
												options: N.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: E.first_due_date,
												"onUpdate:modelValue": t[12] ||= (e) => E.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", ve, [
									t[25] ||= f(" Approximate installment: ", -1),
									d(j, {
										amount: H.value > 0 ? Math.round(Y.value / H.value) : 0,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"]),
									t[26] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								F.value.includes("manual") ? (c(), y(M, {
									key: 2,
									id: "schedule-manual",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[13] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "manual" ? (c(), l("div", ye, [
									d(A, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: E.installment_count,
													"onUpdate:modelValue": t[14] ||= (e) => E.installment_count = e,
													type: "number",
													min: "1",
													max: I.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(P, {
													modelValue: E.frequency,
													"onUpdate:modelValue": t[15] ||= (e) => E.frequency = e,
													options: N.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											d(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: E.first_due_date,
													"onUpdate:modelValue": t[16] ||= (e) => E.first_due_date = e,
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
									])], -1), u("tbody", Se, [(c(!0), l(x, null, b(k.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Ce, p(t + 1), 1),
										u("td", we, [d(h, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Te, [d(h, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: bt(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Ee, [
										u("div", De, [t[28] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: X.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Oe, [t[29] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: Y.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", ke, [t[30] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, Z.value),
											class: m(["font-semibold", Z.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										X.value > Y.value ? (c(), l("p", Ae, " Manual schedule total cannot exceed the financed total. ")) : X.value < Y.value ? (c(), l("p", je, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							T.value === 5 ? (c(), l("section", Me, [t[39] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Ne, [
								u("div", Pe, [t[32] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Fe, p(D.value?.invoice_number), 1)]),
								u("div", Ie, [t[33] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Le, p(D.value?.customer?.name || "Customer"), 1)]),
								u("div", Re, [t[34] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", ze, [d(j, { amount: E.original_amount }, null, 8, ["amount"])])]),
								u("div", Be, [u("dt", Ve, p(G.value ? "Already paid" : "Initial payment due"), 1), u("dd", He, [d(j, { amount: U.value }, null, 8, ["amount"])])]),
								u("div", Ue, [t[35] ||= u("dt", { class: "text-muted" }, "Outstanding to finance", -1), u("dd", We, [d(j, { amount: q.value }, null, 8, ["amount"])])]),
								u("div", Ge, [t[36] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ke, [d(j, { amount: Y.value }, null, 8, ["amount"])])]),
								u("div", qe, [t[37] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Je, p(H.value), 1)]),
								u("div", Ye, [t[38] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", Xe, p(E.schedule_type) + " (" + p(E.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), nt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, rt = { class: "space-y-5 lg:col-span-2" }, it = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, at = { class: "space-y-5" }, ot = { class: "mb-1 flex justify-between text-sm" }, st = { class: "font-medium text-heading" }, ct = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, lt = { class: "mt-1 text-xs text-muted" }, ut = { class: "mb-1 flex justify-between text-sm" }, dt = { class: "font-medium text-heading" }, ft = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, pt = { class: "mt-1 text-xs text-muted" }, mt = { class: "flex flex-wrap items-center justify-between gap-3" }, ht = [
	"aria-label",
	"checked",
	"onChange"
], gt = {
	key: 1,
	class: "text-muted"
}, _t = {
	key: 0,
	class: "font-medium text-body"
}, vt = {
	key: 1,
	class: "text-muted"
}, yt = {
	key: 1,
	class: "flex justify-end gap-2"
}, bt = {
	key: 2,
	class: "text-sm text-muted"
}, xt = { class: "space-y-5" }, St = { class: "divide-y divide-line-light" }, Ct = { class: "flex justify-between gap-4 py-3 text-sm" }, wt = { class: "flex justify-between gap-4 py-3 text-sm" }, Tt = { class: "capitalize text-body" }, Et = { class: "flex justify-between gap-4 py-3 text-sm" }, Dt = { class: "text-body" }, Ot = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, kt = { class: "capitalize text-body" }, At = { class: "flex justify-between gap-4 py-3 text-sm" }, jt = { class: "text-right text-body" }, Mt = { class: "flex justify-between gap-4 py-3 text-sm" }, Nt = { class: "text-muted" }, Pt = { class: "text-right" }, Ft = {
	key: 0,
	class: "block text-xs text-muted"
}, It = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Lt = { class: "text-body" }, Rt = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, zt = { class: "text-body" }, Bt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Vt = { class: "text-body" }, Ht = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ut = { class: "text-body" }, Wt = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Gt = { class: "text-body" }, Kt = { class: "space-y-3" }, qt = { class: "font-medium text-heading" }, Jt = { class: "text-xs text-muted" }, Yt = {
	key: 0,
	class: "text-sm text-muted"
}, Xt = { class: "space-y-4 p-4 md:p-6" }, Zt = { class: "text-sm text-muted" }, Qt = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, $t = { class: "space-y-4 p-4 md:p-6" }, en = { class: "flex items-center text-sm font-medium text-heading" }, tn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, nn = { class: "space-y-4 p-4 md:p-6" }, rn = {
	key: 1,
	class: "text-sm text-muted"
}, an = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, on = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, sn = {
	key: 1,
	class: "flex justify-center py-12"
}, cn = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = ee(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => r.progress), C = t(() => r.loading), T = t(() => o.value?.installments || []), E = t(() => o.value?.actions), D = n([]), O = n(!1), k = n(!1), A = n(!1), j = n(""), M = n([]), N = n(null), P = n([]), F = n(null), I = t(() => s.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), z = t(() => s.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), B = t(() => T.value.filter((e) => D.value.includes(e.id) && !e.is_generated)), V = t(() => P.value.reduce((e, t) => e + Q(t.amount), 0)), H = t(() => N.value !== null && P.value.length >= 2 && P.value.every((e) => e.dueDate && Q(e.amount) > 0) && V.value === N.value.amount), U = [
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
				key: "actions",
				label: "",
				sortable: !1,
				tdClass: "text-right"
			}
		];
		function W(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function G(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function K(e) {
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
		function q(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function J(e, t) {
			D.value = t ? [...D.value, e] : D.value.filter((t) => t !== e);
		}
		function Y(e) {
			return E.value?.merge_installments === !0 && !e.is_generated;
		}
		function X(e) {
			return e.target.checked;
		}
		function Z(e) {
			return e.slice(0, 10);
		}
		function Q(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function te(e) {
			return (e / 100).toFixed(2);
		}
		function $() {
			O.value = !1, k.value = !1, A.value = !1, j.value = "", M.value = [], N.value = null, P.value = [], F.value = null;
		}
		async function ne() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), D.value = [], $();
		}
		async function re() {
			await r.confirmPlan(i.value), await ne();
		}
		async function ie() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await ne());
		}
		async function ae() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), L().push("/admin/modules/payment-plan"));
		}
		async function oe(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function se() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function ce(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function le() {
			B.value.length < 2 || (j.value = B.value.map((e) => Z(e.due_date)).sort().pop() ?? "", F.value = null, O.value = !0);
		}
		async function ue() {
			if (!(B.value.length < 2)) try {
				await r.mergeInstallments(i.value, B.value.map((e) => e.id), j.value || void 0), await r.fetchProgress(i.value), D.value = [], $();
			} catch {
				F.value = r.error || "Failed to merge installments";
			}
		}
		function de() {
			B.value.length < 1 || (M.value = B.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: Z(e.due_date)
			})), F.value = null, k.value = !0);
		}
		async function fe() {
			if (!(!M.value.length || M.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, M.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), D.value = [], $();
			} catch {
				F.value = r.error || "Failed to reschedule installments";
			}
		}
		function pe(e) {
			let t = Math.floor(e.amount / 2);
			N.value = e, P.value = [{
				dueDate: Z(e.due_date),
				amount: te(t)
			}, {
				dueDate: Z(e.due_date),
				amount: te(e.amount - t)
			}], F.value = null, A.value = !0;
		}
		function me() {
			N.value && P.value.push({
				dueDate: Z(N.value.due_date),
				amount: "0.00"
			});
		}
		function he(e) {
			P.value.length <= 2 || P.value.splice(e, 1);
		}
		async function ge() {
			if (!(!N.value || !H.value)) try {
				await r.splitInstallment(i.value, N.value.id, P.value.map((e) => ({
					due_date: e.dueDate,
					amount: Q(e.amount)
				}))), await r.fetchProgress(i.value), $();
			} catch {
				F.value = r.error || "Failed to split installment";
			}
		}
		async function _e() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			ne();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), s = _("router-link"), L = _("BasePageHeader"), R = _("BaseErrorAlert"), Z = _("BaseFormatMoney"), Q = _("BaseCard"), ee = _("BaseTable"), te = _("BaseInput"), ne = _("BaseInputGroup"), ve = _("BaseModal"), ye = _("BaseIcon"), be = _("BaseSpinner"), xe = _("BasePage");
			return c(), y(xe, null, {
				default: v(() => [
					o.value ? (c(), l(x, { key: 0 }, [
						d(L, { title: o.value.reference }, {
							actions: v(() => [
								E.value?.confirm ? (c(), y(a, {
									key: 0,
									variant: "primary",
									loading: C.value,
									onClick: re
								}, {
									default: v(() => [...t[1] ||= [f(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								E.value?.generate_invoice ? (c(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: C.value,
									onClick: se
								}, {
									default: v(() => [...t[2] ||= [f(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								E.value?.merge_installments ? (c(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: B.value.length < 2 || C.value,
									onClick: le
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: B.value.length < 1 || C.value,
									onClick: de
								}, {
									default: v(() => [...t[4] ||= [f(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.recalculate_schedule ? (c(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: C.value,
									onClick: _e
								}, {
									default: v(() => [...t[5] ||= [f(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.cancel ? (c(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: ie
								}, {
									default: v(() => [...t[6] ||= [f(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.delete ? (c(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: ae
								}, {
									default: v(() => [...t[7] ||= [f(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.edit ? (c(), y(s, {
									key: 7,
									to: `/admin/modules/payment-plan/${o.value.id}/edit`,
									class: "ml-3"
								}, {
									default: v(() => [d(a, {
										variant: "white",
										disabled: C.value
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
						w(r).error ? (c(), y(R, {
							key: 0,
							class: "mt-5",
							errors: [w(r).error]
						}, null, 8, ["errors"])) : g("", !0),
						u("div", nt, [u("div", rt, [
							d(Q, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", it, [
									u("div", null, [t[10] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(Z, {
										amount: o.value.original_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[11] ||= u("p", { class: "text-sm text-muted" }, "Down payment", -1), d(Z, {
										amount: o.value.down_payment_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[12] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(Z, {
										amount: o.value.interest_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[13] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(Z, {
										amount: o.value.financed_total,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount"])])
								])]),
								_: 1
							}),
							d(Q, null, {
								header: v(() => [...t[14] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [u("div", at, [u("div", null, [
									u("div", ot, [t[15] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", st, p(I.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", ct, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, I.value.percentage)}%` })
									}, null, 4)]),
									u("p", lt, [
										d(Z, { amount: I.value.paid }, null, 8, ["amount"]),
										t[16] ||= f(" / ", -1),
										d(Z, { amount: I.value.total }, null, 8, ["amount"]),
										t[17] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", ut, [t[18] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", dt, p(z.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", ft, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, z.value.percentage)}%` })
									}, null, 4)]),
									u("p", pt, p(z.value.paid) + " / " + p(z.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(Q, { "container-class": "p-0" }, {
								header: v(() => [u("div", mt, [t[20] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), E.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: C.value,
									onClick: se
								}, {
									default: v(() => [...t[19] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(ee, {
									data: T.value,
									columns: U,
									loading: C.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [Y(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: D.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => J(e.data.id, X(t))
									}, null, 40, ht)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(W(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(Z, { amount: e.data.amount }, null, 8, ["amount"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", K(e.data.financial_status)]) }, p(G(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(Z, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(Z, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(s, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", gt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", _t, p(e.data.invoice_reference), 1)) : (c(), l("span", vt, "-"))]),
									"cell-actions": v(({ row: e }) => [E.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: C.value,
										onClick: (t) => oe(e.data)
									}, {
										default: v(() => [...t[21] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : E.value?.delete_installment && !e.data.is_generated ? (c(), l("div", yt, [d(a, {
										size: "sm",
										variant: "white",
										disabled: C.value,
										onClick: (t) => pe(e.data)
									}, {
										default: v(() => [...t[22] ||= [f(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), d(a, {
										size: "sm",
										variant: "danger",
										disabled: C.value,
										onClick: (t) => ce(e.data)
									}, {
										default: v(() => [...t[23] ||= [f(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (c(), l("span", bt, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							})
						]), u("div", xt, [d(Q, { class: "h-fit" }, {
							header: v(() => [...t[24] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", St, [
								u("div", Ct, [t[25] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", K(o.value.state)]) }, p(G(o.value.state)), 3)])]),
								u("div", wt, [t[26] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", Tt, p(o.value.schedule_type), 1)]),
								u("div", Et, [t[27] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Dt, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", Ot, [t[28] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", kt, p(o.value.frequency), 1)])) : g("", !0),
								u("div", At, [t[29] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", jt, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", Mt, [u("dt", Nt, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Pt, [d(s, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", Ft, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", It, [t[30] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", Lt, p(W(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", Rt, [t[31] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", zt, p(W(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", Bt, [t[32] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Vt, p(W(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", Ht, [t[33] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", Ut, p(W(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", Wt, [t[34] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Gt, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(Z, {
									key: 0,
									amount: o.value.interest_amount
								}, null, 8, ["amount"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(Q, { class: "h-fit" }, {
							header: v(() => [...t[35] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", Kt, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", qt, p(q(e.action)), 1), u("div", Jt, p(W(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", Yt, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(ve, {
						show: O.value,
						closable: "",
						onClose: $
					}, {
						header: v(() => [...t[36] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", Qt, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: $
						}, {
							default: v(() => [...t[37] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: C.value,
							disabled: B.value.length < 2
						}, {
							default: v(() => [...t[38] ||= [f("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-merge-form",
							onSubmit: S(ue, ["prevent"])
						}, [u("div", Xt, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", Zt, " Combine " + p(B.value.length) + " selected draft installments into one. ", 1),
							d(ne, { label: "Merged due date" }, {
								default: v(() => [d(te, {
									modelValue: j.value,
									"onUpdate:modelValue": t[0] ||= (e) => j.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(ve, {
						show: k.value,
						closable: "",
						size: "lg",
						onClose: $
					}, {
						header: v(() => [...t[39] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", tn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: $
						}, {
							default: v(() => [...t[40] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: C.value,
							disabled: !M.value.length || M.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[41] ||= [f(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: S(fe, ["prevent"])
						}, [u("div", $t, [F.value ? (c(), y(R, {
							key: 0,
							errors: [F.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(M.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", en, " Installment " + p(e.installmentNumber), 1), d(ne, { label: "Due date" }, {
							default: v(() => [d(te, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(ve, {
						show: A.value,
						closable: "",
						size: "lg",
						onClose: $
					}, {
						header: v(() => [...t[42] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", on, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: $
						}, {
							default: v(() => [...t[48] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: C.value,
							disabled: !H.value
						}, {
							default: v(() => [...t[49] ||= [f("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-split-form",
							onSubmit: S(ge, ["prevent"])
						}, [u("div", nn, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							N.value ? (c(), l("p", rn, [
								t[43] ||= f(" Replacement amounts must equal ", -1),
								d(Z, { amount: N.value.amount }, null, 8, ["amount"]),
								t[44] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(P.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d(ne, { label: "Due date" }, {
									default: v(() => [d(te, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(ne, { label: "Amount" }, {
									default: v(() => [d(te, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: "0.01",
										step: "0.01"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(a, {
									type: "button",
									size: "sm",
									variant: "danger",
									disabled: P.value.length <= 2,
									onClick: (e) => he(n)
								}, {
									left: v((e) => [d(ye, {
										name: "TrashIcon",
										class: m(e.class)
									}, null, 8, ["class"])]),
									default: v(() => [t[45] ||= f(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							d(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: me
							}, {
								left: v((e) => [d(ye, {
									name: "PlusIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[46] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", an, [t[47] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(Z, {
								amount: V.value,
								class: m(["font-semibold", N.value && V.value !== N.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, ["amount", "class"])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && C.value ? (c(), l("div", sn, [d(be, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), ln = { class: "text-base font-semibold text-heading" }, un = { class: "font-normal text-muted" }, dn = { class: "space-y-6" }, fn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, pn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, mn = { class: "flex flex-wrap items-end gap-3" }, hn = { class: "flex flex-wrap items-end gap-3" }, gn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, _n = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, vn = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, yn = { class: "overflow-x-auto rounded-lg border border-line-default" }, bn = { class: "min-w-full divide-y divide-line-default" }, xn = { class: "divide-y divide-line-light" }, Sn = { class: "px-4 py-3 text-sm text-body" }, Cn = { class: "px-4 py-3" }, wn = { class: "px-4 py-3" }, Tn = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, En = { class: "flex justify-between" }, Dn = { class: "flex justify-between" }, On = { class: "flex justify-between" }, kn = {
	key: 0,
	class: "text-alert-error-text"
}, An = {
	key: 1,
	class: "text-alert-warning-text"
}, jn = { class: "flex justify-end gap-3" }, Mn = {
	key: 2,
	class: "flex justify-center py-12"
}, Nn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = ee(), S = t(() => Number(o.value.params.id)), C = n(null), w = n(!1), T = n(null), E = n(null), D = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: ne()
		}), O = n([]), k = t(() => D.original_amount / 100), A = t(() => Q(D.installment_count));
		t(() => X(D.down_payment_amount));
		let j = t(() => C.value?.plan_principal_amount ?? 0), N = t(() => D.interest_type === "percentage" ? Math.round(j.value * Z(D.interest_rate) / 100) : D.interest_type === "fixed" ? X(D.interest_amount) : 0), P = t(() => j.value + N.value), F = t(() => O.value.reduce((e, t) => e + X(t.amount), 0)), I = t(() => P.value - F.value), V = [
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
		], H = t(() => {
			let e = E.value?.allowed_frequencies ?? V.map((e) => e.id);
			return V.filter((t) => e.includes(t.id) || t.id === D.frequency);
		}), U = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), W = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), G = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, D.interest_type === "percentage" ? Z(D.interest_rate) : 0)), q = t(() => Math.max(E.value?.maximum_installment_count ?? 36, Q(D.installment_count)));
		async function J() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (D.reference = e.reference, D.original_amount = e.original_amount, D.down_payment_amount = String(e.down_payment_amount / 100), D.interest_type = e.interest_type, D.interest_rate = String(e.interest_rate / 100), D.interest_amount = String(e.interest_amount / 100), D.schedule_type = e.schedule_type, D.installment_count = e.installment_count, D.frequency = e.frequency || "monthly", D.first_due_date = e.first_due_date || ne(), O.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: String(e.amount / 100)
				})));
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				w.value = !1;
			}
		}
		function Y(e) {
			return te(e, z());
		}
		function X(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function Q(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function $(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ne() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), $(e);
		}
		function re(e) {
			let t = /* @__PURE__ */ new Date(`${D.first_due_date}T00:00:00`);
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), $(t);
		}
		function ie(e) {
			let t = X(O.value[e]?.amount || 0), n = F.value - t;
			return Math.max(0, P.value - n) / 100;
		}
		async function ae() {
			if (C.value) {
				w.value = !0, T.value = null;
				try {
					let e = D.schedule_type === "manual" && O.value[0]?.due_date || D.first_due_date;
					await h.updatePlan(S.value, {
						reference: D.reference,
						down_payment_amount: X(D.down_payment_amount),
						interest_type: D.interest_type,
						interest_rate: D.interest_type === "percentage" ? Math.round(Z(D.interest_rate) * 100) : 0,
						interest_amount: D.interest_type === "fixed" ? X(D.interest_amount) : 0,
						schedule_type: D.schedule_type,
						installment_count: A.value,
						frequency: D.frequency,
						first_due_date: e,
						installments: D.schedule_type === "manual" ? O.value.map((e) => ({
							due_date: e.due_date,
							amount: X(e.amount)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${S.value}`);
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
			await Promise.all([B(), J()]);
		}), i(() => [D.schedule_type, D.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = Q(t);
			for (; O.value.length < n;) O.value.push({
				due_date: re(O.value.length),
				amount: "0"
			});
			O.value.splice(n);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), E = _("BaseRadio"), A = _("BaseSelectInput"), j = _("BaseFormatMoney"), M = _("BaseButton"), N = _("router-link"), L = _("BaseCard"), R = _("BaseSpinner"), z = _("BasePage");
			return c(), y(z, { class: "mx-auto max-w-7xl" }, {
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
					C.value ? (c(), y(L, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", ln, [f(p(C.value.reference) + " ", 1), u("span", un, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", jn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[21] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: ae
						}, {
							default: v(() => [...t[22] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", dn, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", fn, " This plan cannot be modified because its state or financial history is locked. ")),
							d(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: D.reference,
									"onUpdate:modelValue": t[0] ||= (e) => D.reference = e,
									disabled: !C.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							C.value.actions.edit ? (c(), y(h, { key: 1 }, {
								default: v(() => [d(s, { label: "Original amount" }, {
									default: v(() => [d(o, {
										"model-value": Y(D.original_amount),
										disabled: ""
									}, null, 8, ["model-value"])]),
									_: 1
								}), d(s, {
									label: e.sourceCollection ? "Initial payment due / already paid" : "Down payment",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: D.down_payment_amount,
										"onUpdate:modelValue": t[1] ||= (e) => D.down_payment_amount = e,
										type: "number",
										min: "0",
										max: k.value,
										step: "0.01",
										disabled: e.sourceCollection
									}, null, 8, [
										"modelValue",
										"max",
										"disabled"
									])]),
									_: 1
								}, 8, ["label"])]),
								_: 1
							})) : g("", !0),
							C.value.actions.edit && !e.sourceCollection ? (c(), l("section", pn, [
								t[15] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								W.value.includes("none") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-none",
									modelValue: D.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => D.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", mn, [W.value.includes("percentage") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: D.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => D.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : g("", !0), D.interest_type === "percentage" ? (c(), y(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: v(() => [d(o, {
										modelValue: D.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => D.interest_rate = e,
										type: "number",
										min: "0",
										max: G.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", hn, [W.value.includes("fixed") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: D.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => D.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : g("", !0), D.interest_type === "fixed" ? (c(), y(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: v(() => [d(o, {
										modelValue: D.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => D.interest_amount = e,
										type: "number",
										min: "0",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", gn, [
								t[20] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								U.value.includes("automatic") ? (c(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "automatic" ? (c(), l("div", _n, [d(h, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: D.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => D.installment_count = e,
												type: "number",
												min: "1",
												max: q.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(A, {
												modelValue: D.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => D.frequency = e,
												options: H.value,
												"value-prop": "id",
												"label-key": "label"
											}, null, 8, ["modelValue", "options"])]),
											_: 1
										}),
										d(s, {
											label: "First due date",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: D.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => D.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								})])) : g("", !0),
								U.value.includes("manual") ? (c(), y(E, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "manual" ? (c(), l("div", vn, [
									d(h, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: D.installment_count,
													"onUpdate:modelValue": t[12] ||= (e) => D.installment_count = e,
													type: "number",
													min: "1",
													max: q.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(A, {
													modelValue: D.frequency,
													"onUpdate:modelValue": t[13] ||= (e) => D.frequency = e,
													options: H.value,
													"value-prop": "id",
													"label-key": "label"
												}, null, 8, ["modelValue", "options"])]),
												_: 1
											}),
											d(s, {
												label: "First due date",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: D.first_due_date,
													"onUpdate:modelValue": t[14] ||= (e) => D.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", yn, [u("table", bn, [t[16] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", xn, [(c(!0), l(x, null, b(O.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Sn, p(t + 1), 1),
										u("td", Cn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", wn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: ie(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Tn, [
										u("div", En, [t[17] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Dn, [t[18] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: P.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", On, [t[19] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, I.value),
											class: m(["font-semibold", I.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										F.value > P.value ? (c(), l("p", kn, " Manual schedule total cannot exceed the financed total. ")) : F.value < P.value ? (c(), l("p", An, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : w.value ? (c(), l("div", Mn, [d(R, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Pn = { class: "min-w-32" }, Fn = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, In = { class: "mt-1 text-xs text-subtle" }, Ln = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, Rn = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, zn = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = ee(), o = n(""), s = n("ALL"), b = n(!1), x = t(() => i.loading), S = [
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
				paid_amount: e.financial_progress.paid,
				outstanding_amount: e.financial_progress.outstanding,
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
		function O(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function k(e) {
			return e.charAt(0).toUpperCase() + e.slice(1);
		}
		function A(e) {
			return {
				draft: "bg-surface-muted text-muted",
				active: "bg-primary-100 text-primary-700",
				partially_paid: "bg-alert-warning-bg text-alert-warning-text",
				expired: "bg-alert-error-bg text-alert-error-text",
				completed: "bg-alert-success-bg text-alert-success-text",
				cancelled: "bg-alert-error-bg text-alert-error-text"
			}[e] ?? "bg-surface-muted text-muted";
		}
		async function j(e = 1) {
			await i.fetchPlans({
				status: s.value === "ALL" ? void 0 : s.value,
				search: o.value.trim() || void 0,
				page: e
			});
		}
		async function M(e) {
			await i.confirmPlan(e.id), await j(i.pagination.current_page);
		}
		async function N(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await j(i.pagination.current_page));
		}
		async function P(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await j(i.pagination.current_page));
		}
		function F() {
			o.value = "", s.value = "ALL", j();
		}
		function I() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			j();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), L = _("BaseButton"), R = _("BasePageHeader"), z = _("BaseInput"), B = _("BaseInputGroup"), V = _("BaseSelectInput"), H = _("BaseFilterWrapper"), U = _("BaseErrorAlert"), W = _("BaseEmptyPlaceholder"), G = _("router-link"), K = _("BaseFormatMoney"), q = _("BaseDropdownItem"), J = _("BaseDropdown"), Y = _("BaseTable"), X = _("BaseTablePagination"), Z = _("BasePage");
			return c(), y(Z, null, {
				default: v(() => [
					d(R, { title: "Payment Plans" }, {
						actions: v(() => [d(L, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => b.value = !b.value
						}, {
							left: v((e) => [d(a, {
								name: b.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(b.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), d(L, {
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
					d(H, {
						show: b.value,
						class: "mt-5",
						onClear: F
					}, {
						default: v(() => [d(B, { label: "Search" }, {
							default: v(() => [d(z, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= C((e) => j(), ["enter"])
							}, {
								left: v((e) => [d(a, {
									name: "MagnifyingGlassIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}), d(B, { label: "Status" }, {
							default: v(() => [d(V, {
								modelValue: s.value,
								"onUpdate:modelValue": [t[3] ||= (e) => s.value = e, t[4] ||= (e) => j()],
								options: S,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue"])]),
							_: 1
						})]),
						_: 1
					}, 8, ["show"]),
					w(i).error ? (c(), y(U, {
						key: 0,
						class: "mt-5",
						errors: [w(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!x.value && !T.value.length ? (c(), y(W, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [d(L, {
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
					})) : (c(), y(Y, {
						key: 2,
						data: T.value,
						columns: D,
						loading: x.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(G, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(G, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financed_total": v(({ row: e }) => [d(K, { amount: e.data.financed_total }, null, 8, ["amount"])]),
						"cell-paid_amount": v(({ row: e }) => [d(K, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
						"cell-outstanding_amount": v(({ row: e }) => [d(K, { amount: e.data.outstanding_amount }, null, 8, ["amount"])]),
						"cell-progress": v(({ row: e }) => [u("div", Pn, [u("div", Fn, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", In, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (c(), l("span", Ln, " Review required ")) : (c(), l("span", {
							key: 1,
							class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", A(e.data.state)])
						}, p(k(e.data.state)), 3))]),
						"cell-created_at": v(({ row: e }) => [f(p(O(e.data.created_at)), 1)]),
						"cell-actions": v(({ row: e }) => [d(J, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", Rn, [d(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								d(q, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [d(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[7] ||= f(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (c(), y(q, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [d(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[8] ||= f(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (c(), y(q, {
									key: 1,
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [d(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[9] ||= f(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(q, {
									key: 2,
									onClick: (t) => N(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[10] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (c(), y(q, {
									key: 3,
									onClick: (t) => P(e.data)
								}, {
									default: v(() => [d(a, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[11] ||= f(" Delete Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0)
							]),
							_: 2
						}, 1032, ["label"])]),
						_: 1
					}, 8, ["data", "loading"])),
					E.value.totalPages > 1 ? (c(), y(X, {
						key: 3,
						pagination: E.value,
						onPageChange: j
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Bn = { class: "space-y-6" }, Vn = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Hn = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Un = { class: "space-y-4" }, Wn = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Gn = { class: "grid gap-4 md:grid-cols-2" }, Kn = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, qn = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Jn = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Yn = { class: "space-y-5" }, Xn = { class: "flex flex-wrap gap-4" }, Zn = { class: "flex flex-wrap gap-4" }, Qn = { class: "flex flex-wrap gap-4" }, $n = { class: "flex flex-wrap gap-4" }, er = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, tr = { class: "rounded-lg border border-line-light p-4" }, nr = { class: "flex items-center justify-between gap-4" }, rr = { class: "space-y-4" }, ir = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ar = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, or = { class: "rounded-lg border border-line-light p-4 space-y-4" }, sr = { class: "flex items-center justify-between gap-4" }, cr = { class: "flex flex-wrap gap-4" }, lr = { class: "flex flex-wrap gap-4" }, ur = { class: "rounded-lg border border-line-light p-4 space-y-4" }, dr = { class: "flex items-center justify-between gap-4" }, fr = { class: "flex flex-wrap gap-4" }, pr = { class: "flex flex-wrap gap-4" }, mr = { class: "space-y-4" }, hr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, gr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, _r = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, vr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, yr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, br = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, xr = { class: "flex justify-end" }, Sr = /* @__PURE__ */ s({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), p = n(!1), m = r({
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
				"quarterly"
			],
			default_frequency: "monthly",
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
			overdue_penalty_scope: "per_installment",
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
		}), h = [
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
		], C = t(() => h.filter((e) => m.allowed_frequencies.includes(e.id)));
		function w(e, t) {
			let n = e.indexOf(t);
			if (n >= 0) {
				e.length > 1 && e.splice(n, 1);
				return;
			}
			e.push(t);
		}
		function T(e) {
			w(m.allowed_frequencies, e), m.allowed_frequencies.includes(m.default_frequency) || (m.default_frequency = m.allowed_frequencies[0]);
		}
		function E(e) {
			w(m.allowed_schedule_modes, e), m.allowed_schedule_modes.includes(m.default_schedule_mode) || (m.default_schedule_mode = m.allowed_schedule_modes[0]);
		}
		async function D() {
			i.value = !0, s.value = null;
			try {
				let e = await K.getSettings();
				Object.assign(m, e), M(e);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function O() {
			o.value = !0, p.value = !1, s.value = null;
			try {
				let e = await K.updateSettings({ ...m });
				Object.assign(m, e), M(e), p.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(D), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), D = _("BaseSelectInput"), k = _("BaseInputGroup"), A = _("BaseInput"), j = _("BaseInputGrid"), M = _("BaseCheckbox"), N = _("BaseTextarea"), P = _("BaseButton");
			return c(), l("div", Bn, [
				t[78] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				p.value ? (c(), l("div", Vn, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", Hn, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(O, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[56] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", Un, [u("div", Wn, [t[57] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: m.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => m.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", Gn, [u("div", Kn, [t[58] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: m.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => m.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", qn, [t[59] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: m.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => m.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[60] ||= [u("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
						default: v(() => [d(j, null, {
							default: v(() => [
								d(k, { label: "Invoice relationship" }, {
									default: v(() => [d(D, {
										modelValue: m.default_invoice_relationship,
										"onUpdate:modelValue": t[3] ||= (e) => m.default_invoice_relationship = e,
										options: m.allowed_invoice_relationship_modes.map((e) => ({
											id: e,
											label: e === "child" ? "Child invoice of parent" : "Independent invoice"
										})),
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(k, { label: "Schedule mode" }, {
									default: v(() => [d(D, {
										modelValue: m.default_schedule_mode,
										"onUpdate:modelValue": t[4] ||= (e) => m.default_schedule_mode = e,
										options: m.allowed_schedule_modes.map((e) => ({
											id: e,
											label: e === "automatic" ? "Automatic" : "Manual"
										})),
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(k, { label: "Default frequency" }, {
									default: v(() => [d(D, {
										modelValue: m.default_frequency,
										"onUpdate:modelValue": t[5] ||= (e) => m.default_frequency = e,
										options: C.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(k, { label: "Default installment count" }, {
									default: v(() => [d(A, {
										modelValue: m.default_installment_count,
										"onUpdate:modelValue": t[6] ||= (e) => m.default_installment_count = e,
										type: "number",
										min: "1",
										max: m.maximum_installment_count
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								}),
								d(k, { label: "First due date" }, {
									default: v(() => [d(D, {
										modelValue: m.default_first_due_date_rule,
										"onUpdate:modelValue": t[7] ||= (e) => m.default_first_due_date_rule = e,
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
								m.default_first_due_date_rule.includes("days_after") ? (c(), y(k, {
									key: 0,
									label: "Number of days"
								}, {
									default: v(() => [d(A, {
										modelValue: m.default_first_due_date_days,
										"onUpdate:modelValue": t[8] ||= (e) => m.default_first_due_date_days = e,
										type: "number",
										min: "0"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0),
								d(k, { label: "Generated invoice status" }, {
									default: v(() => [d(D, {
										modelValue: m.default_generated_invoice_status,
										"onUpdate:modelValue": t[9] ||= (e) => m.default_generated_invoice_status = e,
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
						}), u("div", Jn, [t[61] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), u("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), d(r, {
							modelValue: m.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[10] ||= (e) => m.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[62] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", Yn, [
							d(k, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Xn, [d(M, {
									"model-value": m.allowed_schedule_modes.includes("automatic"),
									label: "Automatic",
									"onUpdate:modelValue": t[11] ||= (e) => E("automatic")
								}, null, 8, ["model-value"]), d(M, {
									"model-value": m.allowed_schedule_modes.includes("manual"),
									label: "Manual",
									"onUpdate:modelValue": t[12] ||= (e) => E("manual")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(k, { label: "Allowed invoice relationships" }, {
								default: v(() => [u("div", Zn, [d(M, {
									"model-value": m.allowed_invoice_relationship_modes.includes("child"),
									label: "Child invoice of parent",
									"onUpdate:modelValue": t[13] ||= (e) => w(m.allowed_invoice_relationship_modes, "child")
								}, null, 8, ["model-value"]), d(M, {
									"model-value": m.allowed_invoice_relationship_modes.includes("independent"),
									label: "Independent invoice",
									"onUpdate:modelValue": t[14] ||= (e) => w(m.allowed_invoice_relationship_modes, "independent")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(k, { label: "Allowed frequencies" }, {
								default: v(() => [u("div", Qn, [(c(), l(x, null, b(h, (e) => d(M, {
									key: e.id,
									"model-value": m.allowed_frequencies.includes(e.id),
									label: e.label,
									"onUpdate:modelValue": (t) => T(e.id)
								}, null, 8, [
									"model-value",
									"label",
									"onUpdate:modelValue"
								])), 64))])]),
								_: 1
							}),
							d(j, null, {
								default: v(() => [
									d(k, { label: "Maximum installments" }, {
										default: v(() => [d(A, {
											modelValue: m.maximum_installment_count,
											"onUpdate:modelValue": t[15] ||= (e) => m.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(k, { label: "Overdue grace period (days)" }, {
										default: v(() => [d(A, {
											modelValue: m.overdue_grace_period_days,
											"onUpdate:modelValue": t[16] ||= (e) => m.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(k, { label: "Minimum initial payment type" }, {
										default: v(() => [d(D, {
											modelValue: m.minimum_down_payment_type,
											"onUpdate:modelValue": t[17] ||= (e) => m.minimum_down_payment_type = e,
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
									d(k, { label: "Minimum initial payment" }, {
										default: v(() => [d(A, {
											modelValue: m.minimum_down_payment_value,
											"onUpdate:modelValue": t[18] ||= (e) => m.minimum_down_payment_value = e,
											type: "number",
											min: "0",
											max: m.minimum_down_payment_type === "percentage" ? 100 : void 0,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})
								]),
								_: 1
							}),
							d(k, { label: "Allowed interest types" }, {
								default: v(() => [u("div", $n, [
									d(M, {
										"model-value": m.allowed_interest_types.includes("none"),
										label: "None",
										"onUpdate:modelValue": t[19] ||= (e) => w(m.allowed_interest_types, "none")
									}, null, 8, ["model-value"]),
									d(M, {
										"model-value": m.allowed_interest_types.includes("percentage"),
										label: "Percentage",
										"onUpdate:modelValue": t[20] ||= (e) => w(m.allowed_interest_types, "percentage")
									}, null, 8, ["model-value"]),
									d(M, {
										"model-value": m.allowed_interest_types.includes("fixed"),
										label: "Fixed amount",
										"onUpdate:modelValue": t[21] ||= (e) => w(m.allowed_interest_types, "fixed")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							}),
							d(j, null, {
								default: v(() => [d(k, { label: "Default interest type" }, {
									default: v(() => [d(D, {
										modelValue: m.default_interest_type,
										"onUpdate:modelValue": t[22] ||= (e) => m.default_interest_type = e,
										options: m.allowed_interest_types.map((e) => ({
											id: e,
											label: e === "fixed" ? "Fixed amount" : e.charAt(0).toUpperCase() + e.slice(1)
										})),
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}), d(k, { label: "Maximum interest percentage" }, {
									default: v(() => [d(A, {
										modelValue: m.maximum_interest_percentage,
										"onUpdate:modelValue": t[23] ||= (e) => m.maximum_interest_percentage = e,
										type: "number",
										min: "0",
										max: "100",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})]),
								_: 1
							}),
							u("div", er, [t[63] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require initial payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: m.require_down_payment,
								"onUpdate:modelValue": t[24] ||= (e) => m.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							u("div", tr, [u("div", nr, [t[64] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), u("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), d(r, {
								modelValue: m.enable_overdue_penalties,
								"onUpdate:modelValue": t[25] ||= (e) => m.enable_overdue_penalties = e
							}, null, 8, ["modelValue"])]), m.enable_overdue_penalties ? (c(), y(j, {
								key: 0,
								class: "mt-4"
							}, {
								default: v(() => [
									d(k, { label: "Penalty type" }, {
										default: v(() => [d(D, {
											modelValue: m.overdue_penalty_type,
											"onUpdate:modelValue": t[26] ||= (e) => m.overdue_penalty_type = e,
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
									m.overdue_penalty_type === "percentage" ? (c(), y(k, {
										key: 0,
										label: "Penalty percentage"
									}, {
										default: v(() => [d(A, {
											modelValue: m.overdue_penalty_percentage,
											"onUpdate:modelValue": t[27] ||= (e) => m.overdue_penalty_percentage = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : (c(), y(k, {
										key: 1,
										label: "Penalty amount"
									}, {
										default: v(() => [d(A, {
											modelValue: m.overdue_penalty_amount,
											"onUpdate:modelValue": t[28] ||= (e) => m.overdue_penalty_amount = e,
											type: "number",
											min: "0",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})),
									d(k, { label: "Apply penalty to" }, {
										default: v(() => [d(D, {
											modelValue: m.overdue_penalty_scope,
											"onUpdate:modelValue": t[29] ||= (e) => m.overdue_penalty_scope = e,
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
									})
								]),
								_: 1
							})) : g("", !0)])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[65] ||= [u("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
						default: v(() => [u("div", rr, [
							d(k, { label: "Payment Plan reference format" }, {
								default: v(() => [d(A, {
									modelValue: m.payment_plan_reference_format,
									"onUpdate:modelValue": t[30] ||= (e) => m.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(k, { label: "Installment invoice reference format" }, {
								default: v(() => [d(A, {
									modelValue: m.installment_invoice_reference_format,
									"onUpdate:modelValue": t[31] ||= (e) => m.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(k, { label: "Generated invoice item name" }, {
								default: v(() => [d(N, {
									modelValue: m.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[32] ||= (e) => m.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(j, null, {
								default: v(() => [
									d(k, { label: "Template source" }, {
										default: v(() => [d(D, {
											modelValue: m.generated_invoice_template_source,
											"onUpdate:modelValue": t[33] ||= (e) => m.generated_invoice_template_source = e,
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
									d(k, { label: "Attachment" }, {
										default: v(() => [d(D, {
											modelValue: m.generated_invoice_attachment,
											"onUpdate:modelValue": t[34] ||= (e) => m.generated_invoice_attachment = e,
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
									d(k, { label: "Generate before due date (days)" }, {
										default: v(() => [d(A, {
											modelValue: m.generate_invoices_before_due_days,
											"onUpdate:modelValue": t[35] ||= (e) => m.generate_invoices_before_due_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									})
								]),
								_: 1
							}),
							u("div", ir, [t[66] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), d(r, {
								modelValue: m.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[36] ||= (e) => m.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", ar, [t[67] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Email generated invoices"), u("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), d(r, {
								modelValue: m.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[37] ||= (e) => m.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d(k, { label: "Generated invoice notes" }, {
								default: v(() => [d(N, {
									modelValue: m.generated_invoice_notes_template,
									"onUpdate:modelValue": t[38] ||= (e) => m.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", or, [u("div", sr, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
								modelValue: m.notify_before_installment_due,
								"onUpdate:modelValue": t[39] ||= (e) => m.notify_before_installment_due = e
							}, null, 8, ["modelValue"])]), m.notify_before_installment_due ? (c(), y(j, { key: 0 }, {
								default: v(() => [
									d(k, { label: "Days before due date" }, {
										default: v(() => [d(A, {
											modelValue: m.notify_before_installment_due_days,
											"onUpdate:modelValue": t[40] ||= (e) => m.notify_before_installment_due_days = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(k, { label: "Recipients" }, {
										default: v(() => [u("div", cr, [d(M, {
											"model-value": m.notify_before_installment_due_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[41] ||= (e) => w(m.notify_before_installment_due_recipients, "customer")
										}, null, 8, ["model-value"]), d(M, {
											"model-value": m.notify_before_installment_due_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[42] ||= (e) => w(m.notify_before_installment_due_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}),
									d(k, { label: "Channels" }, {
										default: v(() => [u("div", lr, [d(M, {
											"model-value": m.notify_before_installment_due_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[43] ||= (e) => w(m.notify_before_installment_due_channels, "email")
										}, null, 8, ["model-value"]), d(M, {
											"model-value": m.notify_before_installment_due_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[44] ||= (e) => w(m.notify_before_installment_due_channels, "in_app")
										}, null, 8, ["model-value"])])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0)]),
							u("div", ur, [u("div", dr, [t[69] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), d(r, {
								modelValue: m.notify_when_installment_invoice_generated,
								"onUpdate:modelValue": t[45] ||= (e) => m.notify_when_installment_invoice_generated = e
							}, null, 8, ["modelValue"])]), m.notify_when_installment_invoice_generated ? (c(), y(j, { key: 0 }, {
								default: v(() => [d(k, { label: "Recipients" }, {
									default: v(() => [u("div", fr, [d(M, {
										"model-value": m.notify_when_installment_invoice_generated_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[46] ||= (e) => w(m.notify_when_installment_invoice_generated_recipients, "customer")
									}, null, 8, ["model-value"]), d(M, {
										"model-value": m.notify_when_installment_invoice_generated_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[47] ||= (e) => w(m.notify_when_installment_invoice_generated_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}), d(k, { label: "Channels" }, {
									default: v(() => [u("div", pr, [d(M, {
										"model-value": m.notify_when_installment_invoice_generated_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[48] ||= (e) => w(m.notify_when_installment_invoice_generated_channels, "email")
									}, null, 8, ["model-value"]), d(M, {
										"model-value": m.notify_when_installment_invoice_generated_channels.includes("in_app"),
										label: "In-app",
										"onUpdate:modelValue": t[49] ||= (e) => w(m.notify_when_installment_invoice_generated_channels, "in_app")
									}, null, 8, ["model-value"])])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0)])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[70] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
						default: v(() => [u("div", mr, [
							u("div", hr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: m.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[50] ||= (e) => m.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", gr, [t[72] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), d(r, {
								modelValue: m.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[51] ||= (e) => m.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", _r, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), u("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), d(r, {
								modelValue: m.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[52] ||= (e) => m.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", vr, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), u("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), d(r, {
								modelValue: m.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[53] ||= (e) => m.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])]),
							u("div", yr, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), d(r, {
								modelValue: m.allow_editing_active_plans,
								"onUpdate:modelValue": t[54] ||= (e) => m.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", br, [t[76] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), d(r, {
								modelValue: m.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[55] ||= (e) => m.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", xr, [d(P, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[77] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function Cr(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(Sr),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(zn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(tt),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(cn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(Nn),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var wr = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Tr = { class: "flex flex-wrap items-start justify-between gap-3" }, Er = { class: "text-base font-semibold text-heading" }, Dr = { class: "mt-1 text-sm text-subtle" }, Or = {
	key: 1,
	class: "text-right text-sm"
}, kr = { class: "font-semibold text-heading" }, Ar = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, jr = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Mr = { class: "font-semibold text-heading" }, Nr = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Pr = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Fr = { class: "flex flex-wrap items-center justify-between gap-3" }, Ir = { class: "flex flex-wrap items-center gap-5" }, Lr = { class: "mt-4" }, Rr = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, zr = {
	key: 1,
	class: "space-y-3"
}, Br = { class: "grid gap-3 md:grid-cols-3" }, Vr = { class: "overflow-x-auto rounded-lg border border-line-default" }, Hr = { class: "min-w-full divide-y divide-line-light text-sm" }, Ur = { class: "divide-y divide-line-light" }, Wr = { class: "w-12 px-3 py-2 text-body" }, Gr = { class: "min-w-44 px-3 py-2" }, Kr = { class: "min-w-44 px-3 py-2" }, qr = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Jr = { class: "ms-2 font-semibold text-heading" }, Yr = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Xr = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Zr = { class: "grid gap-2 text-sm sm:grid-cols-3" }, Qr = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, $r = { class: "font-semibold text-heading" }, ei = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ti = { class: "font-semibold text-heading" }, ni = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ri = { class: "text-subtle" }, ii = { class: "font-semibold text-heading" }, ai = /* @__PURE__ */ s({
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
			}
		], f = t(() => {
			let e = N()?.allowed_frequencies;
			return e?.length ? s.filter((t) => e.includes(t.id)) : s;
		}), h = t(() => N()?.maximum_interest_percentage ?? 100), S = t(() => N()?.maximum_installment_count ?? 36), C = t(() => {
			let e = N();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(k.value * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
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
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), k = t(() => Math.max(0, Math.round(n.context.total()))), F = t(() => Math.min(k.value, W(r.downPaymentAmount))), I = t(() => C.value / 100), L = t(() => Math.max(0, k.value - F.value)), R = t(() => r.interestType === "percentage" ? Math.round(L.value * G(r.interestRate) / 100) : r.interestType === "fixed" ? W(r.interestAmount) : 0), z = t(() => L.value + R.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + W(t.amount), 0)), H = t(() => z.value - V.value), U = t(() => n.context.currency());
		function W(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function G(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function q(e) {
			return te(e, U.value);
		}
		function J() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function Y(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function X(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), Y(t));
		}
		function Z() {
			let e = J(), t = Math.floor(z.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? z.value - n : t;
				r.amount = String(Math.max(0, a) / 100), n += a;
			});
		}
		function Q(e = !1, t = !0) {
			let n = J();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: X(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = X(t);
			}), t && Z();
		}
		function ee(e) {
			let t = W(r.manualInstallments[e]?.amount ?? 0), n = V.value - t;
			return Math.max(0, z.value - n) / 100;
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && Q(!1, N()?.auto_distribute_manual_installments === !0);
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && Q(!0, !1);
		}), i(z, () => {
			r.scheduleType === "manual" && Q(!1, N()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await K.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || C.value > 0) && (r.downPaymentAmount = String(I.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), C = _("BaseRadio");
			return O.value && (e.showToggle || w(r).enabled) ? (c(), l("section", wr, [u("div", Tr, [u("div", null, [u("h2", Er, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", Dr, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", Or, [n[15] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", kr, p(q(k.value)), 1)]))]), w(r).enabled ? (c(), l("div", Ar, [
				e.showToggle ? (c(), l("div", jr, [n[16] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", Mr, p(q(k.value)), 1)])) : g("", !0),
				u("div", Nr, [
					d(o, { label: "Down payment" }, {
						default: v(() => [d(a, {
							modelValue: w(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => w(r).downPaymentAmount = e,
							type: "number",
							min: I.value,
							max: k.value / 100,
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"min",
							"max"
						])]),
						_: 1
					}),
					d(o, { label: "Interest" }, {
						default: v(() => [d(s, {
							modelValue: w(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => w(r).interestType = e,
							options: E.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}),
					w(r).interestType === "percentage" ? (c(), y(o, {
						key: 0,
						label: "Interest rate (%)"
					}, {
						default: v(() => [d(a, {
							modelValue: w(r).interestRate,
							"onUpdate:modelValue": n[3] ||= (e) => w(r).interestRate = e,
							type: "number",
							min: "0",
							max: h.value,
							step: "0.01",
							"inline-addon": "%"
						}, null, 8, ["modelValue", "max"])]),
						_: 1
					})) : g("", !0),
					w(r).interestType === "fixed" ? (c(), y(o, {
						key: 1,
						label: "Interest amount"
					}, {
						default: v(() => [d(a, {
							modelValue: w(r).interestAmount,
							"onUpdate:modelValue": n[4] ||= (e) => w(r).interestAmount = e,
							type: "number",
							min: "0",
							step: "0.01"
						}, null, 8, ["modelValue"])]),
						_: 1
					})) : g("", !0)
				]),
				u("div", Pr, [u("div", Fr, [n[17] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", Ir, [D.value.includes("automatic") ? (c(), y(C, {
					key: 0,
					id: "invoice-create-schedule-automatic",
					modelValue: w(r).scheduleType,
					"onUpdate:modelValue": n[5] ||= (e) => w(r).scheduleType = e,
					name: "invoice-create-schedule-type",
					value: "automatic",
					label: "Automatic"
				}, null, 8, ["modelValue"])) : g("", !0), D.value.includes("manual") ? (c(), y(C, {
					key: 1,
					id: "invoice-create-schedule-manual",
					modelValue: w(r).scheduleType,
					"onUpdate:modelValue": n[6] ||= (e) => w(r).scheduleType = e,
					name: "invoice-create-schedule-type",
					value: "manual",
					label: "Manual"
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", Lr, [w(r).scheduleType === "automatic" ? (c(), l("div", Rr, [
					d(o, { label: "Installments" }, {
						default: v(() => [d(a, {
							modelValue: w(r).installmentCount,
							"onUpdate:modelValue": n[7] ||= (e) => w(r).installmentCount = e,
							type: "number",
							min: "1",
							max: S.value,
							step: "1"
						}, null, 8, ["modelValue", "max"])]),
						_: 1
					}),
					d(o, { label: "Frequency" }, {
						default: v(() => [d(s, {
							modelValue: w(r).frequency,
							"onUpdate:modelValue": n[8] ||= (e) => w(r).frequency = e,
							options: f.value,
							"value-prop": "id",
							"label-key": "label"
						}, null, 8, ["modelValue", "options"])]),
						_: 1
					}),
					d(o, { label: "First due date" }, {
						default: v(() => [d(a, {
							modelValue: w(r).firstDueDate,
							"onUpdate:modelValue": [n[9] ||= (e) => w(r).firstDueDate = e, n[10] ||= (e) => w(r).firstDueDateTouched = !0],
							type: "date"
						}, null, 8, ["modelValue"])]),
						_: 1
					})
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", zr, [
					u("div", Br, [
						d(o, { label: "Installments" }, {
							default: v(() => [d(a, {
								modelValue: w(r).installmentCount,
								"onUpdate:modelValue": n[11] ||= (e) => w(r).installmentCount = e,
								type: "number",
								min: "1",
								max: S.value,
								step: "1"
							}, null, 8, ["modelValue", "max"])]),
							_: 1
						}),
						d(o, { label: "Frequency" }, {
							default: v(() => [d(s, {
								modelValue: w(r).frequency,
								"onUpdate:modelValue": n[12] ||= (e) => w(r).frequency = e,
								options: f.value,
								"value-prop": "id",
								"label-key": "label"
							}, null, 8, ["modelValue", "options"])]),
							_: 1
						}),
						d(o, { label: "First due date" }, {
							default: v(() => [d(a, {
								modelValue: w(r).firstDueDate,
								"onUpdate:modelValue": [n[13] ||= (e) => w(r).firstDueDate = e, n[14] ||= (e) => w(r).firstDueDateTouched = !0],
								type: "date"
							}, null, 8, ["modelValue"])]),
							_: 1
						})
					]),
					u("div", Vr, [u("table", Hr, [n[18] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", Ur, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", Wr, p(t + 1), 1),
						u("td", Gr, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", Kr, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: "0.01",
							max: ee(t),
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"max"
						])])
					]))), 128))])])]),
					u("div", qr, [u("div", null, [n[19] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Jr, p(q(V.value)), 1)]), u("div", null, [n[20] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(q(Math.abs(H.value))), 3)])]),
					H.value > 0 ? (c(), l("p", Yr, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (c(), l("p", Xr, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", Zr, [
					u("div", Qr, [n[21] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", $r, p(q(L.value)), 1)]),
					u("div", ei, [n[22] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", ti, p(q(R.value)), 1)]),
					u("div", ni, [u("div", ri, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", ii, p(q(w(r).scheduleType === "automatic" ? B.value : V.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), oi = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, si = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", oi, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), ci = /* @__PURE__ */ s({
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
}), li = { class: "flex flex-wrap items-center justify-between gap-3" }, ui = { class: "divide-y divide-line-light" }, di = { class: "mt-1 text-xs text-muted" }, fi = { class: "flex items-center gap-2" }, pi = /* @__PURE__ */ s({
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
		function S() {
			return a.value?.currency ?? a.value?.customer?.currency ?? null;
		}
		return i(() => a.value?.id, (e) => {
			e ? h(e) : (o.value = [], s.value = !1);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseButton"), r = _("router-link"), i = _("BaseFormatMoney"), s = _("BaseCard");
			return w(N)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (m.value || o.value.length) ? (c(), y(s, { key: 0 }, {
				header: v(() => [u("div", li, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", ui, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [d(r, {
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [f(p(e.reference), 1)]),
					_: 2
				}, 1032, ["to"]), u("div", di, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1)]), u("div", fi, [d(i, {
					amount: e.financed_total,
					currency: S(),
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
}), mi = /* @__PURE__ */ s({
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
function hi(e) {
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
		component: mi
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: ci
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: si
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: ai,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await K.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), gi(A.downPaymentAmount)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(_i(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? gi(A.interestAmount) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: gi(e.amount)
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", vi(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: pi,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function gi(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function _i(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function vi(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), K.setClient(n.client), Cr(n), hi(n), K.getSettings().then(M).catch(() => void 0);
});
//#endregion
