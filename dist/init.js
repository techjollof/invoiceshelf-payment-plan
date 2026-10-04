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
}, K = n([]), q = n(null), te = n(null), J = n(!1), Y = n(null), ne = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function re() {
	let e = t(() => K.value);
	async function n(e = {}) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.list(e);
			K.value = t.data, t.meta && (ne.value = t.meta);
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			J.value = !1;
		}
	}
	async function i(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.get(e);
			return q.value = t, t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function a(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.create(e);
			return K.value.unshift(t), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function o(e, t) {
		J.value = !0, Y.value = null;
		try {
			let n = await G.update(e, t), r = K.value.findIndex((t) => t.id === e);
			return r !== -1 && (K.value[r] = n), q.value?.id === e && (q.value = n), n;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function s(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.confirm(e), n = K.value.findIndex((t) => t.id === e);
			return n !== -1 && (K.value[n] = t), q.value?.id === e && (q.value = t), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function c(e) {
		J.value = !0, Y.value = null;
		try {
			await G.cancel(e);
			let t = K.value.findIndex((t) => t.id === e);
			t !== -1 && (K.value[t].status = "cancelled"), q.value?.id === e && (q.value.status = "cancelled");
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function l(e) {
		J.value = !0, Y.value = null;
		try {
			await G.delete(e), K.value = K.value.filter((t) => t.id !== e), q.value?.id === e && (q.value = null);
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function u(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.getProgress(e);
			return te.value = t, t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			J.value = !1;
		}
	}
	async function d(e, t) {
		J.value = !0, Y.value = null;
		try {
			let n = await G.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			J.value = !1;
		}
	}
	async function f(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await G.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			J.value = !1;
		}
	}
	function p(e) {
		let t = K.value.findIndex((t) => t.id === e.id);
		t !== -1 && (K.value[t] = e), q.value = e;
	}
	async function m(e, t) {
		J.value = !0, Y.value = null;
		try {
			p(await G.deleteInstallment(e, t));
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			J.value = !1;
		}
	}
	async function h(e, t, n) {
		J.value = !0, Y.value = null;
		try {
			p(await G.mergeInstallments(e, t, n));
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			J.value = !1;
		}
	}
	async function g(e, t, n) {
		J.value = !0, Y.value = null;
		try {
			p(await G.splitInstallment(e, t, n));
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			J.value = !1;
		}
	}
	async function _(e, t) {
		J.value = !0, Y.value = null;
		try {
			p(await G.rescheduleInstallments(e, t));
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			J.value = !1;
		}
	}
	async function v(e) {
		J.value = !0, Y.value = null;
		try {
			p(await G.recalculateSchedule(e));
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			J.value = !1;
		}
	}
	function y() {
		q.value = null, te.value = null;
	}
	function b() {
		Y.value = null;
	}
	return r({
		plans: K,
		currentPlan: q,
		progress: te,
		loading: J,
		error: Y,
		pagination: ne,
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
function X(e) {
	return Math.max(0, Math.trunc(e?.precision ?? 2));
}
function ie(e) {
	return 10 ** X(e);
}
function Z(e, t) {
	let n = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(n) ? Math.round(n * ie(t)) : 0;
}
function Q(e, t) {
	return (e / ie(t)).toFixed(X(t));
}
function $(e) {
	let t = X(e);
	return t === 0 ? "1" : `0.${"0".repeat(t - 1)}1`;
}
function ae(e, t) {
	let n = X(t), r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = Q(e, t).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var oe = { class: "flex flex-wrap items-center justify-between gap-4" }, se = { class: "text-lg font-medium text-heading" }, ce = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, le = { class: "space-y-6" }, ue = {
	key: 0,
	class: "space-y-4"
}, de = {
	key: 1,
	class: "space-y-4"
}, fe = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, pe = { class: "flex items-center justify-between gap-3" }, me = { class: "flex items-center justify-between gap-3" }, he = { class: "flex items-center justify-between gap-3" }, ge = {
	key: 2,
	class: "space-y-4"
}, _e = { class: "space-y-3" }, ve = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, ye = { class: "flex justify-between" }, be = { class: "flex justify-between" }, xe = { class: "flex justify-between border-t border-line-default pt-2" }, Se = {
	key: 3,
	class: "space-y-4"
}, Ce = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, we = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, Te = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Ee = { class: "overflow-x-auto rounded-lg border border-line-default" }, De = { class: "min-w-full divide-y divide-line-default" }, Oe = { class: "divide-y divide-line-light" }, ke = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, Ae = { class: "px-4 py-3" }, je = { class: "px-4 py-3" }, Me = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Ne = { class: "flex justify-between" }, Pe = { class: "flex justify-between" }, Fe = { class: "flex justify-between" }, Ie = {
	key: 0,
	class: "text-alert-error-text"
}, Le = {
	key: 1,
	class: "text-alert-warning-text"
}, Re = {
	key: 4,
	class: "space-y-4"
}, ze = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Be = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ve = { class: "font-medium text-heading" }, He = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ue = { class: "font-medium text-heading" }, We = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ge = { class: "font-medium text-heading" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ye = { class: "font-medium text-heading" }, Xe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ze = { class: "font-medium text-heading" }, Qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, $e = { class: "font-medium text-heading" }, et = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, tt = { class: "font-semibold text-primary-500" }, nt = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, rt = { class: "font-medium text-heading" }, it = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, at = { class: "font-medium capitalize text-heading" }, ot = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, st = { class: "font-medium text-heading" }, ct = { class: "flex flex-wrap items-center justify-between gap-3" }, lt = { key: 1 }, ut = { class: "flex gap-3" }, dt = 5, ft = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = re(), S = t(() => {
			let e = Number(s.value.query.invoice);
			return Number.isInteger(e) && e > 0 ? e : null;
		}), C = n(!1), T = n(null), E = n(1), D = r({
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
			first_due_date: Dt()
		}), O = n(null), k = n(null), A = n([]), j = n(null), N = [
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
		], F = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], I = t(() => {
			let e = j.value?.allowed_frequencies;
			return e?.length ? N.filter((t) => e.includes(t.id)) : N;
		}), z = t(() => {
			let e = j.value?.allowed_invoice_relationship_modes;
			return e?.length ? F.filter((t) => e.includes(t.id)) : F;
		}), ee = t(() => j.value?.allowed_schedule_modes ?? ["automatic", "manual"]), B = t(() => j.value?.maximum_installment_count ?? 36), V = t(() => j.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), H = t(() => j.value?.maximum_interest_percentage ?? 100), U = t(() => {
			let e = j.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(D.original_amount * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, J.value) : 0;
		}), W = t(() => wt(D.installment_count)), K = t(() => Z(D.down_payment_amount, J.value)), q = t(() => Math.max(0, D.original_amount - (O.value?.due_amount ?? 0))), te = t(() => q.value > 0), J = t(() => O.value?.currency ?? O.value?.customer?.currency ?? null), Y = t(() => O.value?.due_amount ?? 0), ne = t(() => D.interest_type === "percentage" ? Math.round(Y.value * Number(D.interest_rate || 0) / 100) : D.interest_type === "fixed" ? Z(D.interest_amount, J.value) : 0), X = t(() => Y.value + ne.value), ie = t(() => A.value.reduce((e, t) => e + Z(t.amount, J.value), 0)), ft = t(() => X.value - ie.value);
		function pt(e) {
			return `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${Tt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`;
		}
		async function mt(e) {
			let t = (await G.searchEligibleInvoices(e)).data.map((e) => ({
				...e,
				label: pt(e)
			}));
			return O.value && !t.some((e) => e.id === O.value?.id) && t.unshift({
				...O.value,
				label: pt(O.value)
			}), t;
		}
		async function ht(e) {
			if (!e) {
				D.original_invoice_id = null, O.value = null, k.value = null;
				return;
			}
			D.original_invoice_id = e.id, O.value = e, k.value = {
				...e,
				label: pt(e)
			}, D.original_amount = e.total, D.reference = "", D.down_payment_amount = Q((e.already_paid_amount ?? Math.max(0, e.total - e.due_amount)) > 0 ? 0 : U.value, J.value), D.first_due_date = P(j.value, e.invoice_date, e.due_date), D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}
		function gt() {
			return D.original_invoice_id !== null;
		}
		function _t() {
			let e = Z(D.down_payment_amount, J.value);
			return q.value + e >= U.value && e >= 0 && e <= Y.value;
		}
		function vt() {
			return V.value.includes(D.interest_type) ? D.interest_type === "percentage" ? Number(D.interest_rate) >= 0 && Number(D.interest_rate) <= H.value : D.interest_type !== "fixed" || Z(D.interest_amount, J.value) >= 0 : !1;
		}
		function yt() {
			return X.value <= 0 ? !0 : D.schedule_type === "automatic" ? W.value > 0 && W.value <= B.value && !!D.first_due_date && (K.value === 0 || K.value === X.value && W.value === 1 || K.value < X.value && W.value > 1) : W.value > 0 && W.value <= B.value && A.value.length === W.value && A.value.every((e) => e.due_date && Z(e.amount, J.value) > 0) && ie.value === X.value && (K.value === 0 || Z(A.value[0]?.amount || 0, J.value) === K.value);
		}
		function bt() {
			return gt() && _t() && vt() && yt();
		}
		function xt() {
			E.value < dt && E.value++;
		}
		function St() {
			E.value > 1 && E.value--;
		}
		async function Ct() {
			if (!bt()) {
				T.value = "Please complete all required fields";
				return;
			}
			C.value = !0, T.value = null;
			try {
				let e = D.schedule_type === "manual" && A.value[0]?.due_date || D.first_due_date, t = {
					original_invoice_id: D.original_invoice_id,
					down_payment_amount: Z(D.down_payment_amount, J.value),
					interest_type: D.interest_type,
					interest_rate: D.interest_type === "percentage" ? Math.round(Number(D.interest_rate || 0) * 100) : 0,
					interest_amount: D.interest_type === "fixed" ? Z(D.interest_amount, J.value) : 0,
					schedule_type: D.schedule_type,
					invoice_generation_mode: D.invoice_generation_mode,
					installment_count: W.value,
					frequency: D.frequency,
					first_due_date: e,
					installments: D.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: Z(e.amount, J.value)
					})) : void 0
				}, n = await h.createPlan(t);
				o.push(`/admin/modules/payment-plan/${n.id}`);
			} catch (e) {
				T.value = e.response?.data?.message || "Failed to create payment plan";
			} finally {
				C.value = !1;
			}
		}
		function wt(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function Tt(e, t) {
			return ae(e, t ?? O.value?.currency ?? O.value?.customer?.currency);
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
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), Et(t);
		}
		function kt() {
			let e = W.value;
			if (e === 0) return;
			let t = K.value, n = t > 0 ? e - 1 : e, r = X.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			A.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? X.value - a : i;
				n.amount = Q(o, J.value), r === 0 && t > 0 || (a += o);
			});
		}
		function At(e = !1) {
			let t = W.value;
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
			let t = Z(A.value[e]?.amount || 0, J.value), n = ie.value - t;
			return Q(Math.max(0, X.value - n), J.value);
		}
		return a(async () => {
			let e = G.getSettings(), t = S.value === null ? null : G.getEligibleInvoice(S.value);
			try {
				j.value = await e, M(j.value), D.schedule_type = j.value.default_schedule_mode, D.invoice_generation_mode = j.value.default_invoice_relationship, D.frequency = j.value.default_frequency, D.interest_type = j.value.default_interest_type, D.installment_count = Math.min(j.value.default_installment_count, j.value.maximum_installment_count), D.first_due_date = P(j.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			if (t !== null) try {
				await ht(await t);
			} catch (e) {
				T.value = e.response?.data?.message || "The selected invoice cannot be used for a payment plan";
			}
		}), i(() => D.schedule_type, (e, t) => {
			e !== "manual" || t === "manual" || At(j.value?.auto_distribute_manual_installments === !0);
		}), i(() => D.installment_count, () => {
			D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}), i(X, () => {
			D.schedule_type === "manual" && At(j.value?.auto_distribute_manual_installments === !0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseMultiselect"), s = _("BaseInputGroup"), h = _("BaseInput"), j = _("BaseInputGrid"), M = _("BaseFormatMoney"), N = _("BaseRadio"), P = _("BaseSelectInput"), F = _("BaseButton"), L = _("BaseCard"), R = _("BasePage");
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
					T.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [T.value]
					}, null, 8, ["errors"])) : g("", !0),
					d(L, { class: "mt-5 w-full" }, {
						header: v(() => [u("div", oe, [u("h2", se, " Step " + p(E.value) + " of " + p(dt), 1), u("div", ce, [(c(), l(x, null, b(dt, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= E.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < dt ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < E.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", ct, [E.value > 1 ? (c(), y(F, {
							key: 0,
							variant: "white",
							disabled: C.value,
							onClick: St
						}, {
							default: v(() => [...t[46] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", lt)), u("div", ut, [E.value < dt ? (c(), y(F, {
							key: 0,
							variant: "primary",
							disabled: E.value === 1 && !gt() || E.value === 2 && !_t() || E.value === 3 && !vt() || E.value === 4 && !yt() || C.value,
							onClick: xt
						}, {
							default: v(() => [...t[47] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(F, {
							key: 1,
							variant: "primary",
							loading: C.value,
							disabled: !bt(),
							onClick: Ct
						}, {
							default: v(() => [...t[48] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", le, [
							E.value === 1 ? (c(), l("section", ue, [t[18] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1), d(s, {
								label: "Invoice",
								required: ""
							}, {
								default: v(() => [d(o, {
									modelValue: k.value,
									"onUpdate:modelValue": t[0] ||= (e) => k.value = e,
									"value-prop": "id",
									"track-by": "label",
									label: "label",
									object: "",
									"filter-results": !1,
									delay: 300,
									"resolve-on-load": S.value === null,
									searchable: "",
									options: mt,
									placeholder: "Select an invoice",
									onSelect: jt,
									onDeselect: t[1] ||= (e) => ht(null),
									onClear: t[2] ||= (e) => ht(null)
								}, null, 8, ["modelValue", "resolve-on-load"])]),
								_: 1
							})])) : g("", !0),
							E.value === 2 ? (c(), l("section", de, [
								t[22] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Source invoice balance"), u("p", { class: "mt-1 text-sm text-muted" }, "Payment plan installments settle the selected source invoice directly.")], -1),
								d(j, null, {
									default: v(() => [
										d(s, { label: "Original amount" }, {
											default: v(() => [d(h, {
												"model-value": Tt(D.original_amount),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, { label: "Already paid on source invoice" }, {
											default: v(() => [d(h, {
												"model-value": Tt(q.value),
												disabled: ""
											}, null, 8, ["model-value"])]),
											_: 1
										}),
										d(s, {
											label: "Additional down payment",
											required: !te.value || U.value > q.value
										}, {
											default: v(() => [d(h, {
												modelValue: D.down_payment_amount,
												"onUpdate:modelValue": t[3] ||= (e) => D.down_payment_amount = e,
												type: "number",
												min: "0",
												max: w(Q)(Y.value, J.value),
												step: w($)(J.value)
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
								u("div", fe, [
									u("div", pe, [t[19] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(M, {
										amount: q.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", me, [t[20] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(M, {
										amount: K.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", he, [t[21] ||= u("span", { class: "text-body" }, "Outstanding to finance", -1), d(M, {
										amount: Y.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							E.value === 3 ? (c(), l("section", ge, [
								t[26] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Principal is allocated to the source invoice. Interest is recorded as a linked payment-plan charge.")], -1),
								u("div", _e, [
									V.value.includes("none") ? (c(), y(N, {
										key: 0,
										id: "interest-none",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[4] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "none",
										label: "No interest"
									}, null, 8, ["modelValue"])) : g("", !0),
									V.value.includes("percentage") ? (c(), y(N, {
										key: 1,
										id: "interest-percentage",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0),
									D.interest_type === "percentage" ? (c(), y(s, {
										key: 2,
										label: "Interest rate (%)"
									}, {
										default: v(() => [d(h, {
											modelValue: D.interest_rate,
											"onUpdate:modelValue": t[6] ||= (e) => D.interest_rate = e,
											type: "number",
											min: "0",
											max: H.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0),
									V.value.includes("fixed") ? (c(), y(N, {
										key: 3,
										id: "interest-fixed",
										modelValue: D.interest_type,
										"onUpdate:modelValue": t[7] ||= (e) => D.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0),
									D.interest_type === "fixed" ? (c(), y(s, {
										key: 4,
										label: "Interest amount"
									}, {
										default: v(() => [d(h, {
											modelValue: D.interest_amount,
											"onUpdate:modelValue": t[8] ||= (e) => D.interest_amount = e,
											type: "number",
											min: "0",
											step: w($)(J.value)
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})) : g("", !0)
								]),
								u("div", ve, [
									u("div", ye, [t[23] ||= u("span", { class: "text-body" }, "Principal", -1), d(M, {
										amount: Y.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", be, [t[24] ||= u("span", { class: "text-body" }, "Interest", -1), d(M, {
										amount: ne.value,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", xe, [t[25] ||= u("span", { class: "font-medium text-heading" }, "Plan total", -1), d(M, {
										amount: X.value,
										currency: J.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])])
								])
							])) : g("", !0),
							E.value === 4 ? (c(), l("section", Se, [
								t[33] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								d(s, { label: "Invoice relationship" }, {
									default: v(() => [d(P, {
										modelValue: D.invoice_generation_mode,
										"onUpdate:modelValue": t[9] ||= (e) => D.invoice_generation_mode = e,
										options: z.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								ee.value.includes("automatic") ? (c(), y(N, {
									key: 0,
									id: "schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[10] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "automatic" ? (c(), l("div", Ce, [d(j, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(h, {
												modelValue: D.installment_count,
												"onUpdate:modelValue": t[11] ||= (e) => D.installment_count = e,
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
												modelValue: D.frequency,
												"onUpdate:modelValue": t[12] ||= (e) => D.frequency = e,
												options: I.value,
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
												modelValue: D.first_due_date,
												"onUpdate:modelValue": t[13] ||= (e) => D.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", we, [
									t[27] ||= f(" Approximate installment: ", -1),
									d(M, {
										amount: W.value > 0 ? Math.round(X.value / W.value) : 0,
										currency: J.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"]),
									t[28] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								ee.value.includes("manual") ? (c(), y(N, {
									key: 2,
									id: "schedule-manual",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[14] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "manual" ? (c(), l("div", Te, [
									d(j, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(h, {
													modelValue: D.installment_count,
													"onUpdate:modelValue": t[15] ||= (e) => D.installment_count = e,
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
													modelValue: D.frequency,
													"onUpdate:modelValue": t[16] ||= (e) => D.frequency = e,
													options: I.value,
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
													modelValue: D.first_due_date,
													"onUpdate:modelValue": t[17] ||= (e) => D.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Ee, [u("table", De, [t[29] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Oe, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", ke, p(t + 1), 1),
										u("td", Ae, [d(h, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", je, [d(h, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: w($)(J.value),
											max: Mt(t),
											step: w($)(J.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									u("div", Me, [
										u("div", Ne, [t[30] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(M, {
											amount: ie.value,
											currency: J.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Pe, [t[31] ||= u("span", { class: "text-body" }, "Financed total", -1), d(M, {
											amount: X.value,
											currency: J.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", Fe, [t[32] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(M, {
											amount: Math.max(0, ft.value),
											currency: J.value,
											class: m(["font-semibold", ft.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										ie.value > X.value ? (c(), l("p", Ie, " Manual schedule total cannot exceed the financed total. ")) : ie.value < X.value ? (c(), l("p", Le, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							E.value === 5 ? (c(), l("section", Re, [t[45] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", ze, [
								u("div", Be, [t[34] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Ve, p(O.value?.invoice_number), 1)]),
								u("div", He, [t[35] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Ue, p(O.value?.customer?.name || "Customer"), 1)]),
								u("div", We, [t[36] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", Ge, [d(M, {
									amount: D.original_amount,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Ke, [t[37] ||= u("dt", { class: "text-muted" }, "Already paid on source invoice", -1), u("dd", qe, [d(M, {
									amount: q.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Je, [t[38] ||= u("dt", { class: "text-muted" }, "Additional down payment", -1), u("dd", Ye, [d(M, {
									amount: K.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Xe, [t[39] ||= u("dt", { class: "text-muted" }, "Outstanding to finance", -1), u("dd", Ze, [d(M, {
									amount: Y.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", Qe, [t[40] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", $e, [d(M, {
									amount: ne.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", et, [t[41] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", tt, [d(M, {
									amount: X.value,
									currency: J.value
								}, null, 8, ["amount", "currency"])])]),
								u("div", nt, [t[42] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", rt, p(W.value), 1)]),
								u("div", it, [t[43] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", at, p(D.schedule_type) + " (" + p(D.frequency) + ") ", 1)]),
								u("div", ot, [t[44] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", st, p(D.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), pt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, mt = { class: "space-y-5 lg:col-span-2" }, ht = { class: "grid grid-cols-2 gap-5 md:grid-cols-5" }, gt = { class: "space-y-5" }, _t = { class: "mb-1 flex justify-between text-sm" }, vt = { class: "font-medium text-heading" }, yt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, bt = { class: "mt-1 text-xs text-muted" }, xt = { class: "mb-1 flex justify-between text-sm" }, St = { class: "font-medium text-heading" }, Ct = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, wt = { class: "mt-1 text-xs text-muted" }, Tt = { class: "flex flex-wrap items-center justify-between gap-3" }, Et = [
	"aria-label",
	"checked",
	"onChange"
], Dt = {
	key: 1,
	class: "text-muted"
}, Ot = {
	key: 0,
	class: "font-medium text-body"
}, kt = {
	key: 1,
	class: "text-muted"
}, At = {
	key: 0,
	class: "space-y-1"
}, jt = { key: 0 }, Mt = { key: 1 }, Nt = { key: 2 }, Pt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Ft = {
	key: 1,
	class: "text-muted"
}, It = {
	key: 1,
	class: "flex justify-end gap-2"
}, Lt = {
	key: 2,
	class: "text-sm text-muted"
}, Rt = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-3 text-sm text-body"
}, zt = { class: "text-muted" }, Bt = { class: "space-y-3" }, Vt = { key: 0 }, Ht = { key: 1 }, Ut = { key: 2 }, Wt = {
	key: 0,
	class: "text-xs text-alert-error-text"
}, Gt = { class: "space-y-5" }, Kt = { class: "divide-y divide-line-light" }, qt = { class: "flex justify-between gap-4 py-3 text-sm" }, Jt = { class: "flex justify-between gap-4 py-3 text-sm" }, Yt = { class: "capitalize text-body" }, Xt = { class: "flex justify-between gap-4 py-3 text-sm" }, Zt = { class: "text-body" }, Qt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, $t = { class: "capitalize text-body" }, en = { class: "flex justify-between gap-4 py-3 text-sm" }, tn = { class: "text-right text-body" }, nn = { class: "flex justify-between gap-4 py-3 text-sm" }, rn = { class: "text-muted" }, an = { class: "text-right" }, on = {
	key: 0,
	class: "block text-xs text-muted"
}, sn = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, cn = { class: "text-body" }, ln = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, un = { class: "text-body" }, dn = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, fn = { class: "text-body" }, pn = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, mn = { class: "text-body" }, hn = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, gn = { class: "text-body" }, _n = { class: "space-y-3" }, vn = { class: "font-medium text-heading" }, yn = { class: "text-xs text-muted" }, bn = {
	key: 0,
	class: "text-sm text-muted"
}, xn = { class: "space-y-4 p-4 md:p-6" }, Sn = { class: "text-sm text-muted" }, Cn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, wn = { class: "space-y-4 p-4 md:p-6" }, Tn = { class: "flex items-center text-sm font-medium text-heading" }, En = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, Dn = { class: "space-y-4 p-4 md:p-6" }, On = {
	key: 1,
	class: "text-sm text-muted"
}, kn = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, An = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, jn = {
	key: 1,
	class: "flex justify-center py-12"
}, Mn = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = re(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => o.value?.original_invoice?.currency ?? z()), C = t(() => r.progress), T = t(() => r.loading), E = t(() => o.value?.installments || []), D = t(() => o.value?.charges || []), O = t(() => D.value.filter((e) => e.installment_id === null)), k = t(() => o.value?.pending_penalty_drafts ?? {
			count: 0,
			amount: 0
		}), A = t(() => o.value?.actions), j = n([]), M = n(!1), N = n(!1), P = n(!1), F = n(""), I = n([]), B = n(null), V = n([]), H = n(null), U = t(() => C.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), W = t(() => C.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), G = t(() => E.value.filter((e) => j.value.includes(e.id) && !e.is_generated)), K = t(() => V.value.reduce((e, t) => e + Z(t.amount, s.value), 0)), q = t(() => B.value !== null && V.value.length >= 2 && V.value.every((e) => e.dueDate && Z(e.amount, s.value) > 0) && K.value === B.value.amount), te = [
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
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function ne(e) {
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
		function X(e) {
			return e.outstanding_amount > 0 ? "text-alert-error-text" : "text-alert-success-text";
		}
		function ie(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function ae(e, t) {
			j.value = t ? [...j.value, e] : j.value.filter((t) => t !== e);
		}
		function oe(e) {
			return A.value?.merge_installments === !0 && !e.is_generated;
		}
		function se(e) {
			return e.target.checked;
		}
		function ce(e) {
			return e.slice(0, 10);
		}
		function le(e) {
			return Q(e, s.value);
		}
		function ue() {
			M.value = !1, N.value = !1, P.value = !1, F.value = "", I.value = [], B.value = null, V.value = [], H.value = null;
		}
		async function de() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), j.value = [], ue();
		}
		async function fe() {
			await r.confirmPlan(i.value), await de();
		}
		async function pe() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await de());
		}
		async function me() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), L().push("/admin/modules/payment-plan"));
		}
		async function he(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function ge() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function _e(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function ve() {
			G.value.length < 2 || (F.value = G.value.map((e) => ce(e.due_date)).sort().pop() ?? "", H.value = null, M.value = !0);
		}
		async function ye() {
			if (!(G.value.length < 2)) try {
				await r.mergeInstallments(i.value, G.value.map((e) => e.id), F.value || void 0), await r.fetchProgress(i.value), j.value = [], ue();
			} catch {
				H.value = r.error || "Failed to merge installments";
			}
		}
		function be() {
			G.value.length < 1 || (I.value = G.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: ce(e.due_date)
			})), H.value = null, N.value = !0);
		}
		async function xe() {
			if (!(!I.value.length || I.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, I.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), j.value = [], ue();
			} catch {
				H.value = r.error || "Failed to reschedule installments";
			}
		}
		function Se(e) {
			let t = Math.floor(e.amount / 2);
			B.value = e, V.value = [{
				dueDate: ce(e.due_date),
				amount: le(t)
			}, {
				dueDate: ce(e.due_date),
				amount: le(e.amount - t)
			}], H.value = null, P.value = !0;
		}
		function Ce() {
			B.value && V.value.push({
				dueDate: ce(B.value.due_date),
				amount: Q(0, s.value)
			});
		}
		function we(e) {
			V.value.length <= 2 || V.value.splice(e, 1);
		}
		async function Te() {
			if (!(!B.value || !q.value)) try {
				await r.splitInstallment(i.value, B.value.id, V.value.map((e) => ({
					due_date: e.dueDate,
					amount: Z(e.amount, s.value)
				}))), await r.fetchProgress(i.value), ue();
			} catch {
				H.value = r.error || "Failed to split installment";
			}
		}
		async function Ee() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			Promise.all([ee(), de()]);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), C = _("router-link"), D = _("BasePageHeader"), L = _("BaseErrorAlert"), R = _("BaseFormatMoney"), z = _("BaseCard"), ee = _("BaseTable"), re = _("BaseInput"), Z = _("BaseInputGroup"), Q = _("BaseModal"), ce = _("BaseIcon"), le = _("BaseSpinner"), de = _("BasePage");
			return c(), y(de, null, {
				default: v(() => [
					o.value ? (c(), l(x, { key: 0 }, [
						d(D, { title: o.value.reference }, {
							actions: v(() => [
								A.value?.confirm ? (c(), y(a, {
									key: 0,
									variant: "primary",
									loading: T.value,
									onClick: fe
								}, {
									default: v(() => [...t[1] ||= [f(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								A.value?.generate_invoice ? (c(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: T.value,
									onClick: ge
								}, {
									default: v(() => [...t[2] ||= [f(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								A.value?.merge_installments ? (c(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: G.value.length < 2 || T.value,
									onClick: ve
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: G.value.length < 1 || T.value,
									onClick: be
								}, {
									default: v(() => [...t[4] ||= [f(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.recalculate_schedule ? (c(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: T.value,
									onClick: Ee
								}, {
									default: v(() => [...t[5] ||= [f(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.cancel ? (c(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: T.value,
									onClick: pe
								}, {
									default: v(() => [...t[6] ||= [f(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.delete ? (c(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: T.value,
									onClick: me
								}, {
									default: v(() => [...t[7] ||= [f(" Delete Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								A.value?.edit ? (c(), y(C, {
									key: 7,
									to: `/admin/modules/payment-plan/${o.value.id}/edit`,
									class: "ml-3"
								}, {
									default: v(() => [d(a, {
										variant: "white",
										disabled: T.value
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
						u("div", pt, [u("div", mt, [
							d(z, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", ht, [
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
								default: v(() => [u("div", gt, [u("div", null, [
									u("div", _t, [t[16] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", vt, p(U.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", yt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, U.value.percentage)}%` })
									}, null, 4)]),
									u("p", bt, [
										d(R, {
											amount: U.value.paid,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[17] ||= f(" / ", -1),
										d(R, {
											amount: U.value.total,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[18] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", xt, [t[19] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", St, p(W.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", Ct, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, W.value.percentage)}%` })
									}, null, 4)]),
									u("p", wt, p(W.value.paid) + " / " + p(W.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(z, { "container-class": "p-0" }, {
								header: v(() => [u("div", Tt, [t[21] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), A.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: T.value,
									onClick: ge
								}, {
									default: v(() => [...t[20] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(ee, {
									data: E.value,
									columns: te,
									loading: T.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [oe(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: j.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => ae(e.data.id, se(t))
									}, null, 40, Et)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(J(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(R, {
										amount: e.data.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", ne(e.data.financial_status)]) }, p(Y(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(R, {
										amount: e.data.paid_amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(R, {
										amount: e.data.outstanding_amount,
										currency: s.value
									}, null, 8, ["amount", "currency"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(C, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", Dt, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", Ot, p(e.data.invoice_reference), 1)) : (c(), l("span", kt, "-"))]),
									"cell-charges": v(({ row: e }) => [e.data.charges.length ? (c(), l("div", At, [(c(!0), l(x, null, b(e.data.charges, (e) => (c(), l("div", {
										key: e.id,
										class: "text-sm"
									}, [
										d(C, {
											to: `/admin/invoices/${e.invoice_id}/view`,
											class: "font-medium text-primary-500 hover:text-primary-600"
										}, {
											default: v(() => [f(p(e.label), 1)]),
											_: 2
										}, 1032, ["to"]),
										u("div", { class: m(["text-xs", X(e)]) }, [d(R, {
											amount: e.amount,
											currency: s.value
										}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (c(), l("span", jt, " · Pending release")) : e.outstanding_amount > 0 ? (c(), l("span", Mt, [
											t[22] ||= f(" · ", -1),
											d(R, {
												amount: e.outstanding_amount,
												currency: s.value
											}, null, 8, ["amount", "currency"]),
											t[23] ||= f(" outstanding ", -1)
										])) : (c(), l("span", Nt, " · Paid"))], 2),
										e.delivery_failure_message ? (c(), l("div", Pt, " Delivery failed: " + p(e.delivery_failure_message), 1)) : g("", !0)
									]))), 128))])) : (c(), l("span", Ft, "-"))]),
									"cell-actions": v(({ row: e }) => [A.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: T.value,
										onClick: (t) => he(e.data)
									}, {
										default: v(() => [...t[24] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : A.value?.delete_installment && !e.data.is_generated ? (c(), l("div", It, [d(a, {
										size: "sm",
										variant: "white",
										disabled: T.value,
										onClick: (t) => Se(e.data)
									}, {
										default: v(() => [...t[25] ||= [f(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), d(a, {
										size: "sm",
										variant: "danger",
										disabled: T.value,
										onClick: (t) => _e(e.data)
									}, {
										default: v(() => [...t[26] ||= [f(" Delete ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"])])) : e.data.is_generated ? (c(), l("span", Lt, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							}),
							k.value.count > 0 ? (c(), l("div", Rt, [
								f(p(k.value.count) + " penalt" + p(k.value.count === 1 ? "y is" : "ies are") + " pending release ", 1),
								u("span", zt, [
									t[27] ||= f("(", -1),
									d(R, {
										amount: k.value.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"]),
									t[28] ||= f(")", -1)
								]),
								t[29] ||= f(". ", -1)
							])) : g("", !0),
							O.value.length ? (c(), y(z, {
								key: 1,
								class: "h-fit"
							}, {
								header: v(() => [...t[30] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan-level charges", -1)]]),
								default: v(() => [u("div", Bt, [(c(!0), l(x, null, b(O.value, (e) => (c(), l("div", {
									key: e.id,
									class: "text-sm"
								}, [
									d(C, {
										to: `/admin/invoices/${e.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.label), 1)]),
										_: 2
									}, 1032, ["to"]),
									u("div", { class: m(["text-xs", X(e)]) }, [d(R, {
										amount: e.amount,
										currency: s.value
									}, null, 8, ["amount", "currency"]), e.is_pending_draft ? (c(), l("span", Vt, " · Pending release")) : e.outstanding_amount > 0 ? (c(), l("span", Ht, [
										t[31] ||= f(" · ", -1),
										d(R, {
											amount: e.outstanding_amount,
											currency: s.value
										}, null, 8, ["amount", "currency"]),
										t[32] ||= f(" outstanding ", -1)
									])) : (c(), l("span", Ut, " · Paid"))], 2),
									e.delivery_failure_message ? (c(), l("div", Wt, " Delivery failed: " + p(e.delivery_failure_message), 1)) : g("", !0)
								]))), 128))])]),
								_: 1
							})) : g("", !0)
						]), u("div", Gt, [d(z, { class: "h-fit" }, {
							header: v(() => [...t[33] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", Kt, [
								u("div", qt, [t[34] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", ne(o.value.state)]) }, p(Y(o.value.state)), 3)])]),
								u("div", Jt, [t[35] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", Yt, p(o.value.schedule_type), 1)]),
								u("div", Xt, [t[36] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Zt, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", Qt, [t[37] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", $t, p(o.value.frequency), 1)])) : g("", !0),
								u("div", en, [t[38] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", tn, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", nn, [u("dt", rn, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", an, [d(C, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", on, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", sn, [t[39] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", cn, p(J(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", ln, [t[40] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", un, p(J(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", dn, [t[41] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", fn, p(J(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", pn, [t[42] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", mn, p(J(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", hn, [t[43] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", gn, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(R, {
									key: 0,
									amount: o.value.interest_amount,
									currency: s.value
								}, null, 8, ["amount", "currency"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(z, { class: "h-fit" }, {
							header: v(() => [...t[44] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", _n, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", vn, p(ie(e.action)), 1), u("div", yn, p(J(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", bn, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(Q, {
						show: M.value,
						closable: "",
						onClose: ue
					}, {
						header: v(() => [...t[45] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", Cn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: ue
						}, {
							default: v(() => [...t[46] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-merge-form",
							type: "submit",
							loading: T.value,
							disabled: G.value.length < 2
						}, {
							default: v(() => [...t[47] ||= [f("Merge", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-merge-form",
							onSubmit: S(ye, ["prevent"])
						}, [u("div", xn, [
							H.value ? (c(), y(L, {
								key: 0,
								errors: [H.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", Sn, " Combine " + p(G.value.length) + " selected draft installments into one. ", 1),
							d(Z, { label: "Merged due date" }, {
								default: v(() => [d(re, {
									modelValue: F.value,
									"onUpdate:modelValue": t[0] ||= (e) => F.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(Q, {
						show: N.value,
						closable: "",
						size: "lg",
						onClose: ue
					}, {
						header: v(() => [...t[48] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", En, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: ue
						}, {
							default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-reschedule-form",
							type: "submit",
							loading: T.value,
							disabled: !I.value.length || I.value.some((e) => !e.dueDate)
						}, {
							default: v(() => [...t[50] ||= [f(" Save schedule ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-reschedule-form",
							onSubmit: S(xe, ["prevent"])
						}, [u("div", wn, [H.value ? (c(), y(L, {
							key: 0,
							errors: [H.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(I.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", Tn, " Installment " + p(e.installmentNumber), 1), d(Z, { label: "Due date" }, {
							default: v(() => [d(re, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(Q, {
						show: P.value,
						closable: "",
						size: "lg",
						onClose: ue
					}, {
						header: v(() => [...t[51] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", An, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: ue
						}, {
							default: v(() => [...t[57] ||= [f("Cancel", -1)]]),
							_: 1
						}), d(a, {
							form: "payment-plan-split-form",
							type: "submit",
							loading: T.value,
							disabled: !q.value
						}, {
							default: v(() => [...t[58] ||= [f("Split", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"])])]),
						default: v(() => [u("form", {
							id: "payment-plan-split-form",
							onSubmit: S(Te, ["prevent"])
						}, [u("div", Dn, [
							H.value ? (c(), y(L, {
								key: 0,
								errors: [H.value]
							}, null, 8, ["errors"])) : g("", !0),
							B.value ? (c(), l("p", On, [
								t[52] ||= f(" Replacement amounts must equal ", -1),
								d(R, {
									amount: B.value.amount,
									currency: s.value
								}, null, 8, ["amount", "currency"]),
								t[53] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(V.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d(Z, { label: "Due date" }, {
									default: v(() => [d(re, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(Z, { label: "Amount" }, {
									default: v(() => [d(re, {
										modelValue: e.amount,
										"onUpdate:modelValue": (t) => e.amount = t,
										type: "number",
										min: w($)(s.value),
										step: w($)(s.value)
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
									disabled: V.value.length <= 2,
									onClick: (e) => we(n)
								}, {
									left: v((e) => [d(ce, {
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
								onClick: Ce
							}, {
								left: v((e) => [d(ce, {
									name: "PlusIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[55] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", kn, [t[56] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(R, {
								amount: K.value,
								currency: s.value,
								class: m(["font-semibold", B.value && K.value !== B.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, [
								"amount",
								"currency",
								"class"
							])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && T.value ? (c(), l("div", jn, [d(le, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Nn = { class: "text-base font-semibold text-heading" }, Pn = { class: "font-normal text-muted" }, Fn = { class: "space-y-6" }, In = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Ln = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Rn = { class: "flex flex-wrap items-end gap-3" }, zn = { class: "flex flex-wrap items-end gap-3" }, Bn = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, Vn = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, Hn = { class: "grid gap-3 rounded-lg bg-surface-secondary p-4 text-sm sm:grid-cols-2" }, Un = { class: "flex items-center justify-between gap-3" }, Wn = { class: "flex items-center justify-between gap-3" }, Gn = { class: "flex items-center justify-between gap-3" }, Kn = { class: "flex items-center justify-between gap-3" }, qn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, Jn = { class: "flex items-center justify-between gap-3 sm:col-span-2" }, Yn = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Xn = { class: "overflow-x-auto rounded-lg border border-line-default" }, Zn = { class: "min-w-full divide-y divide-line-default" }, Qn = { class: "divide-y divide-line-light" }, $n = { class: "px-4 py-3 text-sm text-body" }, er = { class: "px-4 py-3" }, tr = { class: "px-4 py-3" }, nr = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, rr = { class: "flex justify-between" }, ir = { class: "flex justify-between" }, ar = { class: "flex justify-between" }, or = {
	key: 0,
	class: "text-alert-error-text"
}, sr = {
	key: 1,
	class: "text-alert-warning-text"
}, cr = { class: "flex justify-end gap-3" }, lr = {
	key: 2,
	class: "flex justify-center py-12"
}, ur = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = re(), S = t(() => Number(o.value.params.id)), C = n(null), T = n(!1), E = n(null), D = n(null), O = n(!0), k = n(!0), A = r({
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
			first_due_date: fe()
		}), j = n([]), N = t(() => ue(A.installment_count)), P = t(() => C.value?.already_paid_amount ?? 0), F = t(() => C.value?.original_invoice?.currency ?? z()), I = t(() => Z(A.down_payment_amount, F.value)), B = t(() => C.value?.plan_principal_amount ?? 0), V = t(() => A.interest_type === "percentage" ? Math.round(B.value * le(A.interest_rate) / 100) : A.interest_type === "fixed" ? Z(A.interest_amount, F.value) : 0), H = t(() => B.value + V.value), U = t(() => j.value.reduce((e, t) => e + Z(t.amount, F.value), 0)), W = t(() => H.value - U.value), K = t(() => {
			let e = N.value - (I.value > 0 ? 1 : 0), t = H.value - I.value;
			return e > 0 ? Math.round(t / e) : 0;
		}), q = [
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
		], te = [{
			id: "child",
			label: "Child invoice of parent"
		}, {
			id: "independent",
			label: "Independent invoice"
		}], J = t(() => {
			let e = D.value?.allowed_frequencies ?? q.map((e) => e.id);
			return q.filter((t) => e.includes(t.id) || t.id === A.frequency);
		}), Y = t(() => {
			let e = D.value?.allowed_invoice_relationship_modes ?? te.map((e) => e.id);
			return te.filter((t) => e.includes(t.id) || t.id === A.invoice_generation_mode);
		}), ne = t(() => D.value?.allowed_schedule_modes ?? ["automatic", "manual"]), X = t(() => D.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), ie = t(() => Math.max(D.value?.maximum_interest_percentage ?? 100, A.interest_type === "percentage" ? le(A.interest_rate) : 0)), oe = t(() => Math.max(D.value?.maximum_installment_count ?? 36, ue(A.installment_count)));
		async function se() {
			T.value = !0, E.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (A.reference = e.reference, A.original_amount = e.original_amount, A.down_payment_amount = Q(e.down_payment_amount, F.value), A.interest_type = e.interest_type, A.interest_rate = String(e.interest_rate / 100), A.interest_amount = Q(e.interest_amount, F.value), A.schedule_type = e.schedule_type, A.invoice_generation_mode = e.invoice_generation_mode, A.installment_count = e.installment_count, A.frequency = e.frequency || "monthly", A.first_due_date = e.first_due_date || fe(), j.value = (e.installments || []).map((e) => ({
					due_date: e.due_date,
					amount: Q(e.amount, F.value)
				})), k.value = !0);
			} catch (e) {
				E.value = e.response?.data?.message || "Failed to load payment plan";
			} finally {
				O.value = !1, T.value = !1;
			}
		}
		function ce(e) {
			return ae(e, F.value);
		}
		function le(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function ue(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function de(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function fe() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), de(e);
		}
		function pe(e) {
			let t = /* @__PURE__ */ new Date(`${A.first_due_date}T00:00:00`);
			return A.frequency === "weekly" && t.setDate(t.getDate() + e * 7), A.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), A.frequency === "monthly" && t.setMonth(t.getMonth() + e), A.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), de(t);
		}
		function me(e) {
			let t = Z(j.value[e]?.amount || 0, F.value), n = U.value - t;
			return Q(Math.max(0, H.value - n), F.value);
		}
		function he() {
			let e = N.value;
			if (e === 0) return;
			let t = Math.min(I.value, H.value), n = t > 0 ? e - 1 : e, r = H.value - t, i = n > 0 ? Math.floor(r / n) : 0, a = t;
			j.value.forEach((n, r) => {
				let o = r === 0 && t > 0 ? t : r === e - 1 ? H.value - a : i;
				n.amount = Q(o, F.value), r === 0 && t > 0 || (a += o);
			});
		}
		function ge(e = !1, t = !1) {
			let n = N.value;
			for (; j.value.length < n;) j.value.push({
				due_date: pe(j.value.length),
				amount: "0"
			});
			j.value.splice(n), t && j.value.forEach((e, t) => {
				e.due_date = pe(t);
			}), e && he();
		}
		function _e() {
			O.value || (k.value = !1);
		}
		async function ve() {
			if (C.value) {
				T.value = !0, E.value = null;
				try {
					let e = A.schedule_type === "manual" && j.value[0]?.due_date || A.first_due_date;
					await h.updatePlan(S.value, {
						reference: A.reference,
						down_payment_amount: Z(A.down_payment_amount, F.value),
						interest_type: A.interest_type,
						interest_rate: A.interest_type === "percentage" ? Math.round(le(A.interest_rate) * 100) : 0,
						interest_amount: A.interest_type === "fixed" ? Z(A.interest_amount, F.value) : 0,
						schedule_type: A.schedule_type,
						invoice_generation_mode: A.invoice_generation_mode,
						installment_count: N.value,
						frequency: A.frequency,
						first_due_date: e,
						installments: A.schedule_type === "manual" ? j.value.map((e) => ({
							due_date: e.due_date,
							amount: Z(e.amount, F.value)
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
			await Promise.all([ee(), se()]);
		}), i(() => [A.schedule_type, A.installment_count], ([e, t]) => {
			O.value || e !== "manual" || (k.value = !0, A.installment_count = ue(t), ge(!0, !0));
		}), i(() => [A.frequency, A.first_due_date], () => {
			O.value || A.schedule_type !== "manual" || ge(k.value, !0);
		}), i(() => [
			A.down_payment_amount,
			A.interest_type,
			A.interest_rate,
			A.interest_amount,
			H.value
		], () => {
			O.value || A.schedule_type !== "manual" || !k.value || ge(!0);
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseInput"), s = _("BaseInputGroup"), h = _("BaseInputGrid"), D = _("BaseRadio"), O = _("BaseSelectInput"), k = _("BaseFormatMoney"), M = _("BaseButton"), N = _("router-link"), L = _("BaseCard"), R = _("BaseSpinner"), z = _("BasePage");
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
					E.value ? (c(), y(a, {
						key: 0,
						class: "mt-5",
						errors: [E.value]
					}, null, 8, ["errors"])) : g("", !0),
					C.value ? (c(), y(L, {
						key: 1,
						class: "mt-5"
					}, {
						header: v(() => [u("h2", Nn, [f(p(C.value.reference) + " ", 1), u("span", Pn, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", cr, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[28] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: T.value,
							onClick: ve
						}, {
							default: v(() => [...t[29] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Fn, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", In, " This plan cannot be modified because its state or financial history is locked. ")),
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
											"model-value": ce(A.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}),
									d(s, { label: "Already paid on source invoice" }, {
										default: v(() => [d(o, {
											"model-value": ce(P.value),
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
											max: w(Q)(B.value, F.value),
											step: w($)(F.value)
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
							C.value.actions.edit ? (c(), l("section", Ln, [
								t[16] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								X.value.includes("none") ? (c(), y(D, {
									key: 0,
									id: "edit-interest-none",
									modelValue: A.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => A.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", Rn, [X.value.includes("percentage") ? (c(), y(D, {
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
										max: ie.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", zn, [X.value.includes("fixed") ? (c(), y(D, {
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
										step: w($)(F.value)
									}, null, 8, ["modelValue", "step"])]),
									_: 1
								})) : g("", !0)])
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", Bn, [
								t[27] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								d(s, { label: "Invoice relationship" }, {
									default: v(() => [d(O, {
										modelValue: A.invoice_generation_mode,
										"onUpdate:modelValue": t[7] ||= (e) => A.invoice_generation_mode = e,
										options: Y.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								ne.value.includes("automatic") ? (c(), y(D, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[8] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								A.schedule_type === "automatic" ? (c(), l("div", Vn, [d(h, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: A.installment_count,
												"onUpdate:modelValue": t[9] ||= (e) => A.installment_count = e,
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
											default: v(() => [d(O, {
												modelValue: A.frequency,
												"onUpdate:modelValue": t[10] ||= (e) => A.frequency = e,
												options: J.value,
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
												"onUpdate:modelValue": t[11] ||= (e) => A.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", Hn, [
									u("div", Un, [t[17] ||= u("span", { class: "text-body" }, "Principal", -1), d(k, {
										amount: B.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Wn, [t[18] ||= u("span", { class: "text-body" }, "Already paid on source invoice", -1), d(k, {
										amount: P.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Gn, [t[19] ||= u("span", { class: "text-body" }, "Additional down payment", -1), d(k, {
										amount: I.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", Kn, [t[20] ||= u("span", { class: "text-body" }, "Interest", -1), d(k, {
										amount: V.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])]),
									u("div", qn, [t[21] ||= u("span", { class: "font-medium text-heading" }, "Financed total", -1), d(k, {
										amount: H.value,
										currency: F.value,
										class: "font-semibold text-primary-500"
									}, null, 8, ["amount", "currency"])]),
									u("div", Jn, [t[22] ||= u("span", { class: "text-body" }, "Approximate installment", -1), d(k, {
										amount: K.value,
										currency: F.value,
										class: "font-semibold text-heading"
									}, null, 8, ["amount", "currency"])])
								])])) : g("", !0),
								ne.value.includes("manual") ? (c(), y(D, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: A.schedule_type,
									"onUpdate:modelValue": t[12] ||= (e) => A.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								A.schedule_type === "manual" ? (c(), l("div", Yn, [
									d(h, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: A.installment_count,
													"onUpdate:modelValue": t[13] ||= (e) => A.installment_count = e,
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
												default: v(() => [d(O, {
													modelValue: A.frequency,
													"onUpdate:modelValue": t[14] ||= (e) => A.frequency = e,
													options: J.value,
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
													"onUpdate:modelValue": t[15] ||= (e) => A.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Xn, [u("table", Zn, [t[23] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Qn, [(c(!0), l(x, null, b(j.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", $n, p(t + 1), 1),
										u("td", er, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", tr, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": [(t) => e.amount = t, _e],
											type: "number",
											min: w($)(F.value),
											max: me(t),
											step: w($)(F.value)
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"min",
											"max",
											"step"
										])])
									]))), 128))])])]),
									u("div", nr, [
										u("div", rr, [t[24] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(k, {
											amount: U.value,
											currency: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", ir, [t[25] ||= u("span", { class: "text-body" }, "Financed total", -1), d(k, {
											amount: H.value,
											currency: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount", "currency"])]),
										u("div", ar, [t[26] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(k, {
											amount: Math.max(0, W.value),
											currency: F.value,
											class: m(["font-semibold", W.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, [
											"amount",
											"currency",
											"class"
										])]),
										U.value > H.value ? (c(), l("p", or, " Manual schedule total cannot exceed the financed total. ")) : U.value < H.value ? (c(), l("p", sr, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0)
						])]),
						_: 1
					})) : T.value ? (c(), l("div", lr, [d(R, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), dr = { class: "min-w-36" }, fr = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, pr = {
	key: 1,
	class: "text-xs text-muted"
}, mr = { class: "min-w-36 text-sm" }, hr = { class: "font-medium text-heading" }, gr = { class: "mt-2 h-2 overflow-hidden rounded-full bg-line-default" }, _r = { class: "mt-1 text-xs text-muted" }, vr = { class: "text-xs text-muted" }, yr = {
	key: 0,
	class: "inline-flex items-center rounded-full bg-alert-warning-bg px-2.5 py-0.5 text-xs font-medium text-alert-warning-text"
}, br = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, xr = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = re(), o = n(""), s = n("ALL"), b = n(!1), x = t(() => i.loading), S = [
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
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), I = _("BaseButton"), L = _("BasePageHeader"), R = _("BaseInput"), z = _("BaseInputGroup"), ee = _("BaseSelectInput"), B = _("BaseFilterWrapper"), V = _("BaseErrorAlert"), H = _("BaseEmptyPlaceholder"), U = _("router-link"), W = _("BaseFormatMoney"), G = _("BaseDropdownItem"), K = _("BaseDropdown"), q = _("BaseTable"), te = _("BaseTablePagination"), J = _("BasePage");
			return c(), y(J, null, {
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
						"cell-financial_summary": v(({ row: e }) => [u("div", dr, [
							d(W, {
								amount: e.data.financed_total,
								currency: e.data.original_invoice.currency,
								class: "font-medium text-heading"
							}, null, 8, ["amount", "currency"]),
							t[9] ||= u("p", { class: "mt-1 text-xs text-muted" }, "Financed total", -1),
							e.data.already_paid_amount > 0 ? (c(), l("p", fr, [t[7] ||= f(" Source paid: ", -1), d(W, {
								amount: e.data.already_paid_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0),
							e.data.down_payment_amount > 0 ? (c(), l("p", pr, [t[8] ||= f(" Extra down payment: ", -1), d(W, {
								amount: e.data.down_payment_amount,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])) : g("", !0)
						])]),
						"cell-installment_summary": v(({ row: e }) => [u("div", mr, [
							u("p", hr, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total) + " paid ", 1),
							u("div", gr, [u("div", {
								class: "h-full bg-primary-500 transition-all",
								style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
							}, null, 4)]),
							u("p", _r, [t[10] ||= f(" Paid: ", -1), d(W, {
								amount: e.data.financial_progress.paid,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])]),
							u("p", vr, [t[11] ||= f(" Balance: ", -1), d(W, {
								amount: e.data.financial_progress.outstanding,
								currency: e.data.original_invoice.currency
							}, null, 8, ["amount", "currency"])])
						])]),
						"cell-status_badge": v(({ row: e }) => [e.data.reconciliation.requires_review ? (c(), l("span", yr, " Review required ")) : (c(), l("span", {
							key: 1,
							class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)])
						}, p(O(e.data.state)), 3))]),
						"cell-actions": v(({ row: e }) => [d(K, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", br, [d(a, {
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
					E.value.totalPages > 1 ? (c(), y(te, {
						key: 3,
						pagination: E.value,
						onPageChange: A
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Sr = { class: "space-y-6" }, Cr = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, wr = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Tr = { class: "space-y-4" }, Er = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Dr = { class: "grid gap-4 md:grid-cols-2" }, Or = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, kr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ar = { class: "mt-5 flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, jr = { class: "space-y-5" }, Mr = { class: "flex flex-wrap gap-4" }, Nr = { class: "flex flex-wrap gap-4" }, Pr = { class: "flex flex-wrap gap-4" }, Fr = { class: "flex flex-wrap gap-4" }, Ir = { class: "flex flex-wrap gap-4" }, Lr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Rr = { class: "rounded-lg border border-line-light p-4" }, zr = { class: "flex items-center justify-between gap-4" }, Br = { class: "space-y-4" }, Vr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Hr = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, Ur = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Wr = { class: "flex items-center justify-between gap-4" }, Gr = { class: "text-sm text-muted" }, Kr = { class: "flex flex-wrap gap-4" }, qr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Jr = { class: "flex items-center justify-between gap-4" }, Yr = { class: "flex flex-wrap gap-4" }, Xr = { class: "flex flex-wrap gap-4" }, Zr = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Qr = { class: "flex items-center justify-between gap-4" }, $r = { class: "flex flex-wrap gap-4" }, ei = { class: "flex flex-wrap gap-4" }, ti = { class: "space-y-4" }, ni = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ri = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ii = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ai = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, oi = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, si = { class: "flex items-center justify-between gap-4 rounded-lg border border-line-light p-4" }, ci = { class: "flex justify-end" }, li = /* @__PURE__ */ s({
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
		}), C = [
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
		], T = [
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
		], E = t(() => C.filter((e) => h.allowed_frequencies.includes(e.id)));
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
				let [e] = await Promise.all([G.getSettings(), ee()]);
				Object.assign(h, e), M(e);
			} catch {
				s.value = "Unable to load Payment Plan settings.";
			} finally {
				i.value = !1;
			}
		}
		async function N() {
			o.value = !0, m.value = !1, s.value = null;
			try {
				let e = await G.updateSettings({ ...h });
				Object.assign(h, e), M(e), m.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(j), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), j = _("BaseSelectInput"), M = _("BaseInputGroup"), P = _("BaseInput"), F = _("BaseInputGrid"), I = _("BaseCheckbox"), L = _("BaseTextarea"), R = _("BaseButton");
			return c(), l("div", Sr, [
				t[86] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure schedules, collection safeguards, notifications, and portal visibility. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				m.value ? (c(), l("div", Cr, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", wr, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(N, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[63] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", Tr, [u("div", Er, [t[64] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: h.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => h.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", Dr, [u("div", Or, [t[65] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: h.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => h.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", kr, [t[66] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: h.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => h.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[67] ||= [u("h3", { class: "font-semibold text-heading" }, "Schedule defaults", -1)]]),
						default: v(() => [d(F, null, {
							default: v(() => [
								d(M, { label: "Invoice relationship" }, {
									default: v(() => [d(j, {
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
									default: v(() => [d(j, {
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
									default: v(() => [d(j, {
										modelValue: h.default_frequency,
										"onUpdate:modelValue": t[5] ||= (e) => h.default_frequency = e,
										options: E.value,
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								d(M, { label: "Default installment count" }, {
									default: v(() => [d(P, {
										modelValue: h.default_installment_count,
										"onUpdate:modelValue": t[6] ||= (e) => h.default_installment_count = e,
										type: "number",
										min: "1",
										max: h.maximum_installment_count
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								}),
								d(M, { label: "First due date" }, {
									default: v(() => [d(j, {
										modelValue: h.default_first_due_date_rule,
										"onUpdate:modelValue": t[7] ||= (e) => h.default_first_due_date_rule = e,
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
									key: 0,
									label: "Number of days"
								}, {
									default: v(() => [d(P, {
										modelValue: h.default_first_due_date_days,
										"onUpdate:modelValue": t[8] ||= (e) => h.default_first_due_date_days = e,
										type: "number",
										min: "0"
									}, null, 8, ["modelValue"])]),
									_: 1
								})) : g("", !0),
								d(M, { label: "Generated invoice status" }, {
									default: v(() => [d(j, {
										modelValue: h.default_generated_invoice_status,
										"onUpdate:modelValue": t[9] ||= (e) => h.default_generated_invoice_status = e,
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
						}), u("div", Ar, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Auto-distribute manual installments"), u("div", { class: "text-sm text-muted" }, "Prefill manual schedules with equal amounts. Amounts remain editable.")], -1), d(r, {
							modelValue: h.auto_distribute_manual_installments,
							"onUpdate:modelValue": t[10] ||= (e) => h.auto_distribute_manual_installments = e
						}, null, 8, ["modelValue"])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[69] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", jr, [
							d(M, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Mr, [d(I, {
									"model-value": h.allowed_schedule_modes.includes("automatic"),
									label: "Automatic",
									"onUpdate:modelValue": t[11] ||= (e) => k("automatic")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": h.allowed_schedule_modes.includes("manual"),
									label: "Manual",
									"onUpdate:modelValue": t[12] ||= (e) => k("manual")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed invoice relationships" }, {
								default: v(() => [u("div", Nr, [d(I, {
									"model-value": h.allowed_invoice_relationship_modes.includes("child"),
									label: "Child invoice of parent",
									"onUpdate:modelValue": t[13] ||= (e) => D(h.allowed_invoice_relationship_modes, "child")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": h.allowed_invoice_relationship_modes.includes("independent"),
									label: "Independent invoice",
									"onUpdate:modelValue": t[14] ||= (e) => D(h.allowed_invoice_relationship_modes, "independent")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed parent invoice statuses" }, {
								default: v(() => [u("div", Pr, [(c(), l(x, null, b(T, (e) => d(I, {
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
							d(M, { label: "Allowed frequencies" }, {
								default: v(() => [u("div", Fr, [(c(), l(x, null, b(C, (e) => d(I, {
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
							d(F, null, {
								default: v(() => [
									d(M, { label: "Maximum installments" }, {
										default: v(() => [d(P, {
											modelValue: h.maximum_installment_count,
											"onUpdate:modelValue": t[15] ||= (e) => h.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Overdue grace period (days)" }, {
										default: v(() => [d(P, {
											modelValue: h.overdue_grace_period_days,
											"onUpdate:modelValue": t[16] ||= (e) => h.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Minimum initial payment type" }, {
										default: v(() => [d(j, {
											modelValue: h.minimum_down_payment_type,
											"onUpdate:modelValue": t[17] ||= (e) => h.minimum_down_payment_type = e,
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
										default: v(() => [d(P, {
											modelValue: h.minimum_down_payment_value,
											"onUpdate:modelValue": t[18] ||= (e) => h.minimum_down_payment_value = e,
											type: "number",
											min: "0",
											max: h.minimum_down_payment_type === "percentage" ? 100 : void 0,
											step: h.minimum_down_payment_type === "percentage" ? "0.01" : w($)(w(z)())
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
								default: v(() => [u("div", Ir, [
									d(I, {
										"model-value": h.allowed_interest_types.includes("none"),
										label: "None",
										"onUpdate:modelValue": t[19] ||= (e) => D(h.allowed_interest_types, "none")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": h.allowed_interest_types.includes("percentage"),
										label: "Percentage",
										"onUpdate:modelValue": t[20] ||= (e) => D(h.allowed_interest_types, "percentage")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": h.allowed_interest_types.includes("fixed"),
										label: "Fixed amount",
										"onUpdate:modelValue": t[21] ||= (e) => D(h.allowed_interest_types, "fixed")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							}),
							d(F, null, {
								default: v(() => [d(M, { label: "Default interest type" }, {
									default: v(() => [d(j, {
										modelValue: h.default_interest_type,
										"onUpdate:modelValue": t[22] ||= (e) => h.default_interest_type = e,
										options: h.allowed_interest_types.map((e) => ({
											id: e,
											label: e === "fixed" ? "Fixed amount" : e.charAt(0).toUpperCase() + e.slice(1)
										})),
										"value-prop": "id",
										"label-key": "label"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}), d(M, { label: "Maximum interest percentage" }, {
									default: v(() => [d(P, {
										modelValue: h.maximum_interest_percentage,
										"onUpdate:modelValue": t[23] ||= (e) => h.maximum_interest_percentage = e,
										type: "number",
										min: "0",
										max: "100",
										step: "0.01"
									}, null, 8, ["modelValue"])]),
									_: 1
								})]),
								_: 1
							}),
							u("div", Lr, [t[70] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require initial payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: h.require_down_payment,
								"onUpdate:modelValue": t[24] ||= (e) => h.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							u("div", Rr, [u("div", zr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable overdue penalties"), u("div", { class: "text-sm text-muted" }, "Create one linked charge after an installment passes its grace period.")], -1), d(r, {
								modelValue: h.enable_overdue_penalties,
								"onUpdate:modelValue": t[25] ||= (e) => h.enable_overdue_penalties = e
							}, null, 8, ["modelValue"])]), h.enable_overdue_penalties ? (c(), y(F, {
								key: 0,
								class: "mt-4"
							}, {
								default: v(() => [
									d(M, { label: "Penalty type" }, {
										default: v(() => [d(j, {
											modelValue: h.overdue_penalty_type,
											"onUpdate:modelValue": t[26] ||= (e) => h.overdue_penalty_type = e,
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
										default: v(() => [d(P, {
											modelValue: h.overdue_penalty_percentage,
											"onUpdate:modelValue": t[27] ||= (e) => h.overdue_penalty_percentage = e,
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
										default: v(() => [d(P, {
											modelValue: h.overdue_penalty_amount,
											"onUpdate:modelValue": t[28] ||= (e) => h.overdue_penalty_amount = e,
											type: "number",
											min: "0",
											step: w($)(w(z)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									})),
									d(M, { label: "Maximum penalty amount per charge (0 = no limit)" }, {
										default: v(() => [d(P, {
											modelValue: h.overdue_penalty_max_amount,
											"onUpdate:modelValue": t[29] ||= (e) => h.overdue_penalty_max_amount = e,
											type: "number",
											min: "0",
											step: w($)(w(z)())
										}, null, 8, ["modelValue", "step"])]),
										_: 1
									}),
									d(M, { label: "Apply penalty to" }, {
										default: v(() => [d(j, {
											modelValue: h.overdue_penalty_scope,
											"onUpdate:modelValue": t[30] ||= (e) => h.overdue_penalty_scope = e,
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
										default: v(() => [d(j, {
											modelValue: h.overdue_penalty_basis,
											"onUpdate:modelValue": t[31] ||= (e) => h.overdue_penalty_basis = e,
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
										default: v(() => [d(j, {
											modelValue: h.penalty_invoice_status,
											"onUpdate:modelValue": t[32] ||= (e) => h.penalty_invoice_status = e,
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
						header: v(() => [...t[72] ||= [u("h3", { class: "font-semibold text-heading" }, "References and notifications", -1)]]),
						default: v(() => [u("div", Br, [
							d(M, { label: "Payment Plan reference format" }, {
								default: v(() => [d(P, {
									modelValue: h.payment_plan_reference_format,
									"onUpdate:modelValue": t[33] ||= (e) => h.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Installment invoice reference format" }, {
								default: v(() => [d(P, {
									modelValue: h.installment_invoice_reference_format,
									"onUpdate:modelValue": t[34] ||= (e) => h.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Generated invoice item name" }, {
								default: v(() => [d(L, {
									modelValue: h.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[35] ||= (e) => h.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(F, null, {
								default: v(() => [
									d(M, { label: "Template source" }, {
										default: v(() => [d(j, {
											modelValue: h.generated_invoice_template_source,
											"onUpdate:modelValue": t[36] ||= (e) => h.generated_invoice_template_source = e,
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
										default: v(() => [d(j, {
											modelValue: h.generated_invoice_attachment,
											"onUpdate:modelValue": t[37] ||= (e) => h.generated_invoice_attachment = e,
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
										default: v(() => [d(P, {
											modelValue: h.generate_invoices_before_due_days,
											"onUpdate:modelValue": t[38] ||= (e) => h.generate_invoices_before_due_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									})
								]),
								_: 1
							}),
							u("div", Vr, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "Create upcoming installment invoices through the scheduler.")], -1), d(r, {
								modelValue: h.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[39] ||= (e) => h.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", Hr, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Email generated invoices"), u("div", { class: "text-sm text-muted" }, "Send generated installment invoices automatically.")], -1), d(r, {
								modelValue: h.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[40] ||= (e) => h.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", Ur, [u("div", Wr, [u("div", null, [t[75] ||= u("div", { class: "font-medium text-heading" }, "Notify for penalty invoices", -1), u("div", Gr, p(h.penalty_invoice_status === "draft" ? "Delivery starts when the draft is released." : "Notify when a penalty invoice is issued."), 1)]), d(r, {
								modelValue: h.penalty_invoice_auto_email,
								"onUpdate:modelValue": t[41] ||= (e) => h.penalty_invoice_auto_email = e
							}, null, 8, ["modelValue"])]), h.penalty_invoice_auto_email ? (c(), y(F, { key: 0 }, {
								default: v(() => [d(M, { label: "Recipients" }, {
									default: v(() => [u("div", Kr, [d(I, {
										modelValue: h.penalty_invoice_notify_customer,
										"onUpdate:modelValue": t[42] ||= (e) => h.penalty_invoice_notify_customer = e,
										label: "Customer"
									}, null, 8, ["modelValue"]), d(I, {
										modelValue: h.penalty_invoice_notify_company_users,
										"onUpdate:modelValue": t[43] ||= (e) => h.penalty_invoice_notify_company_users = e,
										label: "Company users"
									}, null, 8, ["modelValue"])])]),
									_: 1
								}), d(M, { label: "Attachment" }, {
									default: v(() => [d(I, {
										modelValue: h.penalty_invoice_attach_pdf,
										"onUpdate:modelValue": t[44] ||= (e) => h.penalty_invoice_attach_pdf = e,
										label: "Attach PDF to customer email"
									}, null, 8, ["modelValue"])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0)]),
							d(M, { label: "Generated invoice notes" }, {
								default: v(() => [d(L, {
									modelValue: h.generated_invoice_notes_template,
									"onUpdate:modelValue": t[45] ||= (e) => h.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", qr, [u("div", Jr, [t[76] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
								modelValue: h.notify_before_installment_due,
								"onUpdate:modelValue": t[46] ||= (e) => h.notify_before_installment_due = e
							}, null, 8, ["modelValue"])]), h.notify_before_installment_due ? (c(), y(F, { key: 0 }, {
								default: v(() => [
									d(M, { label: "Days before due date" }, {
										default: v(() => [d(P, {
											modelValue: h.notify_before_installment_due_days,
											"onUpdate:modelValue": t[47] ||= (e) => h.notify_before_installment_due_days = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Recipients" }, {
										default: v(() => [u("div", Yr, [d(I, {
											"model-value": h.notify_before_installment_due_recipients.includes("customer"),
											label: "Customer",
											"onUpdate:modelValue": t[48] ||= (e) => D(h.notify_before_installment_due_recipients, "customer")
										}, null, 8, ["model-value"]), d(I, {
											"model-value": h.notify_before_installment_due_recipients.includes("company_users"),
											label: "Company users",
											"onUpdate:modelValue": t[49] ||= (e) => D(h.notify_before_installment_due_recipients, "company_users")
										}, null, 8, ["model-value"])])]),
										_: 1
									}),
									d(M, { label: "Channels" }, {
										default: v(() => [u("div", Xr, [d(I, {
											"model-value": h.notify_before_installment_due_channels.includes("email"),
											label: "Email",
											"onUpdate:modelValue": t[50] ||= (e) => D(h.notify_before_installment_due_channels, "email")
										}, null, 8, ["model-value"]), d(I, {
											"model-value": h.notify_before_installment_due_channels.includes("in_app"),
											label: "In-app",
											"onUpdate:modelValue": t[51] ||= (e) => D(h.notify_before_installment_due_channels, "in_app")
										}, null, 8, ["model-value"])])]),
										_: 1
									})
								]),
								_: 1
							})) : g("", !0)]),
							u("div", Zr, [u("div", Qr, [t[77] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify recipients after a generated invoice is created.")], -1), d(r, {
								modelValue: h.notify_when_installment_invoice_generated,
								"onUpdate:modelValue": t[52] ||= (e) => h.notify_when_installment_invoice_generated = e
							}, null, 8, ["modelValue"])]), h.notify_when_installment_invoice_generated ? (c(), y(F, { key: 0 }, {
								default: v(() => [d(M, { label: "Recipients" }, {
									default: v(() => [u("div", $r, [d(I, {
										"model-value": h.notify_when_installment_invoice_generated_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[53] ||= (e) => D(h.notify_when_installment_invoice_generated_recipients, "customer")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": h.notify_when_installment_invoice_generated_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[54] ||= (e) => D(h.notify_when_installment_invoice_generated_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}), d(M, { label: "Channels" }, {
									default: v(() => [u("div", ei, [d(I, {
										"model-value": h.notify_when_installment_invoice_generated_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[55] ||= (e) => D(h.notify_when_installment_invoice_generated_channels, "email")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": h.notify_when_installment_invoice_generated_channels.includes("in_app"),
										label: "In-app",
										"onUpdate:modelValue": t[56] ||= (e) => D(h.notify_when_installment_invoice_generated_channels, "in_app")
									}, null, 8, ["model-value"])])]),
									_: 1
								})]),
								_: 1
							})) : g("", !0)])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[78] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal and lifecycle", -1)]]),
						default: v(() => [u("div", ti, [
							u("div", ni, [t[79] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: h.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[57] ||= (e) => h.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", ri, [t[80] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show installments that are not yet due.")], -1), d(r, {
								modelValue: h.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[58] ||= (e) => h.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", ii, [t[81] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow generated-invoice downloads"), u("div", { class: "text-sm text-muted" }, "Let customers download installments issued as invoices.")], -1), d(r, {
								modelValue: h.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[59] ||= (e) => h.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", ai, [t[82] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show interest and initial-payment breakdown"), u("div", { class: "text-sm text-muted" }, "Show source-invoice paid, initial-payment, and interest amounts in the portal.")], -1), d(r, {
								modelValue: h.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[60] ||= (e) => h.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])]),
							u("div", oi, [t[83] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Recorded collections still lock unsafe changes.")], -1), d(r, {
								modelValue: h.allow_editing_active_plans,
								"onUpdate:modelValue": t[61] ||= (e) => h.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", si, [t[84] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with collected installments remain protected.")], -1), d(r, {
								modelValue: h.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[62] ||= (e) => h.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", ci, [d(R, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[85] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function ui(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(li),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(xr),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(ft),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(Mn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(ur),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var di = {
	key: 0,
	class: "mt-5 rounded-xl border border-line-default bg-surface p-4"
}, fi = { class: "flex flex-wrap items-start justify-between gap-3" }, pi = { class: "text-base font-semibold text-heading" }, mi = { class: "mt-1 text-sm text-subtle" }, hi = {
	key: 1,
	class: "text-right text-sm"
}, gi = { class: "font-semibold text-heading" }, _i = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, vi = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, yi = { class: "font-semibold text-heading" }, bi = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, xi = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Si = { class: "flex flex-wrap items-center justify-between gap-3" }, Ci = { class: "flex flex-wrap items-center gap-5" }, wi = { class: "mt-4" }, Ti = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, Ei = {
	key: 1,
	class: "space-y-3"
}, Di = { class: "grid gap-3 md:grid-cols-3" }, Oi = { class: "overflow-x-auto rounded-lg border border-line-default" }, ki = { class: "min-w-full divide-y divide-line-light text-sm" }, Ai = { class: "divide-y divide-line-light" }, ji = { class: "w-12 px-3 py-2 text-body" }, Mi = { class: "min-w-44 px-3 py-2" }, Ni = { class: "min-w-44 px-3 py-2" }, Pi = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Fi = { class: "ms-2 font-semibold text-heading" }, Ii = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Li = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Ri = { class: "grid gap-2 text-sm sm:grid-cols-3" }, zi = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Bi = { class: "font-semibold text-heading" }, Vi = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Hi = { class: "font-semibold text-heading" }, Ui = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Wi = { class: "text-subtle" }, Gi = { class: "font-semibold text-heading" }, Ki = /* @__PURE__ */ s({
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
		}), h = t(() => N()?.maximum_interest_percentage ?? 100), S = t(() => N()?.maximum_installment_count ?? 36), C = t(() => n.context.currency()), T = t(() => {
			let e = N();
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(F.value * e.minimum_down_payment_value / 100) : Z(e.minimum_down_payment_value, C.value) : 0;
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
		}), O = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), F = t(() => Math.max(0, Math.round(n.context.total()))), I = t(() => Math.min(F.value, Z(r.downPaymentAmount, C.value))), L = t(() => Q(T.value, C.value)), R = t(() => Math.max(0, F.value - I.value)), z = t(() => r.interestType === "percentage" ? Math.round(R.value * U(r.interestRate) / 100) : r.interestType === "fixed" ? Z(r.interestAmount, C.value) : 0), ee = t(() => R.value + z.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(ee.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + Z(t.amount, C.value), 0)), H = t(() => ee.value - V.value);
		function U(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function W(e) {
			return ae(e, C.value);
		}
		function K() {
			let e = Number(r.installmentCount || 0);
			return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
		}
		function q(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function te(e) {
			let t = /* @__PURE__ */ new Date(`${r.firstDueDate}T00:00:00`);
			return Number.isNaN(t.getTime()) ? r.firstDueDate : (r.frequency === "weekly" && t.setDate(t.getDate() + e * 7), r.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), r.frequency === "monthly" && t.setMonth(t.getMonth() + e), r.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), q(t));
		}
		function J() {
			let e = K(), t = Math.floor(ee.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? ee.value - n : t;
				r.amount = Q(Math.max(0, a), C.value), n += a;
			});
		}
		function Y(e = !1, t = !0) {
			let n = K();
			for (; r.manualInstallments.length < n;) {
				let e = r.manualInstallments.length;
				r.manualInstallments.push({
					dueDate: te(e),
					amount: "0"
				});
			}
			r.manualInstallments.splice(n), e && r.manualInstallments.forEach((e, t) => {
				e.dueDate = te(t);
			}), t && J();
		}
		function ne(e) {
			let t = Z(r.manualInstallments[e]?.amount ?? 0, C.value), n = V.value - t;
			return Q(Math.max(0, ee.value - n), C.value);
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && Y(!1, N()?.auto_distribute_manual_installments === !0);
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && Y(!0, !1);
		}), i(ee, () => {
			r.scheduleType === "manual" && Y(!1, N()?.auto_distribute_manual_installments === !0);
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await G.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || T.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), T = _("BaseRadio");
			return k.value && (e.showToggle || w(r).enabled) ? (c(), l("section", di, [u("div", fi, [u("div", null, [u("h2", pi, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", mi, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", hi, [n[15] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", gi, p(W(F.value)), 1)]))]), w(r).enabled ? (c(), l("div", _i, [
				e.showToggle ? (c(), l("div", vi, [n[16] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", yi, p(W(F.value)), 1)])) : g("", !0),
				u("div", bi, [
					d(o, { label: "Additional down payment" }, {
						default: v(() => [d(a, {
							modelValue: w(r).downPaymentAmount,
							"onUpdate:modelValue": n[1] ||= (e) => w(r).downPaymentAmount = e,
							type: "number",
							min: L.value,
							max: w(Q)(F.value, C.value),
							step: w($)(C.value)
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
							modelValue: w(r).interestType,
							"onUpdate:modelValue": n[2] ||= (e) => w(r).interestType = e,
							options: D.value,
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
							step: w($)(C.value),
							"inline-addon": "%"
						}, null, 8, [
							"modelValue",
							"max",
							"step"
						])]),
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
				u("div", xi, [u("div", Si, [n[17] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", Ci, [O.value.includes("automatic") ? (c(), y(T, {
					key: 0,
					id: "invoice-create-schedule-automatic",
					modelValue: w(r).scheduleType,
					"onUpdate:modelValue": n[5] ||= (e) => w(r).scheduleType = e,
					name: "invoice-create-schedule-type",
					value: "automatic",
					label: "Automatic"
				}, null, 8, ["modelValue"])) : g("", !0), O.value.includes("manual") ? (c(), y(T, {
					key: 1,
					id: "invoice-create-schedule-manual",
					modelValue: w(r).scheduleType,
					"onUpdate:modelValue": n[6] ||= (e) => w(r).scheduleType = e,
					name: "invoice-create-schedule-type",
					value: "manual",
					label: "Manual"
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", wi, [w(r).scheduleType === "automatic" ? (c(), l("div", Ti, [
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
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", Ei, [
					u("div", Di, [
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
					u("div", Oi, [u("table", ki, [n[18] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", Ai, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", ji, p(t + 1), 1),
						u("td", Mi, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", Ni, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: w($)(C.value),
							max: ne(t),
							step: w($)(C.value)
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"min",
							"max",
							"step"
						])])
					]))), 128))])])]),
					u("div", Pi, [u("div", null, [n[19] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Fi, p(W(V.value)), 1)]), u("div", null, [n[20] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(W(Math.abs(H.value))), 3)])]),
					H.value > 0 ? (c(), l("p", Ii, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (c(), l("p", Li, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", Ri, [
					u("div", zi, [n[21] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", Bi, p(W(R.value)), 1)]),
					u("div", Vi, [n[22] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", Hi, p(W(z.value)), 1)]),
					u("div", Ui, [u("div", Wi, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", Gi, p(W(w(r).scheduleType === "automatic" ? B.value : V.value)), 1)])
				])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), qi = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, Ji = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", qi, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), Yi = /* @__PURE__ */ s({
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
}), Xi = { class: "flex flex-wrap items-center justify-between gap-3" }, Zi = { class: "divide-y divide-line-light" }, Qi = { class: "mt-1 text-xs text-muted" }, $i = { class: "flex items-center gap-2" }, ea = /* @__PURE__ */ s({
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
				header: v(() => [u("div", Xi, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", Zi, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
					key: e.id,
					class: "flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
				}, [u("div", null, [d(r, {
					to: `/admin/modules/payment-plan/${e.id}`,
					class: "font-medium text-primary-600 hover:text-primary-700"
				}, {
					default: v(() => [f(p(e.reference), 1)]),
					_: 2
				}, 1032, ["to"]), u("div", Qi, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1)]), u("div", $i, [d(i, {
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
}), ta = /* @__PURE__ */ s({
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
function na(e) {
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
		component: ta
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: Yi
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: Ji
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: Ki,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await G.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Z(A.downPaymentAmount, ra(n))),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(ia(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? Z(A.interestAmount, ra(n)) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Z(e.amount, ra(n))
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", aa(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: ea,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function ra(e) {
	return e.currency();
}
function ia(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function aa(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), G.setClient(n.client), ui(n), na(n), G.getSettings().then(M).catch(() => void 0);
});
//#endregion
