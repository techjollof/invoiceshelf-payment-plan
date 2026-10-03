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
function z() {
	return O;
}
async function ee() {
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
}, K = n([]), q = n(null), J = n(null), Y = n(!1), X = n(null), te = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ne() {
	let e = t(() => K.value);
	async function n(e = {}) {
		Y.value = !0, X.value = null;
		try {
			let t = await G.list(e);
			K.value = t.data, t.meta && (te.value = t.meta);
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
		pagination: te,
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
function re(e, t) {
	let n = t?.precision ?? 2, r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = (e / 100).toFixed(n).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var ie = { class: "flex flex-wrap items-center justify-between gap-4" }, ae = { class: "text-lg font-medium text-heading" }, Z = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, Q = { class: "space-y-6" }, oe = {
	key: 0,
	class: "space-y-4"
}, se = {
	key: 1,
	class: "space-y-4"
}, ce = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, le = { class: "flex items-center justify-between gap-3" }, ue = { class: "flex items-center justify-between gap-3" }, de = { class: "flex items-center justify-between gap-3" }, fe = {
	key: 2,
	class: "space-y-4"
}, pe = { class: "space-y-3" }, me = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, he = { class: "flex justify-between" }, ge = { class: "flex justify-between" }, _e = { class: "flex justify-between border-t border-line-default pt-2" }, ve = {
	key: 3,
	class: "space-y-4"
}, ye = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, be = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, xe = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Se = { class: "overflow-x-auto rounded-lg border border-line-default" }, Ce = { class: "min-w-full divide-y divide-line-default" }, we = { class: "divide-y divide-line-light" }, Te = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Ee = { class: "px-4 py-3" }, De = { class: "px-4 py-3" }, Oe = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, ke = { class: "flex justify-between" }, Ae = { class: "flex justify-between" }, je = { class: "flex justify-between" }, Me = {
	key: 0,
	class: "text-alert-error-text"
}, Ne = {
	key: 1,
	class: "text-alert-warning-text"
}, Pe = {
	key: 4,
	class: "space-y-4"
}, Fe = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Ie = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Le = { class: "font-medium text-heading" }, Re = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ze = { class: "font-medium text-heading" }, Be = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ve = { class: "font-medium text-heading" }, He = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ue = { class: "font-medium text-heading" }, We = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ge = { class: "font-medium text-heading" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ye = { class: "font-medium text-heading" }, Xe = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ze = { class: "font-semibold text-primary-500" }, Qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, $e = { class: "font-medium text-heading" }, et = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, tt = { class: "font-medium capitalize text-heading" }, nt = { class: "flex flex-wrap items-center justify-between gap-3" }, rt = { key: 1 }, it = { class: "flex gap-3" }, at = 5, ot = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = ne(), S = t(() => {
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
			first_due_date: bt()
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
		]), ee = t(() => A.value?.maximum_interest_percentage ?? 100), B = t(() => {
			let e = A.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(E.original_amount * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
		}), V = t(() => _t(E.installment_count)), H = t(() => $(E.down_payment_amount)), U = t(() => Math.max(0, E.original_amount - (D.value?.due_amount ?? 0))), W = t(() => U.value > 0), K = t(() => D.value?.currency ?? D.value?.customer?.currency ?? null), q = t(() => D.value?.due_amount ?? 0), J = t(() => E.interest_type === "percentage" ? Math.round(q.value * Number(E.interest_rate || 0) / 100) : E.interest_type === "fixed" ? $(E.interest_amount) : 0), Y = t(() => q.value + J.value), X = t(() => k.value.reduce((e, t) => e + $(t.amount), 0)), te = t(() => Y.value - X.value);
		function ot(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${vt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function st(e) {
			let t = (await G.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: ot(e)
			}));
			return D.value && !t.some((e) => e.id === D.value?.id) && t.unshift({
				...D.value,
				label: ot(D.value)
			}), t;
		}
		async function ct(e) {
			if (!e) {
				E.original_invoice_id = null, D.value = null, O.value = null;
				return;
			}
			E.original_invoice_id = e.id, D.value = e, O.value = {
				...e,
				label: ot(e)
			}, E.original_amount = e.total, E.reference = "";
			let t = e.already_paid_amount ?? Math.max(0, e.total - e.due_amount);
			E.down_payment_amount = String(t > 0 ? 0 : B.value / 100), E.first_due_date = P(A.value, e.invoice_date, e.due_date), E.schedule_type === "manual" && Ct(A.value?.auto_distribute_manual_installments === !0);
		}
		function lt() {
			return E.original_invoice_id !== null;
		}
		function ut() {
			let e = $(E.down_payment_amount);
			return U.value + e >= B.value && e >= 0 && e <= q.value;
		}
		function dt() {
			return z.value.includes(E.interest_type) ? E.interest_type === "percentage" ? Number(E.interest_rate) >= 0 && Number(E.interest_rate) <= ee.value : E.interest_type !== "fixed" || $(E.interest_amount) >= 0 : !1;
		}
		function ft() {
			return Y.value <= 0 ? !0 : E.schedule_type === "automatic" ? V.value > 0 && V.value <= I.value && !!E.first_due_date && (H.value === 0 || H.value === Y.value && V.value === 1 || H.value < Y.value && V.value > 1) : V.value > 0 && V.value <= I.value && k.value.length === V.value && k.value.every((e) => e.due_date && $(e.amount) > 0) && X.value === Y.value && (H.value === 0 || $(k.value[0]?.amount || 0) === H.value);
		}
		function pt() {
			return lt() && ut() && dt() && ft();
		}
		function mt() {
			T.value < at && T.value++;
		}
		function ht() {
			T.value > 1 && T.value--;
		}
		async function gt() {
			if (!pt()) {
				w.value = "Please complete all required fields";
				return;
			}
			C.value = !0, w.value = null;
			try {
				let e = E.schedule_type === "manual" && k.value[0]?.due_date || E.first_due_date, t = {
					original_invoice_id: E.original_invoice_id,
					down_payment_amount: $(E.down_payment_amount),
					interest_type: E.interest_type,
					interest_rate: E.interest_type === "percentage" ? Math.round(Number(E.interest_rate || 0) * 100) : 0,
					interest_amount: E.interest_type === "fixed" ? $(E.interest_amount) : 0,
					schedule_type: E.schedule_type,
					installment_count: V.value,
					frequency: E.frequency,
					first_due_date: e,
					installments: E.schedule_type === "manual" ? k.value.map((e) => ({
						due_date: e.due_date,
						amount: $(e.amount)
					})) : void 0
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				w.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				C.value = !1;
			}
		}
		function $(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function _t(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function vt(e, t) {
			return re(e, t ?? D.value?.currency ?? D.value?.customer?.currency);
		}
		function yt(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function bt() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), yt(e);
		}
		function xt(e) {
			let t = /* @__PURE__ */ new Date(`${E.first_due_date}T00:00:00`);
			return E.frequency === "weekly" && t.setDate(t.getDate() + e * 7), E.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), E.frequency === "monthly" && t.setMonth(t.getMonth() + e), E.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), yt(t);
		}
		function St() {
			let e = V.value;
			if (e === 0) return;
			let t = H.value, n = t > 0 ? e - 1 : e, r = Y.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			k.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? Y.value - a : i;
				n.amount = String(o / 100), r === 0 && t > 0 || (a += o);
			});
		}
		function Ct(e = !1) {
			let t = V.value;
			for (; k.value.length < t;) k.value.push({
				due_date: xt(k.value.length),
				amount: "0"
			});
			k.value.splice(t), e && St();
		}
		async function wt(e, t) {
			await ct(t);
		}
		function Tt(e) {
			let t = $(k.value[e]?.amount || 0), n = X.value - t;
			return Math.max(0, Y.value - n) / 100;
		}
		return a(async () => {
			let e = G.getSettings(), t = S.value === null ? null : G.getEligibleInvoice(S.value);
			try {
				A.value = await e, M(A.value), E.schedule_type = A.value.default_schedule_mode, E.frequency = A.value.default_frequency, E.interest_type = A.value.default_interest_type, E.installment_count = Math.min(A.value.default_installment_count, A.value.maximum_installment_count), E.first_due_date = P(A.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await ct(await t);
			} catch (e) {
				w.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => E.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || Ct(A.value?.auto_distribute_manual_installments === !0);
		}), i(() => E.installment_count, () => {
			E.schedule_type === "manual" && Ct(A.value?.auto_distribute_manual_installments === !0);
		}), i(Y, () => {
			E.schedule_type === "manual" && Ct(A.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), h = _("BaseInput"), A = _("BaseInputGrid"), j = _("BaseFormatMoney"), M = _("BaseRadio"), P = _("BaseSelectInput"), L = _("BaseButton"), R = _("BaseCard"), G = _("BasePage");
			return c(), y(G, { class: "mx-auto w-full max-w-5xl" }, {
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
						header: v(() => [u("div", ie, [u("h2", ae, " Step " + p(T.value) + " of " + p(at), 1), u("div", Z, [(c(), l(x, null, b(at, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= T.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < at ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < T.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", nt, [T.value > 1 ? (c(), y(L, {
							key: 0,
							variant: "white",
							disabled: C.value,
							onClick: ht
						}, {
							default: v(() => [...t[44] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", rt)), u("div", it, [T.value < at ? (c(), y(L, {
							key: 0,
							variant: "primary",
							disabled: T.value === 1 && !lt() || T.value === 2 && !ut() || T.value === 3 && !dt() || T.value === 4 && !ft() || C.value,
							onClick: mt
						}, {
							default: v(() => [...t[45] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(L, {
							key: 1,
							variant: "primary",
							loading: C.value,
							disabled: !pt(),
							onClick: gt
						}, {
							default: v(() => [...t[46] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", Q, [
							T.value === 1 ? (c(), l("section", oe, [t[17] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), d(s, {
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
									options: st,
									placeholder: "Select an invoice",
									onSelect: wt,
									onDeselect: t[1] ||= (e) => ct(null),
									onClear: t[2] ||= (e) => ct(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							T.value === 2 ? (c(), l("section", se, [
								t[21] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), u("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								d(A, null, {
									default: v(() => [
										d(s, { label: "Original amount" }, {
											default: v(() => [d(h, {
												"model-value": vt(E.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, { label: "Already paid on source invoice" }, {
											default: v(() => [d(h, {
												"model-value": vt(U.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, {
											label: "Additional down payment",
											required: !W.value || B.value > U.value
										}, {
											default: v(() => [d(h, {
												modelValue: E.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => E.down_payment_amount = e,
												type: "number",
												min: "0",
												max: q.value / 100,
												step: "0.01"
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}, 8, ["required"])
									]),
									_: 1
								}),
								u("div", ce, [
									u("div", le, [t[18] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(j, {
										amount: U.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", ue, [t[19] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(j, {
										amount: H.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", de, [t[20] ||= u("span", { class: "text-body" }, "Outstanding to finance", -1), d(j, {
										amount: q.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 3 ? (c(), l("section", fe, [
								t[25] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								u("div", pe, [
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
											max: ee.value,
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
								u("div", me, [
									u("div", he, [t[22] ||= u("span", { class: "text-body" }, "Principal", -1), d(j, {
										amount: q.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", ge, [t[23] ||= u("span", { class: "text-body" }, "Interest", -1), d(j, {
										amount: J.value,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", _e, [t[24] ||= u("span", { class: "font-medium text-heading" }, "Plan total", -1), d(j, {
										amount: Y.value,
										currency: K.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							T.value === 4 ? (c(), l("section", ve, [
								t[32] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								F.value.includes("automatic") ? (c(), y(M, {
									key: 0,
									id: "schedule-automatic",
									modelValue: E.schedule_type,
									"onUpdate:modelValue": t[9] ||= (e) => E.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								E.schedule_type === "automatic" ? (c(), l("div", ye, [d(A, null, {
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
								}), u("div", be, [
									t[26] ||= f(" Approximate installment: ", -1),
									d(j, {
										amount: V.value > 0 ? Math.round(Y.value / V.value) : 0,
										currency: K.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[27] ||= u("span", null, " (the final installment absorbs rounding)", -1)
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
								E.schedule_type === "manual" ? (c(), l("div", xe, [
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
									u("div", Se, [u("table", Ce, [t[28] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", we, [(c(!0), l(x, null, b(k.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Te, p(t + 1), 1),
										u("td", Ee, [d(h, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", De, [d(h, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: Tt(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Oe, [
										u("div", ke, [t[29] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: X.value,
											currency: K.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Ae, [t[30] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: Y.value,
											currency: K.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", je, [t[31] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, te.value),
											currency: K.value,
											class: m(["font-semibold", te.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										X.value > Y.value ? (c(), l("p", Me, " Manual schedule total cannot exceed the financed total. ")) : X.value < Y.value ? (c(), l("p", Ne, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							T.value === 5 ? (c(), l("section", Pe, [t[43] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Fe, [
								u("div", Ie, [t[33] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Le, p(D.value?.invoice_number), 1)]),
								u("div", Re, [t[34] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", ze, p(D.value?.customer?.name || "Customer"), 1)]),
								u("div", Be, [t[35] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", Ve, [d(j, {
									amount: E.original_amount,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", He, [t[36] ||= u("dt", { class: "text-muted" }, "Already paid on source invoice", -1), u("dd", Ue, [d(j, {
									amount: U.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", We, [t[37] ||= u("dt", { class: "text-muted" }, "Additional down payment", -1), u("dd", Ge, [d(j, {
									amount: H.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Ke, [t[38] ||= u("dt", { class: "text-muted" }, "Outstanding to finance", -1), u("dd", qe, [d(j, {
									amount: q.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Je, [t[39] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", Ye, [d(j, {
									amount: J.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Xe, [t[40] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ze, [d(j, {
									amount: Y.value,
									currency: K.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Qe, [t[41] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", $e, p(V.value), 1)]),
								u("div", et, [t[42] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", tt, p(E.schedule_type) + " (" + p(E.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), st = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, ct = { class: "space-y-5 lg:col-span-2" }, lt = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, ut = { class: "space-y-5" }, dt = { class: "mb-1 flex justify-between text-sm" }, ft = { class: "font-medium text-heading" }, pt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, mt = { class: "mt-1 text-xs text-muted" }, ht = { class: "mb-1 flex justify-between text-sm" }, gt = { class: "font-medium text-heading" }, $ = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, _t = { class: "mt-1 text-xs text-muted" }, vt = { class: "flex flex-wrap items-center justify-between gap-3" }, yt = [
	"aria-label",
	"checked",
	"onChange"
], bt = {
	key: 1,
	class: "text-muted"
}, xt = {
	key: 0,
	class: "font-medium text-body"
}, St = {
	key: 1,
	class: "text-muted"
}, Ct = {
	key: 0,
	class: "space-y-1"
}, wt = { key: 0 }, Tt = { key: 1 }, Et = {
	key: 1,
	class: "text-muted"
}, Dt = {
	key: 1,
	class: "flex justify-end gap-2"
}, Ot = {
	key: 2,
	class: "text-sm text-muted"
}, kt = { class: "space-y-3" }, At = { key: 0 }, jt = { key: 1 }, Mt = { class: "space-y-5" }, Nt = { class: "divide-y divide-line-light" }, Pt = { class: "flex justify-between gap-4 py-3 text-sm" }, Ft = { class: "flex justify-between gap-4 py-3 text-sm" }, It = { class: "capitalize text-body" }, Lt = { class: "flex justify-between gap-4 py-3 text-sm" }, Rt = { class: "text-body" }, zt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Bt = { class: "capitalize text-body" }, Vt = { class: "flex justify-between gap-4 py-3 text-sm" }, Ht = { class: "text-right text-body" }, Ut = { class: "flex justify-between gap-4 py-3 text-sm" }, Wt = { class: "text-muted" }, Gt = { class: "text-right" }, Kt = {
	key: 0,
	class: "block text-xs text-muted"
}, qt = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Jt = { class: "text-body" }, Yt = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Xt = { class: "text-body" }, Zt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Qt = { class: "text-body" }, $t = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, en = { class: "text-body" }, tn = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, nn = { class: "text-body" }, rn = { class: "space-y-3" }, an = { class: "font-medium text-heading" }, on = { class: "text-xs text-muted" }, sn = {
	key: 0,
	class: "text-sm text-muted"
}, cn = { class: "space-y-4 p-4 md:p-6" }, ln = { class: "text-sm text-muted" }, un = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, dn = { class: "space-y-4 p-4 md:p-6" }, fn = { class: "flex items-center text-sm font-medium text-heading" }, pn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, mn = { class: "space-y-4 p-4 md:p-6" }, hn = {
	key: 1,
	class: "text-sm text-muted"
}, gn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, _n = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, vn = {
	key: 1,
	class: "flex justify-center py-12"
}, yn = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = ne(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => r.progress), C = t(() => r.loading), T = t(() => o.value?.installments || []), E = t(() => o.value?.charges || []), D = t(() => E.value.filter((e) => e.installment_id === null)), O = t(() => o.value?.actions), k = n([]), A = n(!1), j = n(!1), M = n(!1), N = n(""), P = n([]), F = n(null), I = n([]), z = n(null), ee = t(() => s.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), B = t(() => s.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), V = t(() => T.value.filter((e) => k.value.includes(e.id) && !e.is_generated)), H = t(() => I.value.reduce((e, t) => e + ae(t.amount), 0)), U = t(() => F.value !== null && I.value.length >= 2 && I.value.every((e) => e.dueDate && ae(e.amount) > 0) && H.value === F.value.amount), W = [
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
		function G(e) {
			return e ? new Date(e).toLocaleDateString() : "-";
		}
		function K(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function q(e) {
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
		function J(e) {
			return e.outstanding_amount > 0 ? "text-alert-error-text" : "text-alert-success-text";
		}
		function Y(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function X(e, t) {
			k.value = t ? [...k.value, e] : k.value.filter((t) => t !== e);
		}
		function te(e) {
			return O.value?.merge_installments === !0 && !e.is_generated;
		}
		function re(e) {
			return e.target.checked;
		}
		function ie(e) {
			return e.slice(0, 10);
		}
		function ae(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function Z(e) {
			return (e / 100).toFixed(2);
		}
		function Q() {
			A.value = !1, j.value = !1, M.value = !1, N.value = "", P.value = [], F.value = null, I.value = [], z.value = null;
		}
		async function oe() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), k.value = [], Q();
		}
		async function se() {
			await r.confirmPlan(i.value), await oe();
		}
		async function ce() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await oe());
		}
		async function le() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), L().push("/admin/modules/payment-plan"));
		}
		async function ue(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function de() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function fe(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function pe() {
			V.value.length < 2 || (N.value = V.value.map((e) => ie(e.due_date)).sort().pop() ?? "", z.value = null, A.value = !0);
		}
		async function me() {
			if (!(V.value.length < 2)) try {
				await r.mergeInstallments(i.value, V.value.map((e) => e.id), N.value || void 0), await r.fetchProgress(i.value), k.value = [], Q();
			} catch {
				z.value = r.error || "Failed to merge installments";
			}
		}
		function he() {
			V.value.length < 1 || (P.value = V.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: ie(e.due_date)
			})), z.value = null, j.value = !0);
		}
		async function ge() {
			if (!(!P.value.length || P.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, P.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), k.value = [], Q();
			} catch {
				z.value = r.error || "Failed to reschedule installments";
			}
		}
		function _e(e) {
			let t = Math.floor(e.amount / 2);
			F.value = e, I.value = [{
				dueDate: ie(e.due_date),
				amount: Z(t)
			}, {
				dueDate: ie(e.due_date),
				amount: Z(e.amount - t)
			}], z.value = null, M.value = !0;
		}
		function ve() {
			F.value && I.value.push({
				dueDate: ie(F.value.due_date),
				amount: "0.00"
			});
		}
		function ye(e) {
			I.value.length <= 2 || I.value.splice(e, 1);
		}
		async function be() {
			if (!(!F.value || !U.value)) try {
				await r.splitInstallment(i.value, F.value.id, I.value.map((e) => ({
					due_date: e.dueDate,
					amount: ae(e.amount)
				}))), await r.fetchProgress(i.value), Q();
			} catch {
				z.value = r.error || "Failed to split installment";
			}
		}
		async function xe() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			oe();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), s = _("router-link"), E = _("BasePageHeader"), L = _("BaseErrorAlert"), R = _("BaseFormatMoney"), ne = _("BaseCard"), ie = _("BaseTable"), ae = _("BaseInput"), Z = _("BaseInputGroup"), oe = _("BaseModal"), Se = _("BaseIcon"), Ce = _("BaseSpinner"), we = _("BasePage");
			return c(), y(we, null, {
				default: v(() => [
					o.value ? (c(), l(x, { key: 0 }, [
						d(E, { title: o.value.reference }, {
							actions: v(() => [
								O.value?.confirm ? (c(), y(a, {
									key: 0,
									variant: "primary",
									loading: C.value,
									onClick: se
								}, {
									default: v(() => [...t[1] ||= [f(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								O.value?.generate_invoice ? (c(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: C.value,
									onClick: de
								}, {
									default: v(() => [...t[2] ||= [f(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								O.value?.merge_installments ? (c(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: V.value.length < 2 || C.value,
									onClick: pe
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								O.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: V.value.length < 1 || C.value,
									onClick: he
								}, {
									default: v(() => [...t[4] ||= [f(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								O.value?.recalculate_schedule ? (c(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: C.value,
									onClick: xe
								}, {
									default: v(() => [...t[5] ||= [f(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								O.value?.cancel ? (c(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: ce
								}, {
									default: v(() => [...t[6] ||= [f(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								O.value?.delete ? (c(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: le
								}, {
									default: v(() => [...t[7] ||= [f(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								O.value?.edit ? (c(), y(s, {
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
						w(r).error ? (c(), y(L, {
							key: 0,
							class: "mt-5",
							errors: [w(r).error]
						}, null, 8, ["errors"])) : g("", !0),
						u("div", st, [u("div", ct, [
							d(ne, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", lt, [
									u("div", null, [t[10] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(R, {
										amount: o.value.original_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[11] ||= u("p", { class: "text-sm text-muted" }, "Already paid on source invoice", -1), d(R, {
										amount: o.value.already_paid_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[12] ||= u("p", { class: "text-sm text-muted" }, "Additional down payment", -1), d(R, {
										amount: o.value.down_payment_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[13] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(R, {
										amount: o.value.interest_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[14] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(R, {
										amount: o.value.financed_total,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount"])])
								])]),
								_: 1
							}),
							d(ne, null, {
								header: v(() => [...t[15] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [u("div", ut, [u("div", null, [
									u("div", dt, [t[16] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", ft, p(ee.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", pt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, ee.value.percentage)}%` })
									}, null, 4)]),
									u("p", mt, [
										d(R, { amount: ee.value.paid }, null, 8, ["amount"]),
										t[17] ||= f(" / ", -1),
										d(R, { amount: ee.value.total }, null, 8, ["amount"]),
										t[18] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", ht, [t[19] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", gt, p(B.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", $, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, B.value.percentage)}%` })
									}, null, 4)]),
									u("p", _t, p(B.value.paid) + " / " + p(B.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(ne, { "container-class": "p-0" }, {
								header: v(() => [u("div", vt, [t[21] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), O.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: C.value,
									onClick: de
								}, {
									default: v(() => [...t[20] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(ie, {
									data: T.value,
									columns: W,
									loading: C.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [te(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: k.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => X(e.data.id, re(t))
									}, null, 40, yt)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(G(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(R, { amount: e.data.amount }, null, 8, ["amount"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", q(e.data.financial_status)]) }, p(K(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(R, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(R, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(s, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", bt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", xt, p(e.data.invoice_reference), 1)) : (c(), l("span", St, "-"))]),
									"cell-charges": v(({ row: e }) => [e.data.charges.length ? (c(), l("div", Ct, [(c(!0), l(x, null, b(e.data.charges, (e) => (c(), l("div", {
										key: e.id,
										class: "text-sm"
									}, [d(s, {
										to: `/admin/invoices/${e.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.label), 1)]),
										_: 2
									}, 1032, ["to"]), u("div", { class: m(["text-xs", J(e)]) }, [d(R, { amount: e.amount }, null, 8, ["amount"]), e.outstanding_amount > 0 ? (c(), l("span", wt, [
										t[22] ||= f(" · ", -1),
										d(R, { amount: e.outstanding_amount }, null, 8, ["amount"]),
										t[23] ||= f(" outstanding ", -1)
									])) : (c(), l("span", Tt, " · Paid"))], 2)]))), 128))])) : (c(), l("span", Et, "-"))]),
									"cell-actions": v(({ row: e }) => [O.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: C.value,
										onClick: (t) => ue(e.data)
									}, {
										default: v(() => [...t[24] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : O.value?.delete_installment && !e.data.is_generated ? (c(), l("div", Dt, [d(a, {
										size: "sm",
										variant: "white",
										disabled: C.value,
										onClick: (t) => _e(e.data)
									}, {
										default: v(() => [...t[25] ||= [f(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), d(a, {
										size: "sm",
										variant: "danger",
										disabled: C.value,
										onClick: (t) => fe(e.data)
									}, {
										default: v(() => [...t[26] ||= [f(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (c(), l("span", Ot, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							D.value.length ? (c(), y(ne, {
								key: 0,
								class: "h-fit"
							}, {
								header: v(() => [...t[27] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: v(() => [u("div", kt, [(c(!0), l(x, null, b(D.value, (e) => (c(), l("div", {
									key: e.id,
									class: "text-sm"
								}, [d(s, {
									to: `/admin/invoices/${e.invoice_id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.label), 1)]),
									_: 2
								}, 1032, ["to"]), u("div", { class: m(["text-xs", J(e)]) }, [d(R, { amount: e.amount }, null, 8, ["amount"]), e.outstanding_amount > 0 ? (c(), l("span", At, [
									t[28] ||= f(" · ", -1),
									d(R, { amount: e.outstanding_amount }, null, 8, ["amount"]),
									t[29] ||= f(" outstanding ", -1)
								])) : (c(), l("span", jt, " · Paid"))], 2)]))), 128))])]),
								_: 1
							})) : g("", !0)
						]), u("div", Mt, [d(ne, { class: "h-fit" }, {
							header: v(() => [...t[30] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", Nt, [
								u("div", Pt, [t[31] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", q(o.value.state)]) }, p(K(o.value.state)), 3)])]),
								u("div", Ft, [t[32] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", It, p(o.value.schedule_type), 1)]),
								u("div", Lt, [t[33] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Rt, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", zt, [t[34] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", Bt, p(o.value.frequency), 1)])) : g("", !0),
								u("div", Vt, [t[35] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", Ht, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", Ut, [u("dt", Wt, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Gt, [d(s, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", Kt, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", qt, [t[36] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", Jt, p(G(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", Yt, [t[37] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", Xt, p(G(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", Zt, [t[38] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Qt, p(G(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", $t, [t[39] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", en, p(G(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", tn, [t[40] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", nn, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(R, {
									key: 0,
									amount: o.value.interest_amount
								}, null, 8, ["amount"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(ne, { class: "h-fit" }, {
							header: v(() => [...t[41] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", rn, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", an, p(Y(e.action)), 1), u("div", on, p(G(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", sn, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(oe, {
						show: A.value,
						closable: "",
						onClose: Q
					}, {
						header: v(() => [...t[42] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", un, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[43] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: C.value,
							disabled: V.value.length < 2
						}, {
							default: v(() => [...t[44] ||= [f("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-merge-form",
							onSubmit: S(me, ["prevent"])
						}, [u("div", cn, [
							z.value ? (c(), y(L, {
								key: 0,
								errors: [z.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", ln, " Combine " + p(V.value.length) + " selected draft installments into one. ", 1),
							d(Z, { label: "Merged due date" }, {
								default: v(() => [d(ae, {
									modelValue: N.value,
									"onUpdate:modelValue": t[0] ||= (e) => N.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(oe, {
						show: j.value,
						closable: "",
						size: "lg",
						onClose: Q
					}, {
						header: v(() => [...t[45] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", pn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[46] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: C.value,
							disabled: !P.value.length || P.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[47] ||= [f(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: S(ge, ["prevent"])
						}, [u("div", dn, [z.value ? (c(), y(L, {
							key: 0,
							errors: [z.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(P.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", fn, " Installment " + p(e.installmentNumber), 1), d(Z, { label: "Due date" }, {
							default: v(() => [d(ae, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(oe, {
						show: M.value,
						closable: "",
						size: "lg",
						onClose: Q
					}, {
						header: v(() => [...t[48] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", _n, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Q
						}, {
							default: v(() => [...t[54] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: C.value,
							disabled: !U.value
						}, {
							default: v(() => [...t[55] ||= [f("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-split-form",
							onSubmit: S(be, ["prevent"])
						}, [u("div", mn, [
							z.value ? (c(), y(L, {
								key: 0,
								errors: [z.value]
							}, null, 8, ["errors"])) : g("", !0),
							F.value ? (c(), l("p", hn, [
								t[49] ||= f(" Replacement amounts must equal ", -1),
								d(R, { amount: F.value.amount }, null, 8, ["amount"]),
								t[50] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(I.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d(Z, { label: "Due date" }, {
									default: v(() => [d(ae, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(Z, { label: "Amount" }, {
									default: v(() => [d(ae, {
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
									disabled: I.value.length <= 2,
									onClick: (e) => ye(n)
								}, {
									left: v((e) => [d(Se, {
										name: "TrashIcon",
										class: m(e.class)
									}, null, 8, ["class"])]),
									default: v(() => [t[51] ||= f(" Remove ", -1)]),
									_: 1
								}, 8, ["disabled", "onClick"])
							]))), 128)),
							d(a, {
								type: "button",
								size: "sm",
								variant: "primary-outline",
								onClick: ve
							}, {
								left: v((e) => [d(Se, {
									name: "PlusIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[52] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", gn, [t[53] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(R, {
								amount: H.value,
								class: m(["font-semibold", F.value && H.value !== F.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, ["amount", "class"])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && C.value ? (c(), l("div", vn, [d(Ce, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), bn = { class: "text-base font-semibold text-heading" }, xn = { class: "font-normal text-muted" }, Sn = { class: "space-y-6" }, Cn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, wn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Tn = { class: "flex flex-wrap items-end gap-3" }, En = { class: "flex flex-wrap items-end gap-3" }, Dn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, On = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, kn = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, An = { class: "flex items-center justify-between gap-3" }, jn = { class: "flex items-center justify-between gap-3" }, Mn = { class: "flex items-center justify-between gap-3" }, Nn = { class: "flex items-center justify-between gap-3" }, Pn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, Fn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, In = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Ln = { class: "overflow-x-auto rounded-lg border border-line-default" }, Rn = { class: "min-w-full divide-y divide-line-default" }, zn = { class: "divide-y divide-line-light" }, Bn = { class: "px-4 py-3 text-sm text-body" }, Vn = { class: "px-4 py-3" }, Hn = { class: "px-4 py-3" }, Un = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Wn = { class: "flex justify-between" }, Gn = { class: "flex justify-between" }, Kn = { class: "flex justify-between" }, qn = {
	key: 0,
	class: "text-alert-error-text"
}, Jn = {
	key: 1,
	class: "text-alert-warning-text"
}, Yn = { class: "flex justify-end gap-3" }, Xn = {
	key: 2,
	class: "flex justify-center py-12"
}, Zn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = ne(), S = t(() => Number(o.value.params.id)), C = n(null), T = n(!1), E = n(null), D = n(null), O = n(!0), k = n(!0), A = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: ce()
		}), j = n([]), N = t(() => oe(A.installment_count)), P = t(() => C.value?.already_paid_amount ?? 0), F = t(() => Z(A.down_payment_amount)), I = t(() => C.value?.plan_principal_amount ?? 0), B = t(() => A.interest_type === "percentage" ? Math.round(I.value * Q(A.interest_rate) / 100) : A.interest_type === "fixed" ? Z(A.interest_amount) : 0), V = t(() => I.value + B.value), H = t(() => j.value.reduce((e, t) => e + Z(t.amount), 0)), U = t(() => V.value - H.value), W = t(() => {
			let e = N.value - (F.value > 0 ? 1 : 0), t = V.value - F.value;
			return e > 0 ? Math.round(t / e) : 0;
		}), K = [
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
		], q = t(() => {
			let e = D.value?.allowed_frequencies ?? K.map((e) => e.id);
			return K.filter((t) => e.includes(t.id) || t.id === A.frequency);
		}), J = t(() => D.value?.allowed_schedule_modes ?? ["automatic", "manual"]), Y = t(() => D.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), X = t(() => Math.max(D.value?.maximum_interest_percentage ?? 100, A.interest_type === "percentage" ? Q(A.interest_rate) : 0)), te = t(() => Math.max(D.value?.maximum_installment_count ?? 36, oe(A.installment_count)));
		async function ie() {
			T.value = !0, E.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (A.reference = e.reference, A.original_amount = e.original_amount, A.down_payment_amount = String(e.down_payment_amount / 100), A.interest_type = e.interest_type, A.interest_rate = String(e.interest_rate / 100), A.interest_amount = String(e.interest_amount / 100), A.schedule_type = e.schedule_type, A.installment_count = e.installment_count, A.frequency = e.frequency || "monthly", A.first_due_date = e.first_due_date || ce(), j.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: String(e.amount / 100)
				})), k.value = !0);
			} catch (e) {
				E.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				O.value = !1, T.value = !1;
			}
		}
		function ae(e) {
			return re(e, z());
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function Q(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function oe(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function se(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ce() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), se(e);
		}
		function le(e) {
			let t = /* @__PURE__ */ new Date(`${A.first_due_date}T00:00:00`);
			return A.frequency === "weekly" && t.setDate(t.getDate() + e * 7), A.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), A.frequency === "monthly" && t.setMonth(t.getMonth() + e), A.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), se(t);
		}
		function ue(e) {
			let t = Z(j.value[e]?.amount || 0), n = H.value - t;
			return Math.max(0, V.value - n) / 100;
		}
		function de() {
			let e = N.value;
			if (e === 0) return;
			let t = Math.min(F.value, V.value), n = t > 0 ? e - 1 : e, r = V.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			j.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? V.value - a : i;
				n.amount = String(o / 100), r === 0 && t > 0 || (a += o);
			});
		}
		function fe(e = !1, t = !1) {
			let n = N.value;
			for (; j.value.length < n;) j.value.push({
				due_date: le(j.value.length),
				amount: "0"
			});
			j.value.splice(n), t && j.value.forEach((e, t) => {
				e.due_date = le(t);
			}), e && de();
		}
		function pe() {
			O.value || (k.value = !1);
		}
		async function me() {
			if (C.value) {
				T.value = !0, E.value = null;
				try {
					let e = A.schedule_type === "manual" && j.value[0]?.due_date || A.first_due_date;
					await h.updatePlan(S.value, {
						reference: A.reference,
						down_payment_amount: Z(A.down_payment_amount),
						interest_type: A.interest_type,
						interest_rate: A.interest_type === "percentage" ? Math.round(Q(A.interest_rate) * 100) : 0,
						interest_amount: A.interest_type === "fixed" ? Z(A.interest_amount) : 0,
						schedule_type: A.schedule_type,
						installment_count: N.value,
						frequency: A.frequency,
						first_due_date: e,
						installments: A.schedule_type === "manual" ? j.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount)
						})) : void 0
					}), s.push(`/admin/modules/payment-plan/${S.value}`);
				} catch (e) {
					E.value = e.response?.data?.message || "Failed to update payment plan";
				} finally {
					T.value = !1;
				}
			}
		}
		return a(async () => {
			try {
				D.value = await G.getSettings(), M(D.value);
			} catch {}
			await Promise.all([ee(), ie()]);
		}), i(() => [A.schedule_type, A.installment_count], ([e, t]) => {
			O.value || e !== "manual" || (k.value = !0, A.installment_count = oe(t), fe(!0, !0));
		}), i(() => [A.frequency, A.first_due_date], () => {
			O.value || A.schedule_type !== "manual" || fe(k.value, !0);
		}), i(() => [
			A.down_payment_amount,
			A.interest_type,
			A.interest_rate,
			A.interest_amount,
			V.value
		], () => {
			O.value || A.schedule_type !== "manual" || !k.value || fe(!0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), D = _("BaseRadio"), O = _("BaseSelectInput"), k = _("BaseFormatMoney"), M = _("BaseButton"), N = _("router-link"), L = _("BaseCard"), R = _("BaseSpinner"), ee = _("BasePage");
			return c(), y(ee, { class: "mx-auto w-full max-w-5xl" }, {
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
					E.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [E.value]
					}, null, 8, ["errors"])) : g("", !0),
					C.value ? (c(), y(L, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", bn, [f(p(C.value.reference) + " ", 1), u("span", xn, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", Yn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[27] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: T.value,
							onClick: me
						}, {
							default: v(() => [...t[28] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Sn, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", Cn, " This plan cannot be modified because its state or financial history is locked. ")),
							d(s, {
								label: "Reference",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: A.reference,
									"onUpdate:modelValue": t[0] ||= (e) => A.reference = e,
									disabled: !C.value.actions.edit
								}, null, 8, ["modelValue", "disabled"])]),
								_: 1
							}),
							C.value.actions.edit ? (c(), y(h, { key: 1 }, {
								default: v(() => [
									d(s, { label: "Original amount" }, {
										default: v(() => [d(o, {
											"model-value": ae(A.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									d(s, { label: "Already paid on source invoice" }, {
										default: v(() => [d(o, {
											"model-value": ae(P.value),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									d(s, {
										label: "Additional down payment",
										required: ""
									}, {
										default: v(() => [d(o, {
											modelValue: A.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => A.down_payment_amount = e,
											type: "number",
											min: "0",
											max: I.value / 100,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0),
							C.value.actions.edit ? (c(), l("section", wn, [
								t[15] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								Y.value.includes("none") ? (c(), y(D, {
									key: 0,
									id: "edit-interest-none",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", Tn, [Y.value.includes("percentage") ? (c(), y(D, {
									key: 0,
									id: "edit-interest-percentage",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[3] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "percentage",
									label: "Percentage"
								}, null, 8, ["modelValue"])) : g("", !0), A.interest_type === "percentage" ? (c(), y(s, {
									key: 1,
									label: "Rate (%)"
								}, {
									default: v(() => [d(o, {
										modelValue: A.interest_rate,
										"onUpdate:modelValue": t[4] ||= (e) => A.interest_rate = e,
										type: "number",
										min: "0",
										max: X.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", En, [Y.value.includes("fixed") ? (c(), y(D, {
									key: 0,
									id: "edit-interest-fixed",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[5] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "fixed",
									label: "Fixed amount"
								}, null, 8, ["modelValue"])) : g("", !0), A.interest_type === "fixed" ? (c(), y(s, {
									key: 1,
									label: "Interest amount"
								}, {
									default: v(() => [d(o, {
										modelValue: A.interest_amount,
										"onUpdate:modelValue": t[6] ||= (e) => A.interest_amount = e,
										type: "number",
										min: "0",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", Dn, [
								t[26] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								J.value.includes("automatic") ? (c(), y(D, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								A.schedule_type === "automatic" ? (c(), l("div", On, [d(h, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: A.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => A.installment_count = e,
												type: "number",
												min: "1",
												max: te.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(O, {
												modelValue: A.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => A.frequency = e,
												options: q.value,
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
												modelValue: A.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => A.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", kn, [
									u("div", An, [t[16] ||= u("span", { class: "text-body" }, "Principal", -1), d(k, {
										amount: I.value,
										currency: w(z)(),
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", jn, [t[17] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(k, {
										amount: P.value,
										currency: w(z)(),
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Mn, [t[18] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(k, {
										amount: F.value,
										currency: w(z)(),
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Nn, [t[19] ||= u("span", { class: "text-body" }, "Interest", -1), d(k, {
										amount: B.value,
										currency: w(z)(),
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Pn, [t[20] ||= u("span", { class: "font-medium text-heading" }, "Financed total", -1), d(k, {
										amount: V.value,
										currency: w(z)(),
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									u("div", Fn, [t[21] ||= u("span", { class: "text-body" }, "Approximate installment", -1), d(k, {
										amount: W.value,
										currency: w(z)(),
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : g("", !0),
								J.value.includes("manual") ? (c(), y(D, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								A.schedule_type === "manual" ? (c(), l("div", In, [
									d(h, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: A.installment_count,
													"onUpdate:modelValue": t[12] ||= (e) => A.installment_count = e,
													type: "number",
													min: "1",
													max: te.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(O, {
													modelValue: A.frequency,
													"onUpdate:modelValue": t[13] ||= (e) => A.frequency = e,
													options: q.value,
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
													modelValue: A.first_due_date,
													"onUpdate:modelValue": t[14] ||= (e) => A.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Ln, [u("table", Rn, [t[22] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", zn, [(c(!0), l(x, null, b(j.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Bn, p(t + 1), 1),
										u("td", Vn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Hn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, pe],
											type: "number",
											min: "0.01",
											max: ue(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Un, [
										u("div", Wn, [t[23] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(k, {
											amount: H.value,
											currency: w(z)(),
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Gn, [t[24] ||= u("span", { class: "text-body" }, "Financed total", -1), d(k, {
											amount: V.value,
											currency: w(z)(),
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Kn, [t[25] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(k, {
											amount: Math.max(0, U.value),
											currency: w(z)(),
											class: m(["font-semibold", U.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										H.value > V.value ? (c(), l("p", qn, " Manual schedule total cannot exceed the financed total. ")) : H.value < V.value ? (c(), l("p", Jn, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : T.value ? (c(), l("div", Xn, [d(R, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Qn = { class: "min-w-36" }, $n = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, er = {
	key: 1,
	class: "text-xs text-muted"
}, tr = { class: "min-w-36 text-sm" }, nr = { class: "font-medium text-heading" }, rr = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, ir = { class: "mt-1 text-xs text-muted" }, ar = { class: "text-xs text-muted" }, or = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, sr = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, cr = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = ne(), o = n(""), s = n("ALL"), b = n(!1), x = t(() => i.loading), S = [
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
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), I = _("BaseButton"), L = _("BasePageHeader"), R = _("BaseInput"), z = _("BaseInputGroup"), ee = _("BaseSelectInput"), B = _("BaseFilterWrapper"), V = _("BaseErrorAlert"), H = _("BaseEmptyPlaceholder"), U = _("router-link"), W = _("BaseFormatMoney"), G = _("BaseDropdownItem"), K = _("BaseDropdown"), q = _("BaseTable"), J = _("BaseTablePagination"), Y = _("BasePage");
			return c(), y(Y, null, {
				default: v(() => [
					d(L, { title: "Payment Plans" }, {
						actions: v(() => [d(I, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => b.value = !b.value
						}, {
							left: v((e) => [d(a, {
								name: b.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(b.value ? "Hide filters" : "Filter"), 1)]),
							_: 1
						}), d(I, {
							variant: "primary",
							class: "ml-3",
							onClick: F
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
						onClear: P
					}, {
						default: v(() => [d(z, { label: "Search" }, {
							default: v(() => [d(R, {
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
							default: v(() => [d(ee, {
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
					w(i).error ? (c(), y(V, {
						key: 0,
						class: "mt-5",
						errors: [w(i).error]
					}, null, 8, ["errors"])) : g("", !0),
					!x.value && !T.value.length ? (c(), y(H, {
						key: 1,
						title: "No payment plans found",
						description: "Create a payment plan from an unpaid invoice."
					}, {
						actions: v(() => [d(I, {
							variant: "primary-outline",
							onClick: F
						}, {
							left: v((e) => [d(a, {
								name: "PlusIcon",
								class: m(e.class)
							}, null, 8, ["class"])]),
							default: v(() => [t[6] ||= f(" Create Payment Plan ", -1)]),
							_: 1
						})]),
						_: 1
					})) : (c(), y(q, {
						key: 2,
						data: T.value,
						columns: D,
						loading: x.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(U, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(U, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financial_summary": v(({ row: e }) => [u("div", Qn, [
							d(W, {
								amount: e.data.financed_total,
								class: "font-medium text-heading"
							}, null, 8, ["amount"]),
							t[9] ||= u("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (c(), l("p", $n, [t[7] ||= f(" Source paid: ", -1), d(W, { amount: e.data.already_paid_amount }, null, 8, ["amount"])])) : g("", !0),
							e.data.down_payment_amount > 0 ? (c(), l("p", er, [t[8] ||= f(" Extra down payment: ", -1), d(W, { amount: e.data.down_payment_amount }, null, 8, ["amount"])])) : g("", !0)
						])]),
						"cell-installment_summary": v(({ row: e }) => [u("div", tr, [
							u("p", nr, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total) + " paid ", 1),
							u("div", rr, [u("div", {
								class: "h-full bg-primary-500 transition-all",
								style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							u("p", ir, [t[10] ||= f(" Paid: ", -1), d(W, { amount: e.data.financial_progress.paid }, null, 8, ["amount"])]),
							u("p", ar, [t[11] ||= f(" Balance: ", -1), d(W, { amount: e.data.financial_progress.outstanding }, null, 8, ["amount"])])
						])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (c(), l("span", or, " Review required ")) : (c(), l("span", {
							key: 1,
							class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)])
						}, p(O(e.data.state)), 3))]),
						"cell-actions": v(({ row: e }) => [d(K, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", sr, [d(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								d(G, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [d(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[12] ||= f(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (c(), y(G, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [d(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[13] ||= f(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (c(), y(G, {
									key: 1,
									onClick: (t) => j(e.data)
								}, {
									default: v(() => [d(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[14] ||= f(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(G, {
									key: 2,
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[15] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (c(), y(G, {
									key: 3,
									onClick: (t) => N(e.data)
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
					E.value.totalPages > 1 ? (c(), y(J, {
						key: 3,
						pagination: E.value,
						onPageChange: A
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), lr = { class: "space-y-6" }, ur = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, dr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, fr = { class: "space-y-4" }, pr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, mr = { class: "grid gap-4 md:grid-cols-2" }, hr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, gr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, _r = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, vr = { class: "space-y-5" }, yr = { class: "flex flex-wrap gap-4" }, br = { class: "flex flex-wrap gap-4" }, xr = { class: "flex flex-wrap gap-4" }, Sr = { class: "flex flex-wrap gap-4" }, Cr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, wr = { class: "rounded-lg border border-line-light p-4" }, Tr = { class: "flex items-center justify-between gap-4" }, Er = { class: "space-y-4" }, Dr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Or = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, kr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Ar = { class: "flex items-center justify-between gap-4" }, jr = { class: "flex flex-wrap gap-4" }, Mr = { class: "flex flex-wrap gap-4" }, Nr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Pr = { class: "flex items-center justify-between gap-4" }, Fr = { class: "flex flex-wrap gap-4" }, Ir = { class: "flex flex-wrap gap-4" }, Lr = { class: "space-y-4" }, Rr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, zr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Br = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Vr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Hr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ur = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Wr = { class: "flex justify-end" }, Gr = /* @__PURE__ */ s({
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
			overdue_penalty_max_amount: 0,
			overdue_penalty_scope: "per_installment",
			overdue_penalty_basis: "installment_total",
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
				let e = await G.getSettings();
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
				let e = await G.updateSettings({ ...m });
				Object.assign(m, e), M(e), p.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(D), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), D = _("BaseSelectInput"), k = _("BaseInputGroup"), A = _("BaseInput"), j = _("BaseInputGrid"), M = _("BaseCheckbox"), N = _("BaseTextarea"), P = _("BaseButton");
			return c(), l("div", lr, [
				t[80] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				p.value ? (c(), l("div", ur, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", dr, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(O, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[58] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", fr, [u("div", pr, [t[59] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: m.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => m.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", mr, [u("div", hr, [t[60] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: m.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => m.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", gr, [t[61] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: m.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => m.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[62] ||= [u("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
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
						}), u("div", _r, [t[63] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), u("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), d(r, {
							modelValue: m.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[10] ||= (e) => m.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[64] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", vr, [
							d(k, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", yr, [d(M, {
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
								default: v(() => [u("div", br, [d(M, {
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
								default: v(() => [u("div", xr, [(c(), l(x, null, b(h, (e) => d(M, {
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
								default: v(() => [u("div", Sr, [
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
							u("div", Cr, [t[65] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require initial payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: m.require_down_payment,
								"onUpdate:modelValue": t[24] ||= (e) => m.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							u("div", wr, [u("div", Tr, [t[66] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), u("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), d(r, {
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
									d(k, { label: "Maximum penalty amount (0 = no limit)" }, {
										default: v(() => [d(A, {
											modelValue: m.overdue_penalty_max_amount,
											"onUpdate:modelValue": t[29] ||= (e) => m.overdue_penalty_max_amount = e,
											type: "number",
											min: "0",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(k, { label: "Apply penalty to" }, {
										default: v(() => [d(D, {
											modelValue: m.overdue_penalty_scope,
											"onUpdate:modelValue": t[30] ||= (e) => m.overdue_penalty_scope = e,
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
									d(k, { label: "Calculate penalty from" }, {
										default: v(() => [d(D, {
											modelValue: m.overdue_penalty_basis,
											"onUpdate:modelValue": t[31] ||= (e) => m.overdue_penalty_basis = e,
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
									})
								]),
								_: 1
							})) : g("", !0)])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[67] ||= [u("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
						default: v(() => [u("div", Er, [
							d(k, { label: "Payment Plan reference format" }, {
								default: v(() => [d(A, {
									modelValue: m.payment_plan_reference_format,
									"onUpdate:modelValue": t[32] ||= (e) => m.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(k, { label: "Installment invoice reference format" }, {
								default: v(() => [d(A, {
									modelValue: m.installment_invoice_reference_format,
									"onUpdate:modelValue": t[33] ||= (e) => m.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(k, { label: "Generated invoice item name" }, {
								default: v(() => [d(N, {
									modelValue: m.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[34] ||= (e) => m.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(j, null, {
								default: v(() => [
									d(k, { label: "Template source" }, {
										default: v(() => [d(D, {
											modelValue: m.generated_invoice_template_source,
											"onUpdate:modelValue": t[35] ||= (e) => m.generated_invoice_template_source = e,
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
											"onUpdate:modelValue": t[36] ||= (e) => m.generated_invoice_attachment = e,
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
											"onUpdate:modelValue": t[37] ||= (e) => m.generate_invoices_before_due_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									})
								]),
								_: 1
							}),
							u("div", Dr, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), d(r, {
								modelValue: m.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[38] ||= (e) => m.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", Or, [t[69] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Email generated invoices"), u("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), d(r, {
								modelValue: m.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[39] ||= (e) => m.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d(k, { label: "Generated invoice notes" }, {
								default: v(() => [d(N, {
									modelValue: m.generated_invoice_notes_template,
									"onUpdate:modelValue": t[40] ||= (e) => m.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", kr, [u("div", Ar, [t[70] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
								modelValue: m.notify_before_installment_due,
								"onUpdate:modelValue": t[41] ||= (e) => m.notify_before_installment_due = e
							}, null, 8, ["modelValue"])]), m.notify_before_installment_due ? (c(), y(j, { key: 0 }, {
								default: v(() => [
									d(k, { label: "Days before due date" }, {
										default: v(() => [d(A, {
											modelValue: m.notify_before_installment_due_days,
											"onUpdate:modelValue": t[42] ||= (e) => m.notify_before_installment_due_days = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(k, { label: "Recipients" }, {
										default: v(() => [u("div", jr, [d(M, {
											"model-value": m.notify_before_installment_due_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[43] ||= (e) => w(m.notify_before_installment_due_recipients, "customer")
										}, null, 8, ["model-value"]), d(M, {
											"model-value": m.notify_before_installment_due_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[44] ||= (e) => w(m.notify_before_installment_due_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}),
									d(k, { label: "Channels" }, {
										default: v(() => [u("div", Mr, [d(M, {
											"model-value": m.notify_before_installment_due_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[45] ||= (e) => w(m.notify_before_installment_due_channels, "email")
										}, null, 8, ["model-value"]), d(M, {
											"model-value": m.notify_before_installment_due_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[46] ||= (e) => w(m.notify_before_installment_due_channels, "in_app")
										}, null, 8, ["model-value"])])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0)]),
							u("div", Nr, [u("div", Pr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), d(r, {
								modelValue: m.notify_when_installment_invoice_generated,
								"onUpdate:modelValue": t[47] ||= (e) => m.notify_when_installment_invoice_generated = e
							}, null, 8, ["modelValue"])]), m.notify_when_installment_invoice_generated ? (c(), y(j, { key: 0 }, {
								default: v(() => [d(k, { label: "Recipients" }, {
									default: v(() => [u("div", Fr, [d(M, {
										"model-value": m.notify_when_installment_invoice_generated_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[48] ||= (e) => w(m.notify_when_installment_invoice_generated_recipients, "customer")
									}, null, 8, ["model-value"]), d(M, {
										"model-value": m.notify_when_installment_invoice_generated_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[49] ||= (e) => w(m.notify_when_installment_invoice_generated_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}), d(k, { label: "Channels" }, {
									default: v(() => [u("div", Ir, [d(M, {
										"model-value": m.notify_when_installment_invoice_generated_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[50] ||= (e) => w(m.notify_when_installment_invoice_generated_channels, "email")
									}, null, 8, ["model-value"]), d(M, {
										"model-value": m.notify_when_installment_invoice_generated_channels.includes("in_app"),
										label: "In-app",
										"onUpdate:modelValue": t[51] ||= (e) => w(m.notify_when_installment_invoice_generated_channels, "in_app")
									}, null, 8, ["model-value"])])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0)])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[72] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
						default: v(() => [u("div", Lr, [
							u("div", Rr, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: m.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[52] ||= (e) => m.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", zr, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), d(r, {
								modelValue: m.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[53] ||= (e) => m.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", Br, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), u("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), d(r, {
								modelValue: m.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[54] ||= (e) => m.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", Vr, [t[76] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), u("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), d(r, {
								modelValue: m.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[55] ||= (e) => m.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])]),
							u("div", Hr, [t[77] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), d(r, {
								modelValue: m.allow_editing_active_plans,
								"onUpdate:modelValue": t[56] ||= (e) => m.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", Ur, [t[78] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), d(r, {
								modelValue: m.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[57] ||= (e) => m.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", Wr, [d(P, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[79] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function Kr(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(Gr),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(cr),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(ot),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(yn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(Zn),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var qr = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Jr = { class: "flex flex-wrap items-start justify-between gap-3" }, Yr = { class: "text-base font-semibold text-heading" }, Xr = { class: "mt-1 text-sm text-subtle" }, Zr = {
	key: 1,
	class: "text-right text-sm"
}, Qr = { class: "font-semibold text-heading" }, $r = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, ei = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, ti = { class: "font-semibold text-heading" }, ni = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, ri = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, ii = { class: "flex flex-wrap items-center justify-between gap-3" }, ai = { class: "flex flex-wrap items-center gap-5" }, oi = { class: "mt-4" }, si = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, ci = {
	key: 1,
	class: "space-y-3"
}, li = { class: "grid gap-3 md:grid-cols-3" }, ui = { class: "overflow-x-auto rounded-lg border border-line-default" }, di = { class: "min-w-full divide-y divide-line-light text-sm" }, fi = { class: "divide-y divide-line-light" }, pi = { class: "w-12 px-3 py-2 text-body" }, mi = { class: "min-w-44 px-3 py-2" }, hi = { class: "min-w-44 px-3 py-2" }, gi = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, _i = { class: "ms-2 font-semibold text-heading" }, vi = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, yi = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, bi = { class: "grid gap-2 text-sm sm:grid-cols-3" }, xi = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Si = { class: "font-semibold text-heading" }, Ci = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, wi = { class: "font-semibold text-heading" }, Ti = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Ei = { class: "text-subtle" }, Di = { class: "font-semibold text-heading" }, Oi = /* @__PURE__ */ s({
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
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), k = t(() => Math.max(0, Math.round(n.context.total()))), F = t(() => Math.min(k.value, U(r.downPaymentAmount))), I = t(() => C.value / 100), L = t(() => Math.max(0, k.value - F.value)), R = t(() => r.interestType === "percentage" ? Math.round(L.value * W(r.interestRate) / 100) : r.interestType === "fixed" ? U(r.interestAmount) : 0), z = t(() => L.value + R.value), ee = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), B = t(() => r.manualInstallments.reduce((e, t) => e + U(t.amount), 0)), V = t(() => z.value - B.value), H = t(() => n.context.currency());
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function W(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function K(e) {
			return re(e, H.value);
		}
		function q() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function J(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function Y(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), J(t));
		}
		function X() {
			let e = q(), t = Math.floor(z.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? z.value - n : t;
				r.amount = String(Math.max(0, a) / 100), n += a;
			});
		}
		function te(e = !1, t = !0) {
			let n = q();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: Y(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = Y(t);
			}), t && X();
		}
		function ne(e) {
			let t = U(r.manualInstallments[e]?.amount ?? 0), n = B.value - t;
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
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || C.value > 0) && (r.downPaymentAmount = String(I.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), C = _("BaseRadio");
			return O.value && (e.showToggle || w(r).enabled) ? (c(), l("section", qr, [u("div", Jr, [u("div", null, [u("h2", Yr, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", Xr, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", Zr, [n[15] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", Qr, p(K(k.value)), 1)]))]), w(r).enabled ? (c(), l("div", $r, [
				e.showToggle ? (c(), l("div", ei, [n[16] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", ti, p(K(k.value)), 1)])) : g("", !0),
				u("div", ni, [
					d(o, { label: "Additional down payment" }, {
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
				u("div", ri, [u("div", ii, [n[17] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", ai, [D.value.includes("automatic") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", oi, [w(r).scheduleType === "automatic" ? (c(), l("div", si, [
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
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", ci, [
					u("div", li, [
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
					u("div", ui, [u("table", di, [n[18] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", fi, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", pi, p(t + 1), 1),
						u("td", mi, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", hi, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: "0.01",
							max: ne(t),
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"max"
						])])
					]))), 128))])])]),
					u("div", gi, [u("div", null, [n[19] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", _i, p(K(B.value)), 1)]), u("div", null, [n[20] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", V.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(K(Math.abs(V.value))), 3)])]),
					V.value > 0 ? (c(), l("p", vi, " Manual installment amounts must allocate the full financed total. ")) : V.value < 0 ? (c(), l("p", yi, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", bi, [
					u("div", xi, [n[21] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", Si, p(K(L.value)), 1)]),
					u("div", Ci, [n[22] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", wi, p(K(R.value)), 1)]),
					u("div", Ti, [u("div", Ei, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", Di, p(K(w(r).scheduleType === "automatic" ? ee.value : B.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), ki = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, Ai = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", ki, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), ji = /* @__PURE__ */ s({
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
}), Mi = { class: "flex flex-wrap items-center justify-between gap-3" }, Ni = { class: "divide-y divide-line-light" }, Pi = { class: "mt-1 text-xs text-muted" }, Fi = { class: "flex items-center gap-2" }, Ii = /* @__PURE__ */ s({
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
				o.value = (await G.byInvoice(e)).data, s.value = !0;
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
				header: v(() => [u("div", Mi, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", Ni, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [d(r, {
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [f(p(e.reference), 1)]),
					_: 2
				}, 1032, ["to"]), u("div", Pi, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1)]), u("div", Fi, [d(i, {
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
}), Li = /* @__PURE__ */ s({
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
function Ri(e) {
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
		component: Li
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: ji
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: Ai
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: Oi,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await G.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), zi(A.downPaymentAmount)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(Bi(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? zi(A.interestAmount) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: zi(e.amount)
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", Vi(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: Ii,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function zi(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function Bi(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function Vi(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), G.setClient(n.client), Kr(n), Ri(n), G.getSettings().then(M).catch(() => void 0);
});
//#endregion
