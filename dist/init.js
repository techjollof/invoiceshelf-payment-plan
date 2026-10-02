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
	firstDueDate: B(),
	firstDueDateTouched: !1,
	invoiceGenerationMode: "child",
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
		invoiceGenerationMode: k.value?.default_invoice_relationship ?? "child",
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
	return (r === "days_after_confirmation" || r === "days_after_invoice_date") && a.setDate(a.getDate() + i), V(a);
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
function ee() {
	return O;
}
async function z() {
	return O = (await I().get("/api/v1/bootstrap")).data.current_company_currency ?? null, O;
}
function B() {
	let e = /* @__PURE__ */ new Date();
	return e.setMonth(e.getMonth() + 1, 1), V(e);
}
function V(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/services/api.ts
var H = "/api/v1/payment-plans", U = /* @__PURE__ */ new Map(), W = null, G = {
	client: null,
	setClient(e) {
		this.client = e, U.clear(), W = null;
	},
	async list(e = {}) {
		let t = this.client ?? I(), n = new URLSearchParams();
		return Object.entries(e).forEach(([e, t]) => {
			t != null && n.append(e, String(t));
		}), (await t.get(`${H}?${n.toString()}`)).data;
	},
	async get(e) {
		return (await (this.client ?? I()).get(`${H}/${e}`)).data.data;
	},
	async byInvoice(e) {
		let t = U.get(e);
		if (t) return t;
		let n = (this.client ?? I()).get(`${H}/by-invoice/${e}`).then((e) => e.data).catch((t) => {
			throw U.delete(e), t;
		});
		return U.set(e, n), n;
	},
	async searchEligibleInvoices(e = "", t = 20) {
		return (await (this.client ?? I()).get(`${H}/eligible-invoices`, { params: {
			search: e,
			limit: t
		} })).data;
	},
	async getEligibleInvoice(e) {
		return (await (this.client ?? I()).get(`${H}/eligible-invoices/${e}`)).data.data;
	},
	async create(e) {
		let t = await (this.client ?? I()).post(H, e);
		return U.delete(e.original_invoice_id), t.data.data;
	},
	async update(e, t) {
		return (await (this.client ?? I()).put(`${H}/${e}`, t)).data.data;
	},
	async confirm(e) {
		return (await (this.client ?? I()).post(`${H}/${e}/confirm`)).data.data;
	},
	async cancel(e) {
		return (await (this.client ?? I()).post(`${H}/${e}/cancel`)).data;
	},
	async delete(e) {
		return (await (this.client ?? I()).delete(`${H}/${e}`)).data;
	},
	async getProgress(e) {
		return (await (this.client ?? I()).get(`${H}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? I()).get(`${H}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async deleteInstallment(e, t) {
		return (await (this.client ?? I()).delete(`${H}/${e}/installments/${t}`)).data.data;
	},
	async mergeInstallments(e, t, n) {
		return (await (this.client ?? I()).post(`${H}/${e}/installments/merge`, {
			installment_ids: t,
			due_date: n || void 0
		})).data.data;
	},
	async splitInstallment(e, t, n) {
		return (await (this.client ?? I()).post(`${H}/${e}/installments/${t}/split`, { installments: n })).data.data;
	},
	async rescheduleInstallments(e, t) {
		return (await (this.client ?? I()).put(`${H}/${e}/installments/reschedule`, { installments: t })).data.data;
	},
	async recalculateSchedule(e) {
		return (await (this.client ?? I()).post(`${H}/${e}/installments/recalculate`)).data.data;
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? I()).post(`${H}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? I()).post(`${H}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return W || (W = (this.client ?? I()).get(`${H}/settings`).then((e) => e.data.data).catch((e) => {
			throw W = null, e;
		}), W);
	},
	async updateSettings(e) {
		let t = await (this.client ?? I()).put(`${H}/settings`, e);
		return W = Promise.resolve(t.data.data), t.data.data;
	}
}, K = n([]), q = n(null), J = n(null), Y = n(!1), X = n(null), Z = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function te() {
	let e = t(() => K.value);
	async function n(e = {}) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.list(e);
			K.value = t.data, t.meta && (Z.value = t.meta);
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
	async function g(e, t, n) {
		Y.value = !0, X.value = null;
		try {
			p(await G.splitInstallment(e, t, n));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			Y.value = !1;
		}
	}
	async function _(e, t) {
		Y.value = !0, X.value = null;
		try {
			p(await G.rescheduleInstallments(e, t));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			Y.value = !1;
		}
	}
	async function v(e) {
		Y.value = !0, X.value = null;
		try {
			p(await G.recalculateSchedule(e));
		} catch (e) {
			throw X.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			Y.value = !1;
		}
	}
	function y() {
		q.value = null, J.value = null;
	}
	function b() {
		X.value = null;
	}
	return r({
		plans: K,
		currentPlan: q,
		progress: J,
		loading: Y,
		error: X,
		pagination: Z,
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
function ne(e, t) {
	let n = t?.precision ?? 2, r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = (e / 100).toFixed(n).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var Q = { class: "flex flex-wrap items-center justify-between gap-4" }, $ = { class: "text-lg font-medium text-heading" }, re = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, ie = { class: "space-y-6" }, ae = {
	key: 0,
	class: "space-y-4"
}, oe = {
	key: 1,
	class: "space-y-4"
}, se = { class: "flex items-center justify-between rounded-lg bg-surface-secondary p-4" }, ce = {
	key: 2,
	class: "space-y-4"
}, le = { class: "space-y-4" }, ue = { class: "flex flex-wrap items-end gap-3" }, de = { class: "flex flex-wrap items-end gap-3" }, fe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4" }, pe = { class: "flex justify-between text-sm" }, me = { class: "flex justify-between text-sm" }, he = {
	key: 3,
	class: "space-y-4"
}, ge = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, _e = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, ve = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, ye = { class: "overflow-x-auto rounded-lg border border-line-default" }, be = { class: "min-w-full divide-y divide-line-default" }, xe = { class: "divide-y divide-line-light" }, Se = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Ce = { class: "px-4 py-3" }, we = { class: "px-4 py-3" }, Te = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Ee = { class: "flex justify-between" }, De = { class: "flex justify-between" }, Oe = { class: "flex justify-between" }, ke = {
	key: 0,
	class: "text-alert-error-text"
}, Ae = {
	key: 1,
	class: "text-alert-warning-text"
}, je = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, Me = {
	key: 5,
	class: "space-y-4"
}, Ne = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Pe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Fe = { class: "font-medium text-heading" }, Ie = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Le = { class: "font-medium text-heading" }, Re = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ze = { class: "font-medium text-heading" }, Be = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ve = { class: "font-medium text-heading" }, He = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ue = { class: "font-medium text-heading" }, We = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ge = { class: "font-semibold text-primary-500" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ye = { class: "font-medium capitalize text-heading" }, Xe = { class: "flex flex-wrap items-center justify-between gap-3" }, Ze = { key: 1 }, Qe = { class: "flex gap-3" }, $e = 5, et = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = te(), S = t(() => {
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
			first_due_date: ht(),
			invoice_generation_mode: "child"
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
		}), F = t(() => A.value?.allowed_schedule_modes ?? ["automatic", "manual"]), I = t(() => A.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), ee = t(() => A.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), z = t(() => A.value?.maximum_interest_percentage ?? 100), B = t(() => A.value?.maximum_installment_count ?? 36), V = t(() => {
			let e = A.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(E.original_amount * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
		}), H = t(() => E.original_amount / 100), U = t(() => ft(E.installment_count)), W = t(() => ut(E.down_payment_amount)), K = t(() => E.original_amount - W.value), q = t(() => E.interest_type === "percentage" ? Math.round(K.value * dt(E.interest_rate) / 100) : E.interest_type === "fixed" ? ut(E.interest_amount) : 0), J = t(() => K.value + q.value), Y = t(() => k.value.reduce((e, t) => e + ut(t.amount), 0)), X = t(() => J.value - Y.value);
		function Z(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${pt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function et(e) {
			let t = (await G.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: Z(e)
			}));
			return D.value && !t.some((e) => e.id === D.value?.id) && t.unshift({
				...D.value,
				label: Z(D.value)
			}), t;
		}
		async function tt(e) {
			if (!e) {
				E.original_invoice_id = null, D.value = null, O.value = null;
				return;
			}
			E.original_invoice_id = e.id, D.value = e, O.value = {
				...e,
				label: Z(e)
			}, E.original_amount = e.total, E.reference = "", E.down_payment_amount = String(V.value / 100), E.first_due_date = P(A.value, e.invoice_date, e.due_date), E.schedule_type === "manual" && vt(A.value?.auto_distribute_manual_installments === !0);
		}
		function nt() {
			return E.original_invoice_id !== null;
		}
		function rt() {
			let e = ut(E.down_payment_amount);
			return e >= V.value && e <= E.original_amount;
		}
		function it() {
			if (E.interest_type === "percentage") {
				let e = dt(E.interest_rate);
				return e >= 0 && e <= z.value;
			}
			return E.interest_type === "fixed" ? ut(E.interest_amount) >= 0 : !0;
		}
		function at() {
			return J.value <= 0 ? !0 : E.schedule_type === "automatic" ? U.value > 0 && U.value <= B.value && !!E.first_due_date : U.value > 0 && U.value <= B.value && k.value.length === U.value && k.value.every((e) => e.due_date && ut(e.amount) > 0) && Y.value === J.value;
		}
		function ot() {
			return nt() && rt() && it() && at();
		}
		function st() {
			T.value < $e && T.value++;
		}
		function ct() {
			T.value > 1 && T.value--;
		}
		async function lt() {
			if (!ot()) {
				w.value = "Please complete all required fields";
				return;
			}
			C.value = !0, w.value = null;
			try {
				let e = E.schedule_type === "manual" && k.value[0]?.due_date || E.first_due_date, t = {
					original_invoice_id: E.original_invoice_id,
					down_payment_amount: ut(E.down_payment_amount),
					interest_type: E.interest_type,
					interest_rate: E.interest_type === "percentage" ? Math.round(dt(E.interest_rate) * 100) : 0,
					interest_amount: E.interest_type === "fixed" ? ut(E.interest_amount) : 0,
					schedule_type: E.schedule_type,
					installment_count: U.value,
					frequency: E.frequency,
					first_due_date: e,
					installments: E.schedule_type === "manual" ? k.value.map((e) => ({
						due_date: e.due_date,
						amount: ut(e.amount)
					})) : void 0,
					invoice_generation_mode: E.invoice_generation_mode
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				C.value = !1;
			}
		}
		function ut(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function dt(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function ft(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function pt(e, t) {
			return ne(e, t ?? D.value?.currency ?? D.value?.customer?.currency);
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
			let e = U.value;
			if (e === 0) return;
			let t = Math.floor(J.value / e), n = 0;
			k.value.forEach((r, i) => {
				let a = i === e - 1 ? J.value - n : t;
				r.amount = String(a / 100), n += a;
			});
		}
		function vt(e = !1) {
			let t = U.value;
			for (; k.value.length < t;) k.value.push({
				due_date: gt(k.value.length),
				amount: "0"
			});
			k.value.splice(t), e && _t();
		}
		async function yt(e, t) {
			await tt(t);
		}
		function bt(e) {
			let t = ut(k.value[e]?.amount || 0), n = Y.value - t;
			return Math.max(0, J.value - n) / 100;
		}
		return a(async () => {
			let e = G.getSettings(), t = S.value === null ? null : G.getEligibleInvoice(S.value);
			try {
				A.value = await e, M(A.value), E.schedule_type = A.value.default_schedule_mode, E.frequency = A.value.default_frequency, E.interest_type = A.value.default_interest_type, E.invoice_generation_mode = A.value.default_invoice_relationship, E.installment_count = Math.min(A.value.default_installment_count, A.value.maximum_installment_count), E.first_due_date = P(A.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await tt(await t);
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
						header: v(() => [u("div", Q, [u("h2", $, " Step " + p(T.value) + " of " + p($e), 1), u("div", re, [(c(), l(x, null, b($e, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= T.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < $e ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < T.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", Xe, [T.value > 1 ? (c(), y(L, {
							key: 0,
							variant: "white",
							disabled: C.value,
							onClick: ct
						}, {
							default: v(() => [...t[44] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", Ze)), u("div", Qe, [T.value < $e ? (c(), y(L, {
							key: 0,
							variant: "primary",
							disabled: T.value === 1 && !nt() || T.value === 2 && !rt() || T.value === 3 && !it() || T.value === 4 && !at() || C.value,
							onClick: st
						}, {
							default: v(() => [...t[45] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(L, {
							key: 1,
							variant: "primary",
							loading: C.value,
							disabled: !ot(),
							onClick: lt
						}, {
							default: v(() => [...t[46] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", ie, [
							T.value === 1 ? (c(), l("section", ae, [t[19] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), d(s, {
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
									options: et,
									placeholder: "Select an invoice",
									onSelect: yt,
									onDeselect: t[1] ||= (e) => tt(null),
									onClear: t[2] ||= (e) => tt(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							T.value === 2 ? (c(), l("section", oe, [
								t[21] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure down payment"), u("p", { class: "mt-1 text-sm text-muted" }, "Enter the initial amount paid against the original invoice.")], -1),
								d(A, null, {
									default: v(() => [d(s, { label: "Original amount" }, {
										default: v(() => [d(h, {
											"model-value": pt(E.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}), d(s, {
										label: "Down payment",
										required: ""
									}, {
										default: v(() => [d(h, {
											modelValue: E.down_payment_amount,
											"onUpdate:modelValue": t[3] ||= (e) => E.down_payment_amount = e,
											type: "number",
											min: "0",
											max: H.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})]),
									_: 1
								}),
								u("div", se, [t[20] ||= u("span", { class: "text-sm text-body" }, "Financed balance", -1), d(j, {
									amount: K.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])
							])) : g("", !0),
							T.value === 3 ? (c(), l("section", ce, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Choose how interest applies to the financed balance.")], -1),
								u("div", le, [
									ee.value.includes("none") ? (c(), y(M, {
										key: 0,
										id: "interest-none",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "none",
										label: "None"
									}, null, 8, ["modelValue"])) : g("", !0),
									u("div", ue, [ee.value.includes("percentage") ? (c(), y(M, {
										key: 0,
										id: "interest-percentage",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0), E.interest_type === "percentage" ? (c(), y(s, {
										key: 1,
										label: "Rate (%)"
									}, {
										default: v(() => [d(h, {
											modelValue: E.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => E.interest_rate = e,
											type: "number",
											min: "0",
											max: z.value,
											step: "0.01",
											"inline-addon": "%"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0)]),
									u("div", de, [ee.value.includes("fixed") ? (c(), y(M, {
										key: 0,
										id: "interest-fixed",
										modelValue: E.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => E.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0), E.interest_type === "fixed" ? (c(), y(s, {
										key: 1,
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
									})) : g("", !0)])
								]),
								u("div", fe, [u("div", pe, [t[22] ||= u("span", { class: "text-body" }, "Interest amount", -1), d(j, {
									amount: q.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", me, [t[23] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
									amount: J.value,
									class: "font-semibold text-primary-500"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							T.value === 4 ? (c(), l("section", he, [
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
								E.schedule_type === "automatic" ? (c(), l("div", ge, [d(A, null, {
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
												max: B.value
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
								}), u("div", _e, [
									t[25] ||= f(" Approximate installment: ", -1),
									d(j, {
										amount: U.value > 0 ? Math.round(J.value / U.value) : 0,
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
								E.schedule_type === "manual" ? (c(), l("div", ve, [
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
													max: B.value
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
									u("div", ye, [u("table", be, [t[27] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", xe, [(c(!0), l(x, null, b(k.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Se, p(t + 1), 1),
										u("td", Ce, [d(h, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", we, [d(h, {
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
									u("div", Te, [
										u("div", Ee, [t[28] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: Y.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", De, [t[29] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: J.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Oe, [t[30] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, X.value),
											class: m(["font-semibold", X.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										Y.value > J.value ? (c(), l("p", ke, " Manual schedule total cannot exceed the financed total. ")) : Y.value < J.value ? (c(), l("p", Ae, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							T.value === 4 ? (c(), l("section", je, [
								t[32] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								I.value.includes("child") ? (c(), y(M, {
									key: 0,
									id: "invoice-generation-child",
									modelValue: E.invoice_generation_mode,
									"onUpdate:modelValue": t[17] ||= (e) => E.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"])) : g("", !0),
								t[33] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Recommended. Links each generated invoice to the selected parent through the Payment Plan.", -1),
								I.value.includes("independent") ? (c(), y(M, {
									key: 1,
									id: "invoice-generation-independent",
									modelValue: E.invoice_generation_mode,
									"onUpdate:modelValue": t[18] ||= (e) => E.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"])) : g("", !0),
								t[34] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Creates a standalone invoice without a parent invoice link.", -1)
							])) : g("", !0),
							T.value === 5 ? (c(), l("section", Me, [t[43] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Ne, [
								u("div", Pe, [t[35] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Fe, p(D.value?.invoice_number), 1)]),
								u("div", Ie, [t[36] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Le, p(D.value?.customer?.name || "Customer"), 1)]),
								u("div", Re, [t[37] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", ze, [d(j, { amount: E.original_amount }, null, 8, ["amount"])])]),
								u("div", Be, [t[38] ||= u("dt", { class: "text-muted" }, "Down payment", -1), u("dd", Ve, [d(j, { amount: W.value }, null, 8, ["amount"])])]),
								u("div", He, [t[39] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", Ue, [d(j, { amount: q.value }, null, 8, ["amount"])])]),
								u("div", We, [t[40] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ge, [d(j, { amount: J.value }, null, 8, ["amount"])])]),
								u("div", Ke, [t[41] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", qe, p(U.value), 1)]),
								u("div", Je, [t[42] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", Ye, p(E.schedule_type) + " (" + p(E.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), tt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, nt = { class: "space-y-5 lg:col-span-2" }, rt = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, it = { class: "space-y-5" }, at = { class: "mb-1 flex justify-between text-sm" }, ot = { class: "font-medium text-heading" }, st = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, ct = { class: "mt-1 text-xs text-muted" }, lt = { class: "mb-1 flex justify-between text-sm" }, ut = { class: "font-medium text-heading" }, dt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, ft = { class: "mt-1 text-xs text-muted" }, pt = { class: "flex flex-wrap items-center justify-between gap-3" }, mt = [
	"aria-label",
	"checked",
	"onChange"
], ht = {
	key: 1,
	class: "text-muted"
}, gt = {
	key: 0,
	class: "font-medium text-body"
}, _t = {
	key: 1,
	class: "text-muted"
}, vt = {
	key: 1,
	class: "flex justify-end gap-2"
}, yt = {
	key: 3,
	class: "text-sm text-muted"
}, bt = { class: "space-y-5" }, xt = { class: "divide-y divide-line-light" }, St = { class: "flex justify-between gap-4 py-3 text-sm" }, Ct = { class: "flex justify-between gap-4 py-3 text-sm" }, wt = { class: "capitalize text-body" }, Tt = { class: "flex justify-between gap-4 py-3 text-sm" }, Et = { class: "text-body" }, Dt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ot = { class: "capitalize text-body" }, kt = { class: "flex justify-between gap-4 py-3 text-sm" }, At = { class: "text-right text-body" }, jt = { class: "flex justify-between gap-4 py-3 text-sm" }, Mt = { class: "text-muted" }, Nt = { class: "text-right" }, Pt = {
	key: 0,
	class: "block text-xs text-muted"
}, Ft = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, It = { class: "text-body" }, Lt = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Rt = { class: "text-body" }, zt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Bt = { class: "text-body" }, Vt = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ht = { class: "text-body" }, Ut = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Wt = { class: "text-body" }, Gt = { class: "space-y-3" }, Kt = { class: "font-medium text-heading" }, qt = { class: "text-xs text-muted" }, Jt = {
	key: 0,
	class: "text-sm text-muted"
}, Yt = { class: "space-y-4 p-4 md:p-6" }, Xt = { class: "text-sm text-muted" }, Zt = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Qt = { class: "space-y-4 p-4 md:p-6" }, $t = { class: "flex items-center text-sm font-medium text-heading" }, en = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, tn = { class: "space-y-4 p-4 md:p-6" }, nn = {
	key: 1,
	class: "text-sm text-muted"
}, rn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, an = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, on = {
	key: 1,
	class: "flex justify-center py-12"
}, sn = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = te(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => r.progress), C = t(() => r.loading), T = t(() => o.value?.installments || []), E = t(() => o.value?.actions), D = n([]), O = n(!1), k = n(!1), A = n(!1), j = n(""), M = n([]), N = n(null), P = n([]), F = n(null), I = t(() => s.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), ee = t(() => s.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), z = t(() => T.value.filter((e) => D.value.includes(e.id) && !e.is_generated)), B = t(() => P.value.reduce((e, t) => e + Z(t.amount), 0)), V = t(() => N.value !== null && P.value.length >= 2 && P.value.every((e) => e.dueDate && Z(e.amount) > 0) && B.value === N.value.amount), H = [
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
		function U(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function W(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function G(e) {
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
		function K(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function q(e, t) {
			D.value = t ? [...D.value, e] : D.value.filter((t) => t !== e);
		}
		function J(e) {
			return E.value?.merge_installments === !0 && !e.is_generated;
		}
		function Y(e) {
			return e.target.checked;
		}
		function X(e) {
			return e.slice(0, 10);
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function ne(e) {
			return (e / 100).toFixed(2);
		}
		function Q() {
			O.value = !1, k.value = !1, A.value = !1, j.value = "", M.value = [], N.value = null, P.value = [], F.value = null;
		}
		async function $() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), D.value = [], Q();
		}
		async function re() {
			await r.confirmPlan(i.value), await $();
		}
		async function ie() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await $());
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
			z.value.length < 2 || (j.value = z.value.map((e) => X(e.due_date)).sort().pop() ?? "", F.value = null, O.value = !0);
		}
		async function ue() {
			if (!(z.value.length < 2)) try {
				await r.mergeInstallments(i.value, z.value.map((e) => e.id), j.value || void 0), await r.fetchProgress(i.value), D.value = [], Q();
			} catch {
				F.value = r.error || "Failed to merge installments";
			}
		}
		function de() {
			z.value.length < 1 || (M.value = z.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: X(e.due_date)
			})), F.value = null, k.value = !0);
		}
		async function fe() {
			if (!(!M.value.length || M.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, M.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), D.value = [], Q();
			} catch {
				F.value = r.error || "Failed to reschedule installments";
			}
		}
		function pe(e) {
			let t = Math.floor(e.amount / 2);
			N.value = e, P.value = [{
				dueDate: X(e.due_date),
				amount: ne(t)
			}, {
				dueDate: X(e.due_date),
				amount: ne(e.amount - t)
			}], F.value = null, A.value = !0;
		}
		function me() {
			N.value && P.value.push({
				dueDate: X(N.value.due_date),
				amount: "0.00"
			});
		}
		function he(e) {
			P.value.length <= 2 || P.value.splice(e, 1);
		}
		async function ge() {
			if (!(!N.value || !V.value)) try {
				await r.splitInstallment(i.value, N.value.id, P.value.map((e) => ({
					due_date: e.dueDate,
					amount: Z(e.amount)
				}))), await r.fetchProgress(i.value), Q();
			} catch {
				F.value = r.error || "Failed to split installment";
			}
		}
		async function _e() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			$();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), s = _("router-link"), L = _("BasePageHeader"), R = _("BaseErrorAlert"), X = _("BaseFormatMoney"), Z = _("BaseCard"), te = _("BaseTable"), ne = _("BaseInput"), $ = _("BaseInputGroup"), ve = _("BaseModal"), ye = _("BaseIcon"), be = _("BaseSpinner"), xe = _("BasePage");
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
									disabled: z.value.length < 2 || C.value,
									onClick: le
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: z.value.length < 1 || C.value,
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
						u("div", tt, [u("div", nt, [
							d(Z, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", rt, [
									u("div", null, [t[10] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(X, {
										amount: o.value.original_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[11] ||= u("p", { class: "text-sm text-muted" }, "Down payment", -1), d(X, {
										amount: o.value.down_payment_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[12] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(X, {
										amount: o.value.interest_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[13] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(X, {
										amount: o.value.financed_total,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount"])])
								])]),
								_: 1
							}),
							d(Z, null, {
								header: v(() => [...t[14] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [u("div", it, [u("div", null, [
									u("div", at, [t[15] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", ot, p(I.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", st, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, I.value.percentage)}%` })
									}, null, 4)]),
									u("p", ct, [
										d(X, { amount: I.value.paid }, null, 8, ["amount"]),
										t[16] ||= f(" / ", -1),
										d(X, { amount: I.value.total }, null, 8, ["amount"]),
										t[17] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", lt, [t[18] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", ut, p(ee.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", dt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, ee.value.percentage)}%` })
									}, null, 4)]),
									u("p", ft, p(ee.value.paid) + " / " + p(ee.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(Z, { "container-class": "p-0" }, {
								header: v(() => [u("div", pt, [t[20] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), E.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: C.value,
									onClick: se
								}, {
									default: v(() => [...t[19] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(te, {
									data: T.value,
									columns: H,
									loading: C.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [J(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: D.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => q(e.data.id, Y(t))
									}, null, 40, mt)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(U(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(X, { amount: e.data.amount }, null, 8, ["amount"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", G(e.data.financial_status)]) }, p(W(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(X, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(X, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(s, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", ht, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", gt, p(e.data.invoice_reference), 1)) : (c(), l("span", _t, "-"))]),
									"cell-actions": v(({ row: e }) => [E.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: C.value,
										onClick: (t) => oe(e.data)
									}, {
										default: v(() => [...t[21] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : E.value?.delete_installment && !e.data.is_generated ? (c(), l("div", vt, [d(a, {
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
									}, 8, ["disabled", "onClick"])])) : E.value?.record_payment && e.data.is_generated && e.data.outstanding_amount > 0 ? (c(), y(s, {
										key: 2,
										to: `/admin/payments/${e.data.invoice_id}/create`,
										class: "text-sm font-medium text-primary-600 hover:text-primary-700"
									}, {
										default: v(() => [...t[24] ||= [f(" Record payment ", -1)]]),
										_: 1
									}, 8, ["to"])) : e.data.is_generated ? (c(), l("span", yt, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							})
						]), u("div", bt, [d(Z, { class: "h-fit" }, {
							header: v(() => [...t[25] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", xt, [
								u("div", St, [t[26] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", G(o.value.state)]) }, p(W(o.value.state)), 3)])]),
								u("div", Ct, [t[27] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", wt, p(o.value.schedule_type), 1)]),
								u("div", Tt, [t[28] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Et, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", Dt, [t[29] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", Ot, p(o.value.frequency), 1)])) : g("", !0),
								u("div", kt, [t[30] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", At, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", jt, [u("dt", Mt, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Nt, [d(s, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", Pt, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", Ft, [t[31] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", It, p(U(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", Lt, [t[32] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", Rt, p(U(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", zt, [t[33] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Bt, p(U(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", Vt, [t[34] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", Ht, p(U(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", Ut, [t[35] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Wt, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(X, {
									key: 0,
									amount: o.value.interest_amount
								}, null, 8, ["amount"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(Z, { class: "h-fit" }, {
							header: v(() => [...t[36] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", Gt, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", Kt, p(K(e.action)), 1), u("div", qt, p(U(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", Jt, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(ve, {
						show: O.value,
						closable: "",
						onClose: Q
					}, {
						header: v(() => [...t[37] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", Zt, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[38] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: C.value,
							disabled: z.value.length < 2
						}, {
							default: v(() => [...t[39] ||= [f("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-merge-form",
							onSubmit: S(ue, ["prevent"])
						}, [u("div", Yt, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", Xt, " Combine " + p(z.value.length) + " selected draft installments into one. ", 1),
							d($, { label: "Merged due date" }, {
								default: v(() => [d(ne, {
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
						onClose: Q
					}, {
						header: v(() => [...t[40] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", en, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[41] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: C.value,
							disabled: !M.value.length || M.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[42] ||= [f(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: S(fe, ["prevent"])
						}, [u("div", Qt, [F.value ? (c(), y(R, {
							key: 0,
							errors: [F.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(M.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", $t, " Installment " + p(e.installmentNumber), 1), d($, { label: "Due date" }, {
							default: v(() => [d(ne, {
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
						onClose: Q
					}, {
						header: v(() => [...t[43] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", an, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: C.value,
							disabled: !V.value
						}, {
							default: v(() => [...t[50] ||= [f("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-split-form",
							onSubmit: S(ge, ["prevent"])
						}, [u("div", tn, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							N.value ? (c(), l("p", nn, [
								t[44] ||= f(" Replacement amounts must equal ", -1),
								d(X, { amount: N.value.amount }, null, 8, ["amount"]),
								t[45] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(P.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d($, { label: "Due date" }, {
									default: v(() => [d(ne, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d($, { label: "Amount" }, {
									default: v(() => [d(ne, {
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
									default: v(() => [t[46] ||= f(" Remove ", -1)]),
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
								default: v(() => [t[47] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", rn, [t[48] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(X, {
								amount: B.value,
								class: m(["font-semibold", N.value && B.value !== N.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, ["amount", "class"])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && C.value ? (c(), l("div", on, [d(be, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), cn = { class: "text-base font-semibold text-heading" }, ln = { class: "font-normal text-muted" }, un = { class: "space-y-6" }, dn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, fn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, pn = { class: "flex flex-wrap items-end gap-3" }, mn = { class: "flex flex-wrap items-end gap-3" }, hn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, gn = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, _n = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, vn = { class: "overflow-x-auto rounded-lg border border-line-default" }, yn = { class: "min-w-full divide-y divide-line-default" }, bn = { class: "divide-y divide-line-light" }, xn = { class: "px-4 py-3 text-sm text-body" }, Sn = { class: "px-4 py-3" }, Cn = { class: "px-4 py-3" }, wn = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Tn = { class: "flex justify-between" }, En = { class: "flex justify-between" }, Dn = { class: "flex justify-between" }, On = {
	key: 0,
	class: "text-alert-error-text"
}, kn = {
	key: 1,
	class: "text-alert-warning-text"
}, An = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, jn = { class: "flex justify-end gap-3" }, Mn = {
	key: 2,
	class: "flex justify-center py-12"
}, Nn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = te(), S = t(() => Number(o.value.params.id)), C = n(null), w = n(!1), T = n(null), E = n(null), D = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: ie(),
			invoice_generation_mode: "child"
		}), O = n([]), k = t(() => D.original_amount / 100), A = t(() => $(D.installment_count)), j = t(() => Z(D.down_payment_amount)), N = t(() => D.original_amount - j.value), P = t(() => D.interest_type === "percentage" ? Math.round(N.value * Q(D.interest_rate) / 100) : D.interest_type === "fixed" ? Z(D.interest_amount) : 0), F = t(() => N.value + P.value), I = t(() => O.value.reduce((e, t) => e + Z(t.amount), 0)), B = t(() => F.value - I.value), V = [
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
		}), U = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), W = t(() => E.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), K = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), q = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, D.interest_type === "percentage" ? Q(D.interest_rate) : 0)), J = t(() => Math.max(E.value?.maximum_installment_count ?? 36, $(D.installment_count)));
		async function Y() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (D.reference = e.reference, D.original_amount = e.original_amount, D.down_payment_amount = String(e.down_payment_amount / 100), D.interest_type = e.interest_type, D.interest_rate = String(e.interest_rate / 100), D.interest_amount = String(e.interest_amount / 100), D.schedule_type = e.schedule_type, D.installment_count = e.installment_count, D.frequency = e.frequency || "monthly", D.first_due_date = e.first_due_date || ie(), D.invoice_generation_mode = e.invoice_generation_mode || "child", O.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: String(e.amount / 100)
				})));
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				w.value = !1;
			}
		}
		function X(e) {
			return ne(e, ee());
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function Q(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function $(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function re(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ie() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), re(e);
		}
		function ae(e) {
			let t = /* @__PURE__ */ new Date(`${D.first_due_date}T00:00:00`);
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), re(t);
		}
		function oe(e) {
			let t = Z(O.value[e]?.amount || 0), n = I.value - t;
			return Math.max(0, F.value - n) / 100;
		}
		async function se() {
			if (C.value) {
				w.value = !0, T.value = null;
				try {
					let e = D.schedule_type === "manual" && O.value[0]?.due_date || D.first_due_date;
					await h.updatePlan(S.value, {
						reference: D.reference,
						down_payment_amount: Z(D.down_payment_amount),
						interest_type: D.interest_type,
						interest_rate: D.interest_type === "percentage" ? Math.round(Q(D.interest_rate) * 100) : 0,
						interest_amount: D.interest_type === "fixed" ? Z(D.interest_amount) : 0,
						schedule_type: D.schedule_type,
						installment_count: A.value,
						frequency: D.frequency,
						first_due_date: e,
						installments: D.schedule_type === "manual" ? O.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount)
						})) : void 0,
						invoice_generation_mode: D.invoice_generation_mode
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
				E.value = await G.getSettings(), M(E.value);
			} catch {}
			await Promise.all([z(), Y()]);
		}), i(() => [D.schedule_type, D.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = $(t);
			for (; O.value.length < n;) O.value.push({
				due_date: ae(O.value.length),
				amount: "0"
			});
			O.value.splice(n);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), E = _("BaseRadio"), A = _("BaseSelectInput"), j = _("BaseFormatMoney"), M = _("BaseButton"), N = _("router-link"), P = _("BaseCard"), L = _("BaseSpinner"), R = _("BasePage");
			return c(), y(R, { class: "mx-auto max-w-7xl" }, {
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
						header: v(() => [u("h2", cn, [f(p(C.value.reference) + " ", 1), u("span", ln, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", jn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[24] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: se
						}, {
							default: v(() => [...t[25] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", un, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", dn, " This plan cannot be modified because its state or financial history is locked. ")),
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
										"model-value": X(D.original_amount),
										disabled: ""
									}, null, 8, ["model-value"])]),
									_: 1
								}), d(s, {
									label: "Down payment",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: D.down_payment_amount,
										"onUpdate:modelValue": t[1] ||= (e) => D.down_payment_amount = e,
										type: "number",
										min: "0",
										max: k.value,
										step: "0.01"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0),
							C.value.actions.edit ? (c(), l("section", fn, [
								t[17] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								K.value.includes("none") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-none",
									modelValue: D.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => D.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", pn, [K.value.includes("percentage") ? (c(), y(E, {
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
										max: q.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", mn, [K.value.includes("fixed") ? (c(), y(E, {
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
							C.value.actions.edit ? (c(), l("section", hn, [
								t[22] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								U.value.includes("automatic") ? (c(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "automatic" ? (c(), l("div", gn, [d(h, null, {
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
												max: J.value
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
								D.schedule_type === "manual" ? (c(), l("div", _n, [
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
													max: J.value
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
									u("div", vn, [u("table", yn, [t[18] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", bn, [(c(!0), l(x, null, b(O.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", xn, p(t + 1), 1),
										u("td", Sn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Cn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: oe(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", wn, [
										u("div", Tn, [t[19] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: I.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", En, [t[20] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Dn, [t[21] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, B.value),
											class: m(["font-semibold", B.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										I.value > F.value ? (c(), l("p", On, " Manual schedule total cannot exceed the financed total. ")) : I.value < F.value ? (c(), l("p", kn, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", An, [
								t[23] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								W.value.includes("child") ? (c(), y(E, {
									key: 0,
									id: "edit-invoice-generation-child",
									modelValue: D.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => D.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"])) : g("", !0),
								W.value.includes("independent") ? (c(), y(E, {
									key: 1,
									id: "edit-invoice-generation-independent",
									modelValue: D.invoice_generation_mode,
									"onUpdate:modelValue": t[16] ||= (e) => D.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : w.value ? (c(), l("div", Mn, [d(L, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Pn = { class: "min-w-32" }, Fn = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, In = { class: "mt-1 text-xs text-subtle" }, Ln = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Rn = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = te(), o = n(""), s = n("ALL"), l = n(!1), b = t(() => i.loading), x = [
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
		], S = t(() => {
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
		async function M(e) {
			await i.generateBatchInvoices(e.id), await A(i.pagination.current_page);
		}
		async function N(e) {
			window.confirm(`Cancel ${e.reference}?`) && (await i.cancelPlan(e.id), await A(i.pagination.current_page));
		}
		async function P(e) {
			window.confirm(`Delete ${e.reference}?`) && (await i.deletePlan(e.id), await A(i.pagination.current_page));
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
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), L = _("BaseButton"), R = _("BasePageHeader"), ee = _("BaseInput"), z = _("BaseInputGroup"), B = _("BaseSelectInput"), V = _("BaseFilterWrapper"), H = _("BaseErrorAlert"), U = _("BaseEmptyPlaceholder"), W = _("router-link"), G = _("BaseFormatMoney"), K = _("BaseDropdownItem"), q = _("BaseDropdown"), J = _("BaseTable"), Y = _("BaseTablePagination"), X = _("BasePage");
			return c(), y(X, null, {
				default: v(() => [
					d(R, { title: "Payment Plans" }, {
						actions: v(() => [d(L, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => l.value = !l.value
						}, {
							left: v((e) => [d(a, {
								name: l.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(l.value ? "Hide filters" : "Filter"), 1)]),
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
					d(V, {
						show: l.value,
						class: "mt-5",
						onClear: F
					}, {
						default: v(() => [d(z, { label: "Search" }, {
							default: v(() => [d(ee, {
								modelValue: o.value,
								"onUpdate:modelValue": t[1] ||= (e) => o.value = e,
								placeholder: "Search reference, customer, or invoice",
								onKeyup: t[2] ||= C((e) => A(), ["enter"])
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
					w(i).error ? (c(), y(H, {
						key: 0,
						class: "mt-5",
						errors: [w(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!b.value && !S.value.length ? (c(), y(U, {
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
					})) : (c(), y(J, {
						key: 2,
						data: S.value,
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
						"cell-progress": v(({ row: e }) => [u("div", Pn, [u("div", Fn, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", In, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)]) }, p(O(e.data.state)), 3)]),
						"cell-created_at": v(({ row: e }) => [f(p(D(e.data.created_at)), 1)]),
						"cell-actions": v(({ row: e }) => [d(q, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", Ln, [d(a, {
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
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [d(a, {
										name: "DocumentPlusIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[10] ||= f(" Generate Invoices ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(K, {
									key: 3,
									onClick: (t) => N(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[11] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (c(), y(K, {
									key: 4,
									onClick: (t) => P(e.data)
								}, {
									default: v(() => [d(a, {
										name: "TrashIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[12] ||= f(" Delete Plan ", -1)]),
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
}), zn = { class: "space-y-6" }, Bn = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Vn = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Hn = { class: "space-y-4" }, Un = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Wn = { class: "grid gap-4 md:grid-cols-2" }, Gn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Kn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, qn = { class: "mt-5 flex items-center justify-between rounded-lg border border-line-light p-4" }, Jn = { class: "space-y-5" }, Yn = { class: "flex flex-wrap gap-4" }, Xn = { class: "flex flex-wrap gap-4" }, Zn = { class: "flex flex-wrap gap-4" }, Qn = { class: "flex flex-wrap gap-4" }, $n = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, er = { class: "flex flex-wrap gap-4" }, tr = { class: "space-y-4" }, nr = { class: "space-y-4" }, rr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, ir = { class: "space-y-5" }, ar = { class: "rounded-lg border border-line-light p-4 space-y-4" }, or = { class: "flex items-center justify-between" }, sr = { class: "flex flex-wrap gap-4" }, cr = { class: "flex flex-wrap gap-4" }, lr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, ur = { class: "flex items-center justify-between" }, dr = { class: "flex flex-wrap gap-4" }, fr = { class: "flex flex-wrap gap-4" }, pr = { class: "space-y-4" }, mr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, hr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, gr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, _r = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, vr = { class: "space-y-4" }, yr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, br = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, xr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Sr = { class: "flex justify-end" }, Cr = /* @__PURE__ */ s({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), p = n(!1), m = r({
			enable_payment_plans: !0,
			default_invoice_relationship: "child",
			default_schedule_mode: "automatic",
			auto_distribute_manual_installments: !0,
			allowed_schedule_modes: ["automatic", "manual"],
			allowed_invoice_relationship_modes: ["child", "independent"],
			allowed_interest_types: [
				"none",
				"percentage",
				"fixed"
			],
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
			default_interest_type: "none",
			maximum_interest_percentage: 100,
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
		function w(e) {
			let t = m.allowed_frequencies.indexOf(e);
			if (t >= 0) {
				if (m.allowed_frequencies.length === 1) return;
				m.allowed_frequencies.splice(t, 1);
			} else m.allowed_frequencies.push(e);
			m.allowed_frequencies.includes(m.default_frequency) || (m.default_frequency = m.allowed_frequencies[0]);
		}
		function T(e) {
			let t = m.allowed_parent_invoice_statuses.indexOf(e);
			if (t >= 0) {
				if (m.allowed_parent_invoice_statuses.length === 1) return;
				m.allowed_parent_invoice_statuses.splice(t, 1);
			} else m.allowed_parent_invoice_statuses.push(e);
		}
		function E(e, t, n) {
			let r = e.indexOf(t);
			if (r >= 0) {
				if (e.length === 1) return;
				e.splice(r, 1);
			} else e.push(t);
			e.length === 0 && e.push(...n);
		}
		function D(e) {
			E(m.allowed_schedule_modes, e, ["automatic", "manual"]), m.allowed_schedule_modes.includes(m.default_schedule_mode) || (m.default_schedule_mode = m.allowed_schedule_modes[0]);
		}
		function O(e) {
			E(m.allowed_invoice_relationship_modes, e, ["child", "independent"]), m.allowed_invoice_relationship_modes.includes(m.default_invoice_relationship) || (m.default_invoice_relationship = m.allowed_invoice_relationship_modes[0]);
		}
		function k(e) {
			E(m.allowed_interest_types, e, [
				"none",
				"percentage",
				"fixed"
			]), m.allowed_interest_types.includes(m.default_interest_type) || (m.default_interest_type = m.allowed_interest_types[0]);
		}
		function A(e, t) {
			E(e, t, ["customer"]);
		}
		function j(e, t) {
			E(e, t, ["email"]);
		}
		async function N() {
			i.value = !0, s.value = null;
			try {
				let e = await G.getSettings();
				Object.assign(m, e), M(e);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function P() {
			o.value = !0, p.value = !1, s.value = null;
			try {
				let e = await G.updateSettings({ ...m });
				Object.assign(m, e), M(e), p.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(N), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), E = _("BaseSelectInput"), M = _("BaseInputGroup"), N = _("BaseInput"), F = _("BaseInputGrid"), I = _("BaseCheckbox"), L = _("BaseTextarea"), R = _("BaseButton");
			return c(), l("div", zn, [
				t[79] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure defaults, validation limits, references, and invoice automation for this company. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				p.value ? (c(), l("div", Bn, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", Vn, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(P, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[54] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", Hn, [u("div", Un, [t[55] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: m.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => m.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", Wn, [u("div", Gn, [t[56] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: m.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => m.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", Kn, [t[57] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: m.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => m.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[58] ||= [u("h3", { class: "font-semibold text-heading" }, "Defaults", -1)]]),
						default: v(() => [d(F, null, {
							default: v(() => [
								d(M, { label: "Invoice relationship" }, {
									default: v(() => [d(E, {
										modelValue: m.default_invoice_relationship,
										"onUpdate:modelValue": t[3] ||= (e) => m.default_invoice_relationship = e,
										options: [{
											id: "child",
											label: "Child invoice of parent"
										}, {
											id: "independent",
											label: "Independent invoice"
										}],
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d(M, { label: "Schedule mode" }, {
									default: v(() => [d(E, {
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
								d(M, { label: "Default frequency" }, {
									default: v(() => [d(E, {
										modelValue: m.default_frequency,
										"onUpdate:modelValue": t[5] ||= (e) => m.default_frequency = e,
										options: C.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(M, { label: "First due date" }, {
									default: v(() => [d(E, {
										modelValue: m.default_first_due_date_rule,
										"onUpdate:modelValue": t[6] ||= (e) => m.default_first_due_date_rule = e,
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
								m.default_first_due_date_rule.includes("days_after") ? (c(), y(M, {
									key: 0,
									label: "Number of days"
								}, {
									default: v(() => [d(N, {
										modelValue: m.default_first_due_date_days,
										"onUpdate:modelValue": t[7] ||= (e) => m.default_first_due_date_days = e,
										type: "number",
										min: "0"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0),
								d(M, { label: "Interest type" }, {
									default: v(() => [d(E, {
										modelValue: m.default_interest_type,
										"onUpdate:modelValue": t[8] ||= (e) => m.default_interest_type = e,
										options: m.allowed_interest_types.map((e) => ({
											id: e,
											label: e === "none" ? "None" : e === "percentage" ? "Percentage" : "Fixed amount"
										})),
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(M, { label: "Generated invoice status" }, {
									default: v(() => [d(E, {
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
								}),
								d(M, { label: "Default installment count" }, {
									default: v(() => [d(N, {
										modelValue: m.default_installment_count,
										"onUpdate:modelValue": t[10] ||= (e) => m.default_installment_count = e,
										type: "number",
										min: "1",
										max: m.maximum_installment_count
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})
							]),
							_: 1
						}), u("div", qn, [t[59] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), u("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), d(r, {
							modelValue: m.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[11] ||= (e) => m.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[60] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", Jn, [
							d(M, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Yn, [d(I, {
									"model-value": m.allowed_schedule_modes.includes("automatic"),
									label: "Automatic",
									"onUpdate:modelValue": t[12] ||= (e) => D("automatic")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.allowed_schedule_modes.includes("manual"),
									label: "Manual",
									"onUpdate:modelValue": t[13] ||= (e) => D("manual")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed invoice relationships" }, {
								default: v(() => [u("div", Xn, [d(I, {
									"model-value": m.allowed_invoice_relationship_modes.includes("child"),
									label: "Child invoice of parent",
									"onUpdate:modelValue": t[14] ||= (e) => O("child")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.allowed_invoice_relationship_modes.includes("independent"),
									label: "Independent invoice",
									"onUpdate:modelValue": t[15] ||= (e) => O("independent")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed interest types" }, {
								default: v(() => [u("div", Zn, [
									d(I, {
										"model-value": m.allowed_interest_types.includes("none"),
										label: "None",
										"onUpdate:modelValue": t[16] ||= (e) => k("none")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_interest_types.includes("percentage"),
										label: "Percentage",
										"onUpdate:modelValue": t[17] ||= (e) => k("percentage")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_interest_types.includes("fixed"),
										label: "Fixed amount",
										"onUpdate:modelValue": t[18] ||= (e) => k("fixed")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							}),
							d(M, { label: "Allowed frequencies" }, {
								default: v(() => [u("div", Qn, [(c(), l(x, null, b(h, (e) => d(I, {
									key: e.id,
									"model-value": m.allowed_frequencies.includes(e.id),
									label: e.label,
									"onUpdate:modelValue": (t) => w(e.id)
								}, null, 8, [
									"model-value",
									"label",
									"onUpdate:modelValue"
								])), 64))])]),
								_: 1
							}),
							d(F, null, {
								default: v(() => [
									d(M, { label: "Maximum interest (%)" }, {
										default: v(() => [d(N, {
											modelValue: m.maximum_interest_percentage,
											"onUpdate:modelValue": t[19] ||= (e) => m.maximum_interest_percentage = e,
											type: "number",
											min: "0",
											max: "100",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Maximum installments" }, {
										default: v(() => [d(N, {
											modelValue: m.maximum_installment_count,
											"onUpdate:modelValue": t[20] ||= (e) => m.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Overdue grace period (days)" }, {
										default: v(() => [d(N, {
											modelValue: m.overdue_grace_period_days,
											"onUpdate:modelValue": t[21] ||= (e) => m.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Minimum down payment type" }, {
										default: v(() => [d(E, {
											modelValue: m.minimum_down_payment_type,
											"onUpdate:modelValue": t[22] ||= (e) => m.minimum_down_payment_type = e,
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
									d(M, { label: "Minimum down payment" }, {
										default: v(() => [d(N, {
											modelValue: m.minimum_down_payment_value,
											"onUpdate:modelValue": t[23] ||= (e) => m.minimum_down_payment_value = e,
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
							u("div", $n, [t[61] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require down payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: m.require_down_payment,
								"onUpdate:modelValue": t[24] ||= (e) => m.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Allowed parent invoice statuses" }, {
								default: v(() => [u("div", er, [
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("SENT"),
										label: "Sent",
										"onUpdate:modelValue": t[25] ||= (e) => T("SENT")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("VIEWED"),
										label: "Viewed",
										"onUpdate:modelValue": t[26] ||= (e) => T("VIEWED")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("PARTIALLY_PAID"),
										label: "Partially paid",
										"onUpdate:modelValue": t[27] ||= (e) => T("PARTIALLY_PAID")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							})
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[62] ||= [u("h3", { class: "font-semibold text-heading" }, "References and invoice content", -1)]]),
						default: v(() => [u("div", tr, [
							d(M, { label: "Payment Plan reference format" }, {
								default: v(() => [d(N, {
									modelValue: m.payment_plan_reference_format,
									"onUpdate:modelValue": t[28] ||= (e) => m.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Installment invoice reference format" }, {
								default: v(() => [d(N, {
									modelValue: m.installment_invoice_reference_format,
									"onUpdate:modelValue": t[29] ||= (e) => m.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Generated invoice item name" }, {
								default: v(() => [d(L, {
									modelValue: m.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[30] ||= (e) => m.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							t[63] ||= u("p", { class: "text-xs text-muted" }, "Invoice numbers continue to use InvoiceShelf's standard sequence.", -1)
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[64] ||= [u("h3", { class: "font-semibold text-heading" }, "Generated invoice delivery", -1)]]),
						default: v(() => [u("div", nr, [
							d(F, null, {
								default: v(() => [d(M, { label: "Template source" }, {
									default: v(() => [d(E, {
										modelValue: m.generated_invoice_template_source,
										"onUpdate:modelValue": t[31] ||= (e) => m.generated_invoice_template_source = e,
										options: [{
											id: "parent",
											label: "Inherit parent invoice"
										}, {
											id: "company_default",
											label: "Company default"
										}],
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue"])]),
									_: 1
								}), d(M, { label: "Attachment" }, {
									default: v(() => [d(E, {
										modelValue: m.generated_invoice_attachment,
										"onUpdate:modelValue": t[32] ||= (e) => m.generated_invoice_attachment = e,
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
								})]),
								_: 1
							}),
							u("div", rr, [t[65] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically email generated invoices"), u("div", { class: "text-sm text-muted" }, "Sending remains separate from the invoice status.")], -1), d(r, {
								modelValue: m.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[33] ||= (e) => m.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Generated invoice notes template" }, {
								default: v(() => [d(L, {
									modelValue: m.generated_invoice_notes_template,
									"onUpdate:modelValue": t[34] ||= (e) => m.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[66] ||= [u("h3", { class: "font-semibold text-heading" }, "Notifications", -1)]]),
						default: v(() => [u("div", ir, [u("div", ar, [u("div", or, [t[67] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
							modelValue: m.notify_before_installment_due,
							"onUpdate:modelValue": t[35] ||= (e) => m.notify_before_installment_due = e
						}, null, 8, ["modelValue"])]), m.notify_before_installment_due ? (c(), y(F, { key: 0 }, {
							default: v(() => [
								d(M, { label: "Days before due date" }, {
									default: v(() => [d(N, {
										modelValue: m.notify_before_installment_due_days,
										"onUpdate:modelValue": t[36] ||= (e) => m.notify_before_installment_due_days = e,
										type: "number",
										min: "1"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d(M, { label: "Recipients" }, {
									default: v(() => [u("div", sr, [d(I, {
										"model-value": m.notify_before_installment_due_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[37] ||= (e) => A(m.notify_before_installment_due_recipients, "customer")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": m.notify_before_installment_due_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[38] ||= (e) => A(m.notify_before_installment_due_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								d(M, { label: "Channels" }, {
									default: v(() => [u("div", cr, [d(I, {
										"model-value": m.notify_before_installment_due_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[39] ||= (e) => j(m.notify_before_installment_due_channels, "email")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": m.notify_before_installment_due_channels.includes("in_app"),
										label: "In-app",
										"onUpdate:modelValue": t[40] ||= (e) => j(m.notify_before_installment_due_channels, "in_app")
									}, null, 8, ["model-value"])])]),
									_: 1
								})
							]),
							_: 1
						})) : g("", !0)]), u("div", lr, [u("div", ur, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients after invoice creation succeeds.")], -1), d(r, {
							modelValue: m.notify_when_installment_invoice_generated,
							"onUpdate:modelValue": t[41] ||= (e) => m.notify_when_installment_invoice_generated = e
						}, null, 8, ["modelValue"])]), m.notify_when_installment_invoice_generated ? (c(), y(F, { key: 0 }, {
							default: v(() => [d(M, { label: "Recipients" }, {
								default: v(() => [u("div", dr, [d(I, {
									"model-value": m.notify_when_installment_invoice_generated_recipients.includes("customer"),
									label: "Customer",
									"onUpdate:modelValue": t[42] ||= (e) => A(m.notify_when_installment_invoice_generated_recipients, "customer")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.notify_when_installment_invoice_generated_recipients.includes("company_users"),
									label: "Company users",
									"onUpdate:modelValue": t[43] ||= (e) => A(m.notify_when_installment_invoice_generated_recipients, "company_users")
								}, null, 8, ["model-value"])])]),
								_: 1
							}), d(M, { label: "Channels" }, {
								default: v(() => [u("div", fr, [d(I, {
									"model-value": m.notify_when_installment_invoice_generated_channels.includes("email"),
									label: "Email",
									"onUpdate:modelValue": t[44] ||= (e) => j(m.notify_when_installment_invoice_generated_channels, "email")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.notify_when_installment_invoice_generated_channels.includes("in_app"),
									label: "In-app",
									"onUpdate:modelValue": t[45] ||= (e) => j(m.notify_when_installment_invoice_generated_channels, "in_app")
								}, null, 8, ["model-value"])])]),
								_: 1
							})]),
							_: 1
						})) : g("", !0)])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[69] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal", -1)]]),
						default: v(() => [u("div", pr, [
							u("div", mr, [t[70] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: m.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[46] ||= (e) => m.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", hr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show scheduled installments that do not yet have invoices.")], -1), d(r, {
								modelValue: m.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[47] ||= (e) => m.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", gr, [t[72] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow invoice downloads"), u("div", { class: "text-sm text-muted" }, "Allow customers to download generated installment invoices.")], -1), d(r, {
								modelValue: m.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[48] ||= (e) => m.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", _r, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show financial breakdown"), u("div", { class: "text-sm text-muted" }, "Show interest and down-payment amounts in the portal.")], -1), d(r, {
								modelValue: m.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[49] ||= (e) => m.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[74] ||= [u("h3", { class: "font-semibold text-heading" }, "Automation and lifecycle", -1)]]),
						default: v(() => [u("div", vr, [
							u("div", yr, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "The scheduler creates eligible installment invoices.")], -1), d(r, {
								modelValue: m.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[50] ||= (e) => m.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Generate before due date (days)" }, {
								default: v(() => [d(N, {
									modelValue: m.generate_invoices_before_due_days,
									"onUpdate:modelValue": t[51] ||= (e) => m.generate_invoices_before_due_days = e,
									type: "number",
									min: "0"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", br, [t[76] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Financial activity still locks unsafe changes.")], -1), d(r, {
								modelValue: m.allow_editing_active_plans,
								"onUpdate:modelValue": t[52] ||= (e) => m.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", xr, [t[77] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with financial activity remain protected.")], -1), d(r, {
								modelValue: m.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[53] ||= (e) => m.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", Sr, [d(R, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[78] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function wr(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(Cr),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(Rn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(et),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(sn),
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
var Tr = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Er = { class: "flex flex-wrap items-start justify-between gap-3" }, Dr = { class: "text-base font-semibold text-heading" }, Or = { class: "mt-1 text-sm text-subtle" }, kr = {
	key: 1,
	class: "text-right text-sm"
}, Ar = { class: "font-semibold text-heading" }, jr = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, Mr = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Nr = { class: "font-semibold text-heading" }, Pr = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Fr = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Ir = { class: "flex flex-wrap items-center justify-between gap-3" }, Lr = { class: "flex flex-wrap items-center gap-5" }, Rr = { class: "mt-4" }, zr = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, Br = {
	key: 1,
	class: "space-y-3"
}, Vr = { class: "grid gap-3 md:grid-cols-3" }, Hr = { class: "overflow-x-auto rounded-lg border border-line-default" }, Ur = { class: "min-w-full divide-y divide-line-light text-sm" }, Wr = { class: "divide-y divide-line-light" }, Gr = { class: "w-12 px-3 py-2 text-body" }, Kr = { class: "min-w-44 px-3 py-2" }, qr = { class: "min-w-44 px-3 py-2" }, Jr = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Yr = { class: "ms-2 font-semibold text-heading" }, Xr = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Zr = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Qr = { class: "grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" }, $r = { class: "rounded-lg border border-line-light p-4" }, ei = { class: "mt-3 flex flex-wrap gap-x-5 gap-y-3" }, ti = { class: "grid gap-2 text-sm sm:grid-cols-3" }, ni = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ri = { class: "font-semibold text-heading" }, ii = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ai = { class: "font-semibold text-heading" }, oi = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, si = { class: "text-subtle" }, ci = { class: "font-semibold text-heading" }, li = /* @__PURE__ */ s({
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
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(F.value * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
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
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => N()?.allowed_invoice_relationship_modes ?? ["child", "independent"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), F = t(() => Math.max(0, Math.round(n.context.total()))), I = t(() => Math.min(F.value, W(r.downPaymentAmount))), L = t(() => C.value / 100), R = t(() => Math.max(0, F.value - I.value)), ee = t(() => r.interestType === "percentage" ? Math.round(R.value * K(r.interestRate) / 100) : r.interestType === "fixed" ? W(r.interestAmount) : 0), z = t(() => R.value + ee.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + W(t.amount), 0)), H = t(() => z.value - V.value), U = t(() => n.context.currency());
		function W(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function K(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function q(e) {
			return ne(e, U.value);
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
		function te(e = !1, t = !0) {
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
		function Q(e) {
			let t = W(r.manualInstallments[e]?.amount ?? 0), n = V.value - t;
			return Math.max(0, z.value - n) / 100;
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && te(!1, N()?.auto_distribute_manual_installments === !0);
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && te(!0, !1);
		}), i(z, () => {
			r.scheduleType === "manual" && te(!1, N()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await G.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || C.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), C = _("BaseRadio");
			return k.value && (e.showToggle || w(r).enabled) ? (c(), l("section", Tr, [u("div", Er, [u("div", null, [u("h2", Dr, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", Or, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", kr, [n[17] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", Ar, p(q(F.value)), 1)]))]), w(r).enabled ? (c(), l("div", jr, [
				e.showToggle ? (c(), l("div", Mr, [n[18] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", Nr, p(q(F.value)), 1)])) : g("", !0),
				u("div", Pr, [
					d(o, { label: "Down payment" }, {
						default: v(() => [d(a, {
							modelValue: w(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => w(r).downPaymentAmount = e,
							type: "number",
							min: L.value,
							max: F.value / 100,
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
				u("div", Fr, [u("div", Ir, [n[19] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", Lr, [D.value.includes("automatic") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", Rr, [w(r).scheduleType === "automatic" ? (c(), l("div", zr, [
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
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", Br, [
					u("div", Vr, [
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
					u("div", Hr, [u("table", Ur, [n[20] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", Wr, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", Gr, p(t + 1), 1),
						u("td", Kr, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", qr, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: "0.01",
							max: Q(t),
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"max"
						])])
					]))), 128))])])]),
					u("div", Jr, [u("div", null, [n[21] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Yr, p(q(V.value)), 1)]), u("div", null, [n[22] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(q(Math.abs(H.value))), 3)])]),
					H.value > 0 ? (c(), l("p", Xr, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (c(), l("p", Zr, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", Qr, [u("div", $r, [n[23] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Generated invoice relationship", -1), u("div", ei, [O.value.includes("child") ? (c(), y(C, {
					key: 0,
					id: "invoice-create-generation-child",
					modelValue: w(r).invoiceGenerationMode,
					"onUpdate:modelValue": n[15] ||= (e) => w(r).invoiceGenerationMode = e,
					name: "invoice-create-generation-mode",
					value: "child",
					label: "Child invoice of parent"
				}, null, 8, ["modelValue"])) : g("", !0), O.value.includes("independent") ? (c(), y(C, {
					key: 1,
					id: "invoice-create-generation-independent",
					modelValue: w(r).invoiceGenerationMode,
					"onUpdate:modelValue": n[16] ||= (e) => w(r).invoiceGenerationMode = e,
					name: "invoice-create-generation-mode",
					value: "independent",
					label: "Independent invoice"
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", ti, [
					u("div", ni, [n[24] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", ri, p(q(R.value)), 1)]),
					u("div", ii, [n[25] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", ai, p(q(ee.value)), 1)]),
					u("div", oi, [u("div", si, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", ci, p(q(w(r).scheduleType === "automatic" ? B.value : V.value)), 1)])
				])])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), ui = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, di = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", ui, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), fi = /* @__PURE__ */ s({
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
}), pi = { class: "flex flex-wrap items-center justify-between gap-3" }, mi = { class: "divide-y divide-line-light" }, hi = { class: "mt-1 text-xs text-muted" }, gi = { class: "mt-1 text-xs text-body" }, _i = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, vi = {
	key: 1,
	class: "font-medium text-body"
}, yi = {
	key: 1,
	class: "mt-1 text-xs text-muted"
}, bi = { class: "font-medium text-body" }, xi = { class: "flex items-center gap-2" }, Si = /* @__PURE__ */ s({
	__name: "InvoiceDetailPaymentPlans",
	props: {
		context: {},
		showCreateAction: { type: Boolean }
	},
	setup(e) {
		let r = e, a = t(() => r.context.invoice()), o = n([]), s = n(!1), m = t(() => {
			let e = a.value;
			if (!r.showCreateAction || !s.value || !e || !r.context.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_payment_plan_panel_on_invoice_detail !== !0) return !1;
			let t = o.value.some((t) => t.installments.some((t) => t.invoice_id === e.id)), n = o.value.some((t) => t.original_invoice.id === e.id);
			return e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null && !t && !n;
		});
		async function h(e) {
			try {
				o.value = (await G.byInvoice(e)).data, s.value = !0;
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
			return w(N)()?.show_payment_plan_panel_on_invoice_detail === !0 && a.value && (m.value || o.value.length) ? (c(), y(s, { key: 0 }, {
				header: v(() => [u("div", pi, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", mi, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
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
					u("div", hi, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1),
					u("div", gi, p(e.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1),
					e.invoice_generation_mode === "child" ? (c(), l("div", _i, [t[2] ||= f(" Parent invoice: ", -1), e.original_invoice.id === a.value.id ? (c(), l("span", vi, "This invoice")) : (c(), y(r, {
						key: 0,
						to: `/admin/invoices/${e.original_invoice.id}/view`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.original_invoice.invoice_number), 1)]),
						_: 2
					}, 1032, ["to"]))])) : g("", !0),
					S(e) ? (c(), l("div", yi, [t[3] ||= f(" Installment reference: ", -1), u("span", bi, p(S(e)?.invoice_reference || "-"), 1)])) : g("", !0)
				]), u("div", xi, [d(i, {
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
}), Ci = /* @__PURE__ */ s({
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
				i.value = (await G.byInvoice(e.id)).data;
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
function wi(e) {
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
		component: Ci
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: fi
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: di
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: li,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await G.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Ti(A.downPaymentAmount)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(Ei(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? Ti(A.interestAmount) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					invoice_generation_mode: A.invoiceGenerationMode,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Ti(e.amount)
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", Di(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: Si,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function Ti(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function Ei(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function Di(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), G.setClient(n.client), wr(n), wi(n), G.getSettings().then(M).catch(() => void 0);
});
//#endregion
