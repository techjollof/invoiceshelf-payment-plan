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
var H = "/api/v1/payment-plans", U = {
	client: null,
	setClient(e) {
		this.client = e;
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
		return (await (this.client ?? I()).get(`${H}/by-invoice/${e}`)).data;
	},
	async create(e) {
		return (await (this.client ?? I()).post(H, e)).data.data;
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
		return (await (this.client ?? I()).get(`${H}/settings`)).data.data;
	},
	async updateSettings(e) {
		return (await (this.client ?? I()).put(`${H}/settings`, e)).data.data;
	}
}, te = { async list() {
	return (await I().get("/api/v1/invoices", { params: { limit: "all" } })).data;
} }, W = n([]), G = n(null), K = n(null), q = n(!1), J = n(null), Y = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function ne() {
	let e = t(() => W.value);
	async function n(e = {}) {
		q.value = !0, J.value = null;
		try {
			let t = await U.list(e);
			W.value = t.data, t.meta && (Y.value = t.meta);
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			q.value = !1;
		}
	}
	async function i(e) {
		q.value = !0, J.value = null;
		try {
			let t = await U.get(e);
			return G.value = t, t;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function a(e) {
		q.value = !0, J.value = null;
		try {
			let t = await U.create(e);
			return W.value.unshift(t), t;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function o(e, t) {
		q.value = !0, J.value = null;
		try {
			let n = await U.update(e, t), r = W.value.findIndex((t) => t.id === e);
			return r !== -1 && (W.value[r] = n), G.value?.id === e && (G.value = n), n;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function s(e) {
		q.value = !0, J.value = null;
		try {
			let t = await U.confirm(e), n = W.value.findIndex((t) => t.id === e);
			return n !== -1 && (W.value[n] = t), G.value?.id === e && (G.value = t), t;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function c(e) {
		q.value = !0, J.value = null;
		try {
			await U.cancel(e);
			let t = W.value.findIndex((t) => t.id === e);
			t !== -1 && (W.value[t].status = "cancelled"), G.value?.id === e && (G.value.status = "cancelled");
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function l(e) {
		q.value = !0, J.value = null;
		try {
			await U.delete(e), W.value = W.value.filter((t) => t.id !== e), G.value?.id === e && (G.value = null);
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to delete payment plan", e;
		} finally {
			q.value = !1;
		}
	}
	async function u(e) {
		q.value = !0, J.value = null;
		try {
			let t = await U.getProgress(e);
			return K.value = t, t;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			q.value = !1;
		}
	}
	async function d(e, t) {
		q.value = !0, J.value = null;
		try {
			let n = await U.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			q.value = !1;
		}
	}
	async function f(e) {
		q.value = !0, J.value = null;
		try {
			let t = await U.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			q.value = !1;
		}
	}
	function p(e) {
		let t = W.value.findIndex((t) => t.id === e.id);
		t !== -1 && (W.value[t] = e), G.value = e;
	}
	async function m(e, t) {
		q.value = !0, J.value = null;
		try {
			p(await U.deleteInstallment(e, t));
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to delete installment", e;
		} finally {
			q.value = !1;
		}
	}
	async function h(e, t, n) {
		q.value = !0, J.value = null;
		try {
			p(await U.mergeInstallments(e, t, n));
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to merge installments", e;
		} finally {
			q.value = !1;
		}
	}
	async function g(e, t, n) {
		q.value = !0, J.value = null;
		try {
			p(await U.splitInstallment(e, t, n));
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to split installment", e;
		} finally {
			q.value = !1;
		}
	}
	async function _(e, t) {
		q.value = !0, J.value = null;
		try {
			p(await U.rescheduleInstallments(e, t));
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to reschedule installments", e;
		} finally {
			q.value = !1;
		}
	}
	async function v(e) {
		q.value = !0, J.value = null;
		try {
			p(await U.recalculateSchedule(e));
		} catch (e) {
			throw J.value = e.response?.data?.message || "Failed to recalculate schedule", e;
		} finally {
			q.value = !1;
		}
	}
	function y() {
		G.value = null, K.value = null;
	}
	function b() {
		J.value = null;
	}
	return r({
		plans: W,
		currentPlan: G,
		progress: K,
		loading: q,
		error: J,
		pagination: Y,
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
var X = { class: "flex flex-wrap items-center justify-between gap-4" }, Z = { class: "text-lg font-medium text-heading" }, Q = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, ie = { class: "space-y-6" }, ae = {
	key: 0,
	class: "space-y-4"
}, oe = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted"
}, se = {
	key: 1,
	class: "divide-y divide-line-light rounded-lg border border-line-default"
}, ce = { class: "mt-1 text-sm text-muted" }, le = {
	key: 1,
	class: "space-y-4"
}, ue = { class: "flex items-center justify-between rounded-lg bg-surface-secondary p-4" }, de = {
	key: 2,
	class: "space-y-4"
}, fe = { class: "space-y-4" }, pe = { class: "flex flex-wrap items-end gap-3" }, me = { class: "flex flex-wrap items-end gap-3" }, he = { class: "space-y-2 rounded-lg bg-surface-secondary p-4" }, ge = { class: "flex justify-between text-sm" }, _e = { class: "flex justify-between text-sm" }, ve = {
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
	class: "space-y-3 border-t border-line-default pt-6"
}, Fe = {
	key: 5,
	class: "space-y-4"
}, Ie = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Le = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Re = { class: "font-medium text-heading" }, ze = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Be = { class: "font-medium text-heading" }, Ve = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, He = { class: "font-medium text-heading" }, Ue = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, We = { class: "font-medium text-heading" }, Ge = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ke = { class: "font-medium text-heading" }, qe = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Je = { class: "font-semibold text-primary-500" }, Ye = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Xe = { class: "font-medium text-heading" }, Ze = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Qe = { class: "font-medium capitalize text-heading" }, $e = { class: "flex flex-wrap items-center justify-between gap-3" }, et = { key: 1 }, tt = { class: "flex gap-3" }, nt = 5, $ = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = ne(), S = n(!1), C = n(null), w = n(1), T = r({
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
			first_due_date: bt(),
			invoice_generation_mode: "child"
		}), E = n(null), D = n([]), O = n([]), k = n(!1), A = n([]), j = n(null), N = t(() => D.value.map((e) => ({
			id: e.id,
			label: `${e.invoice_number} - ${e.customer?.name || "Customer"} - ${vt(e.due_amount, e.currency ?? e.customer?.currency)} outstanding`
		}))), F = [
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
		], I = t(() => {
			let e = j.value?.allowed_frequencies;
			return e?.length ? F.filter((t) => e.includes(t.id)) : F;
		}), ee = t(() => j.value?.allowed_schedule_modes ?? ["automatic", "manual"]), z = t(() => j.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), B = t(() => j.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), V = t(() => j.value?.maximum_interest_percentage ?? 100), H = t(() => j.value?.maximum_installment_count ?? 36), W = t(() => {
			let e = j.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(T.original_amount * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
		}), G = t(() => T.original_amount / 100), K = t(() => _t(T.installment_count)), q = t(() => ht(T.down_payment_amount)), J = t(() => T.original_amount - q.value), Y = t(() => T.interest_type === "percentage" ? Math.round(J.value * gt(T.interest_rate) / 100) : T.interest_type === "fixed" ? ht(T.interest_amount) : 0), $ = t(() => J.value + Y.value), rt = t(() => A.value.reduce((e, t) => e + ht(t.amount), 0)), it = t(() => $.value - rt.value);
		async function at() {
			try {
				let e = await te.list(), t = await U.list({ limit: "all" }), n = /* @__PURE__ */ new Set();
				t.data.forEach((e) => {
					typeof e.original_invoice?.id == "number" && n.add(e.original_invoice.id), e.installments.forEach((e) => {
						typeof e.invoice_id == "number" && n.add(e.invoice_id);
					});
				});
				let r = j.value?.allowed_parent_invoice_statuses ?? [
					"SENT",
					"VIEWED",
					"PARTIALLY_PAID"
				];
				D.value = e.data.filter((e) => e.type === "INVOICE" && e.due_amount > 0 && (e.paid_status === "UNPAID" || e.paid_status === "PARTIALLY_PAID") && (r.includes(e.status) || r.includes(e.paid_status))).filter((e) => !n.has(e.id)).filter((e) => e.related_invoice_id == null);
				let i = Number(s.value.query.invoice);
				i && D.value.some((e) => e.id === i) && (T.original_invoice_id = i, await ot());
			} catch (e) {
				console.error("Failed to load invoices", e);
			}
		}
		async function ot() {
			let e = D.value.find((e) => e.id === T.original_invoice_id);
			if (O.value = [], !e) {
				E.value = null;
				return;
			}
			E.value = e, T.original_amount = e.total, T.reference = "", T.down_payment_amount = String(W.value / 100), T.first_due_date = P(j.value, e.invoice_date, e.due_date), k.value = !0;
			try {
				O.value = (await U.byInvoice(e.id)).data;
			} catch (e) {
				console.error("Failed to load linked payment plans", e);
			} finally {
				k.value = !1;
			}
		}
		function st() {
			return T.original_invoice_id !== null;
		}
		function ct() {
			let e = ht(T.down_payment_amount);
			return e >= W.value && e <= T.original_amount;
		}
		function lt() {
			if (T.interest_type === "percentage") {
				let e = gt(T.interest_rate);
				return e >= 0 && e <= V.value;
			}
			return T.interest_type === "fixed" ? ht(T.interest_amount) >= 0 : !0;
		}
		function ut() {
			return $.value <= 0 ? !0 : T.schedule_type === "automatic" ? K.value > 0 && K.value <= H.value && !!T.first_due_date : K.value > 0 && K.value <= H.value && A.value.length === K.value && A.value.every((e) => e.due_date && ht(e.amount) > 0) && rt.value === $.value;
		}
		function dt() {
			return st() && ct() && lt() && ut();
		}
		function ft() {
			w.value < nt && w.value++;
		}
		function pt() {
			w.value > 1 && w.value--;
		}
		async function mt() {
			if (!dt()) {
				C.value = "Please complete all required fields";
				return;
			}
			S.value = !0, C.value = null;
			try {
				let e = T.schedule_type === "manual" && A.value[0]?.due_date || T.first_due_date, t = {
					original_invoice_id: T.original_invoice_id,
					down_payment_amount: ht(T.down_payment_amount),
					interest_type: T.interest_type,
					interest_rate: T.interest_type === "percentage" ? Math.round(gt(T.interest_rate) * 100) : 0,
					interest_amount: T.interest_type === "fixed" ? ht(T.interest_amount) : 0,
					schedule_type: T.schedule_type,
					installment_count: K.value,
					frequency: T.frequency,
					first_due_date: e,
					installments: T.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: ht(e.amount)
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
		function ht(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function gt(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function _t(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function vt(e, t) {
			return re(e, t ?? E.value?.currency ?? E.value?.customer?.currency);
		}
		function yt(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function bt() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), yt(e);
		}
		function xt(e) {
			let t = /* @__PURE__ */ new Date(`${T.first_due_date}T00:00:00`);
			return T.frequency === "weekly" && t.setDate(t.getDate() + e * 7), T.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), T.frequency === "monthly" && t.setMonth(t.getMonth() + e), T.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), yt(t);
		}
		function St(e) {
			let t = ht(A.value[e]?.amount || 0), n = rt.value - t;
			return Math.max(0, $.value - n) / 100;
		}
		return a(async () => {
			try {
				j.value = await U.getSettings(), M(j.value), T.schedule_type = j.value.default_schedule_mode, T.frequency = j.value.default_frequency, T.interest_type = j.value.default_interest_type, T.invoice_generation_mode = j.value.default_invoice_relationship, T.installment_count = Math.min(j.value.default_installment_count, j.value.maximum_installment_count), T.first_due_date = P(j.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			at();
		}), i(() => [T.schedule_type, T.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = _t(t);
			for (; A.value.length < n;) A.value.push({
				due_date: xt(A.value.length),
				amount: "0"
			});
			A.value.splice(n);
		}, { immediate: !0 }), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), i = _("BasePageHeader"), a = _("BaseErrorAlert"), o = _("BaseSelectInput"), s = _("BaseInputGroup"), h = _("router-link"), D = _("BaseFormatMoney"), j = _("BaseButton"), M = _("BaseInput"), P = _("BaseInputGrid"), F = _("BaseRadio"), L = _("BaseCard"), R = _("BasePage");
			return c(), y(R, null, {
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
					d(L, { class: "mt-5 w-full" }, {
						header: v(() => [u("div", X, [u("h2", Z, " Step " + p(w.value) + " of " + p(nt), 1), u("div", Q, [(c(), l(x, null, b(nt, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= w.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < nt ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < w.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", $e, [w.value > 1 ? (c(), y(j, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: pt
						}, {
							default: v(() => [...t[44] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", et)), u("div", tt, [w.value < nt ? (c(), y(j, {
							key: 0,
							variant: "primary",
							disabled: w.value === 1 && !st() || w.value === 2 && !ct() || w.value === 3 && !lt() || w.value === 4 && !ut() || S.value,
							onClick: ft
						}, {
							default: v(() => [...t[45] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(j, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !dt(),
							onClick: mt
						}, {
							default: v(() => [...t[46] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", ie, [
							w.value === 1 ? (c(), l("section", ae, [
								t[19] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1),
								d(s, {
									label: "Invoice",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: T.original_invoice_id,
										"onUpdate:modelValue": [t[0] ||= (e) => T.original_invoice_id = e, ot],
										options: N.value,
										"value-prop": "id",
										"label-key": "label",
										placeholder: "Select an invoice"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								k.value ? (c(), l("div", oe, " Loading linked payment plans... ")) : O.value.length ? (c(), l("div", se, [(c(!0), l(x, null, b(O.value, (e) => (c(), l("div", {
									key: e.id,
									class: "flex flex-wrap items-center justify-between gap-3 px-4 py-3"
								}, [u("div", null, [d(h, {
									to: `/admin/modules/payment-plan/${e.id}`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.reference), 1)]),
									_: 2
								}, 1032, ["to"]), u("p", ce, [
									f(p(e.status) + " · ", 1),
									d(D, { amount: e.financed_total }, null, 8, ["amount"]),
									t[17] ||= f(" financed ", -1)
								])]), d(j, {
									tag: "a",
									href: `/admin/modules/payment-plan/${e.id}`,
									size: "sm",
									variant: "primary-outline"
								}, {
									default: v(() => [...t[18] ||= [f(" View ", -1)]]),
									_: 1
								}, 8, ["href"])]))), 128))])) : g("", !0)
							])) : g("", !0),
							w.value === 2 ? (c(), l("section", le, [
								t[21] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure down payment"), u("p", { class: "mt-1 text-sm text-muted" }, "Enter the initial amount paid against the original invoice.")], -1),
								d(P, null, {
									default: v(() => [d(s, { label: "Original amount" }, {
										default: v(() => [d(M, {
											"model-value": vt(T.original_amount),
											disabled: ""
										}, null, 8, ["model-value"])]),
										_: 1
									}), d(s, {
										label: "Down payment",
										required: ""
									}, {
										default: v(() => [d(M, {
											modelValue: T.down_payment_amount,
											"onUpdate:modelValue": t[1] ||= (e) => T.down_payment_amount = e,
											type: "number",
											min: "0",
											max: G.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})]),
									_: 1
								}),
								u("div", ue, [t[20] ||= u("span", { class: "text-sm text-body" }, "Financed balance", -1), d(D, {
									amount: J.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])
							])) : g("", !0),
							w.value === 3 ? (c(), l("section", de, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Choose how interest applies to the financed balance.")], -1),
								u("div", fe, [
									B.value.includes("none") ? (c(), y(F, {
										key: 0,
										id: "interest-none",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[2] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "none",
										label: "None"
									}, null, 8, ["modelValue"])) : g("", !0),
									u("div", pe, [B.value.includes("percentage") ? (c(), y(F, {
										key: 0,
										id: "interest-percentage",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[3] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "percentage",
										label: "Percentage"
									}, null, 8, ["modelValue"])) : g("", !0), T.interest_type === "percentage" ? (c(), y(s, {
										key: 1,
										label: "Rate (%)"
									}, {
										default: v(() => [d(M, {
											modelValue: T.interest_rate,
											"onUpdate:modelValue": t[4] ||= (e) => T.interest_rate = e,
											type: "number",
											min: "0",
											max: V.value,
											step: "0.01",
											"inline-addon": "%"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0)]),
									u("div", me, [B.value.includes("fixed") ? (c(), y(F, {
										key: 0,
										id: "interest-fixed",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[5] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "fixed",
										label: "Fixed amount"
									}, null, 8, ["modelValue"])) : g("", !0), T.interest_type === "fixed" ? (c(), y(s, {
										key: 1,
										label: "Interest amount"
									}, {
										default: v(() => [d(M, {
											modelValue: T.interest_amount,
											"onUpdate:modelValue": t[6] ||= (e) => T.interest_amount = e,
											type: "number",
											min: "0",
											step: "0.01"
										}, null, 8, ["modelValue"])]),
										_: 1
									})) : g("", !0)])
								]),
								u("div", he, [u("div", ge, [t[22] ||= u("span", { class: "text-body" }, "Interest amount", -1), d(D, {
									amount: Y.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", _e, [t[23] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
									amount: $.value,
									class: "font-semibold text-primary-500"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", ve, [
								t[31] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								ee.value.includes("automatic") ? (c(), y(F, {
									key: 0,
									id: "schedule-automatic",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "automatic" ? (c(), l("div", ye, [d(P, null, {
									default: v(() => [
										d(s, {
											label: "Installment count",
											required: ""
										}, {
											default: v(() => [d(M, {
												modelValue: T.installment_count,
												"onUpdate:modelValue": t[8] ||= (e) => T.installment_count = e,
												type: "number",
												min: "1",
												max: H.value
											}, null, 8, ["modelValue", "max"])]),
											_: 1
										}),
										d(s, {
											label: "Frequency",
											required: ""
										}, {
											default: v(() => [d(o, {
												modelValue: T.frequency,
												"onUpdate:modelValue": t[9] ||= (e) => T.frequency = e,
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
											default: v(() => [d(M, {
												modelValue: T.first_due_date,
												"onUpdate:modelValue": t[10] ||= (e) => T.first_due_date = e,
												type: "date"
											}, null, 8, ["modelValue"])]),
											_: 1
										})
									]),
									_: 1
								}), u("div", be, [
									t[25] ||= f(" Approximate installment: ", -1),
									d(D, {
										amount: K.value > 0 ? Math.round($.value / K.value) : 0,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"]),
									t[26] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								ee.value.includes("manual") ? (c(), y(F, {
									key: 2,
									id: "schedule-manual",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "manual" ? (c(), l("div", xe, [
									d(P, null, {
										default: v(() => [
											d(s, {
												label: "Installment count",
												required: ""
											}, {
												default: v(() => [d(M, {
													modelValue: T.installment_count,
													"onUpdate:modelValue": t[12] ||= (e) => T.installment_count = e,
													type: "number",
													min: "1",
													max: H.value
												}, null, 8, ["modelValue", "max"])]),
												_: 1
											}),
											d(s, {
												label: "Frequency",
												required: ""
											}, {
												default: v(() => [d(o, {
													modelValue: T.frequency,
													"onUpdate:modelValue": t[13] ||= (e) => T.frequency = e,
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
												default: v(() => [d(M, {
													modelValue: T.first_due_date,
													"onUpdate:modelValue": t[14] ||= (e) => T.first_due_date = e,
													type: "date"
												}, null, 8, ["modelValue"])]),
												_: 1
											})
										]),
										_: 1
									}),
									u("div", Se, [u("table", Ce, [t[27] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", we, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Te, p(t + 1), 1),
										u("td", Ee, [d(M, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", De, [d(M, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: St(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", Oe, [
										u("div", ke, [t[28] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(D, {
											amount: rt.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Ae, [t[29] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
											amount: $.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", je, [t[30] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(D, {
											amount: Math.max(0, it.value),
											class: m(["font-semibold", it.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										rt.value > $.value ? (c(), l("p", Me, " Manual schedule total cannot exceed the financed total. ")) : rt.value < $.value ? (c(), l("p", Ne, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", Pe, [
								t[32] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								z.value.includes("child") ? (c(), y(F, {
									key: 0,
									id: "invoice-generation-child",
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => T.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"])) : g("", !0),
								t[33] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Recommended. Links each generated invoice to the selected parent through the Payment Plan.", -1),
								z.value.includes("independent") ? (c(), y(F, {
									key: 1,
									id: "invoice-generation-independent",
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[16] ||= (e) => T.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "independent",
									label: "Independent invoice"
								}, null, 8, ["modelValue"])) : g("", !0),
								t[34] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Creates a standalone invoice without a parent invoice link.", -1)
							])) : g("", !0),
							w.value === 5 ? (c(), l("section", Fe, [t[43] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Ie, [
								u("div", Le, [t[35] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", Re, p(E.value?.invoice_number), 1)]),
								u("div", ze, [t[36] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Be, p(E.value?.customer?.name || "Customer"), 1)]),
								u("div", Ve, [t[37] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", He, [d(D, { amount: T.original_amount }, null, 8, ["amount"])])]),
								u("div", Ue, [t[38] ||= u("dt", { class: "text-muted" }, "Down payment", -1), u("dd", We, [d(D, { amount: q.value }, null, 8, ["amount"])])]),
								u("div", Ge, [t[39] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", Ke, [d(D, { amount: Y.value }, null, 8, ["amount"])])]),
								u("div", qe, [t[40] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Je, [d(D, { amount: $.value }, null, 8, ["amount"])])]),
								u("div", Ye, [t[41] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Xe, p(K.value), 1)]),
								u("div", Ze, [t[42] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", Qe, p(T.schedule_type) + " (" + p(T.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), rt = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, it = { class: "space-y-5 lg:col-span-2" }, at = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, ot = { class: "space-y-5" }, st = { class: "mb-1 flex justify-between text-sm" }, ct = { class: "font-medium text-heading" }, lt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, ut = { class: "mt-1 text-xs text-muted" }, dt = { class: "mb-1 flex justify-between text-sm" }, ft = { class: "font-medium text-heading" }, pt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, mt = { class: "mt-1 text-xs text-muted" }, ht = { class: "flex flex-wrap items-center justify-between gap-3" }, gt = [
	"aria-label",
	"checked",
	"onChange"
], _t = {
	key: 1,
	class: "text-muted"
}, vt = {
	key: 0,
	class: "font-medium text-body"
}, yt = {
	key: 1,
	class: "text-muted"
}, bt = {
	key: 1,
	class: "flex justify-end gap-2"
}, xt = {
	key: 3,
	class: "text-sm text-muted"
}, St = { class: "space-y-5" }, Ct = { class: "divide-y divide-line-light" }, wt = { class: "flex justify-between gap-4 py-3 text-sm" }, Tt = { class: "flex justify-between gap-4 py-3 text-sm" }, Et = { class: "capitalize text-body" }, Dt = { class: "flex justify-between gap-4 py-3 text-sm" }, Ot = { class: "text-body" }, kt = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, At = { class: "capitalize text-body" }, jt = { class: "flex justify-between gap-4 py-3 text-sm" }, Mt = { class: "text-right text-body" }, Nt = { class: "flex justify-between gap-4 py-3 text-sm" }, Pt = { class: "text-muted" }, Ft = { class: "text-right" }, It = {
	key: 0,
	class: "block text-xs text-muted"
}, Lt = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Rt = { class: "text-body" }, zt = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Bt = { class: "text-body" }, Vt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ht = { class: "text-body" }, Ut = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Wt = { class: "text-body" }, Gt = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Kt = { class: "text-body" }, qt = { class: "space-y-3" }, Jt = { class: "font-medium text-heading" }, Yt = { class: "text-xs text-muted" }, Xt = {
	key: 0,
	class: "text-sm text-muted"
}, Zt = { class: "space-y-4 p-4 md:p-6" }, Qt = { class: "text-sm text-muted" }, $t = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, en = { class: "space-y-4 p-4 md:p-6" }, tn = { class: "flex items-center text-sm font-medium text-heading" }, nn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, rn = { class: "space-y-4 p-4 md:p-6" }, an = {
	key: 1,
	class: "text-sm text-muted"
}, on = { class: "flex justify-between rounded-lg bg-surface-secondary p-4 text-sm" }, sn = { class: "flex justify-end gap-3 border-t border-line-default px-4 py-3.5 md:px-6" }, cn = {
	key: 1,
	class: "flex justify-center py-12"
}, ln = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let r = ne(), i = t(() => Number(R().params.id)), o = t(() => r.currentPlan), s = t(() => r.progress), C = t(() => r.loading), T = t(() => o.value?.installments || []), E = t(() => o.value?.actions), D = n([]), O = n(!1), k = n(!1), A = n(!1), j = n(""), M = n([]), N = n(null), P = n([]), F = n(null), I = t(() => s.value?.financial || {
			paid: 0,
			outstanding: 0,
			total: 0,
			percentage: 0
		}), ee = t(() => s.value?.schedule || {
			paid: 0,
			total: 0,
			percentage: 0
		}), z = t(() => T.value.filter((e) => D.value.includes(e.id) && !e.is_generated)), B = t(() => P.value.reduce((e, t) => e + re(t.amount), 0)), V = t(() => N.value !== null && P.value.length >= 2 && P.value.every((e) => e.dueDate && re(e.amount) > 0) && B.value === N.value.amount), H = [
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
		function te(e) {
			return e.replace("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function W(e) {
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
		function G(e) {
			return e.replaceAll("_", " ").replace(/\b\w/g, (e) => e.toUpperCase());
		}
		function K(e, t) {
			D.value = t ? [...D.value, e] : D.value.filter((t) => t !== e);
		}
		function q(e) {
			return E.value?.merge_installments === !0 && !e.is_generated;
		}
		function J(e) {
			return e.target.checked;
		}
		function Y(e) {
			return e.slice(0, 10);
		}
		function re(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function X(e) {
			return (e / 100).toFixed(2);
		}
		function Z() {
			O.value = !1, k.value = !1, A.value = !1, j.value = "", M.value = [], N.value = null, P.value = [], F.value = null;
		}
		async function Q() {
			await r.fetchPlan(i.value), await r.fetchProgress(i.value), D.value = [], Z();
		}
		async function ie() {
			await r.confirmPlan(i.value), await Q();
		}
		async function ae() {
			window.confirm("Are you sure you want to cancel this payment plan?") && (await r.cancelPlan(i.value), await Q());
		}
		async function oe() {
			window.confirm("Are you sure you want to delete this payment plan?") && (await r.deletePlan(i.value), L().push("/admin/modules/payment-plan"));
		}
		async function se(e) {
			await r.generateInstallmentInvoice(i.value, e.id), await r.fetchProgress(i.value), await r.fetchPlan(i.value);
		}
		async function ce() {
			await r.generateBatchInvoices(i.value), await r.fetchProgress(i.value);
		}
		async function le(e) {
			window.confirm(`Delete installment ${e.installment_number}?`) && (await r.deleteInstallment(i.value, e.id), await r.fetchProgress(i.value));
		}
		function ue() {
			z.value.length < 2 || (j.value = z.value.map((e) => Y(e.due_date)).sort().pop() ?? "", F.value = null, O.value = !0);
		}
		async function de() {
			if (!(z.value.length < 2)) try {
				await r.mergeInstallments(i.value, z.value.map((e) => e.id), j.value || void 0), await r.fetchProgress(i.value), D.value = [], Z();
			} catch {
				F.value = r.error || "Failed to merge installments";
			}
		}
		function fe() {
			z.value.length < 1 || (M.value = z.value.map((e) => ({
				id: e.id,
				installmentNumber: e.installment_number,
				dueDate: Y(e.due_date)
			})), F.value = null, k.value = !0);
		}
		async function pe() {
			if (!(!M.value.length || M.value.some((e) => !e.dueDate))) try {
				await r.rescheduleInstallments(i.value, M.value.map((e) => ({
					id: e.id,
					due_date: e.dueDate
				}))), await r.fetchProgress(i.value), D.value = [], Z();
			} catch {
				F.value = r.error || "Failed to reschedule installments";
			}
		}
		function me(e) {
			let t = Math.floor(e.amount / 2);
			N.value = e, P.value = [{
				dueDate: Y(e.due_date),
				amount: X(t)
			}, {
				dueDate: Y(e.due_date),
				amount: X(e.amount - t)
			}], F.value = null, A.value = !0;
		}
		function he() {
			N.value && P.value.push({
				dueDate: Y(N.value.due_date),
				amount: "0.00"
			});
		}
		function ge(e) {
			P.value.length <= 2 || P.value.splice(e, 1);
		}
		async function _e() {
			if (!(!N.value || !V.value)) try {
				await r.splitInstallment(i.value, N.value.id, P.value.map((e) => ({
					due_date: e.dueDate,
					amount: re(e.amount)
				}))), await r.fetchProgress(i.value), Z();
			} catch {
				F.value = r.error || "Failed to split installment";
			}
		}
		async function ve() {
			window.confirm("Recalculate this schedule?") && (await r.recalculateSchedule(i.value), await r.fetchProgress(i.value));
		}
		return a(() => {
			Q();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), i = _("BaseBreadcrumb"), a = _("BaseButton"), s = _("router-link"), L = _("BasePageHeader"), R = _("BaseErrorAlert"), Y = _("BaseFormatMoney"), ne = _("BaseCard"), re = _("BaseTable"), X = _("BaseInput"), Q = _("BaseInputGroup"), ye = _("BaseModal"), be = _("BaseIcon"), xe = _("BaseSpinner"), Se = _("BasePage");
			return c(), y(Se, null, {
				default: v(() => [
					o.value ? (c(), l(x, { key: 0 }, [
						d(L, { title: o.value.reference }, {
							actions: v(() => [
								E.value?.confirm ? (c(), y(a, {
									key: 0,
									variant: "primary",
									loading: C.value,
									onClick: ie
								}, {
									default: v(() => [...t[1] ||= [f(" Confirm Plan ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								E.value?.generate_invoice ? (c(), y(a, {
									key: 1,
									variant: "primary-outline",
									class: "ml-3",
									loading: C.value,
									onClick: ce
								}, {
									default: v(() => [...t[2] ||= [f(" Generate All Invoices ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0),
								E.value?.merge_installments ? (c(), y(a, {
									key: 2,
									variant: "primary-outline",
									class: "ml-3",
									disabled: z.value.length < 2 || C.value,
									onClick: ue
								}, {
									default: v(() => [...t[3] ||= [f(" Merge Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.reschedule_installments ? (c(), y(a, {
									key: 3,
									variant: "primary-outline",
									class: "ml-3",
									disabled: z.value.length < 1 || C.value,
									onClick: fe
								}, {
									default: v(() => [...t[4] ||= [f(" Reschedule Selected ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.recalculate_schedule ? (c(), y(a, {
									key: 4,
									variant: "primary-outline",
									class: "ml-3",
									disabled: C.value,
									onClick: ve
								}, {
									default: v(() => [...t[5] ||= [f(" Recalculate Schedule ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.cancel ? (c(), y(a, {
									key: 5,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: ae
								}, {
									default: v(() => [...t[6] ||= [f(" Cancel Plan ", -1)]]),
									_: 1
								}, 8, ["disabled"])) : g("", !0),
								E.value?.delete ? (c(), y(a, {
									key: 6,
									variant: "danger",
									class: "ml-3",
									disabled: C.value,
									onClick: oe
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
						u("div", rt, [u("div", it, [
							d(ne, null, {
								header: v(() => [...t[9] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
								default: v(() => [u("div", at, [
									u("div", null, [t[10] ||= u("p", { class: "text-sm text-muted" }, "Original amount", -1), d(Y, {
										amount: o.value.original_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[11] ||= u("p", { class: "text-sm text-muted" }, "Down payment", -1), d(Y, {
										amount: o.value.down_payment_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[12] ||= u("p", { class: "text-sm text-muted" }, "Interest", -1), d(Y, {
										amount: o.value.interest_amount,
										class: "mt-1 block text-xl font-semibold text-heading"
									}, null, 8, ["amount"])]),
									u("div", null, [t[13] ||= u("p", { class: "text-sm text-muted" }, "Financed total", -1), d(Y, {
										amount: o.value.financed_total,
										class: "mt-1 block text-xl font-semibold text-primary-500"
									}, null, 8, ["amount"])])
								])]),
								_: 1
							}),
							d(ne, null, {
								header: v(() => [...t[14] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Progress", -1)]]),
								default: v(() => [u("div", ot, [u("div", null, [
									u("div", st, [t[15] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", ct, p(I.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", lt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, I.value.percentage)}%` })
									}, null, 4)]),
									u("p", ut, [
										d(Y, { amount: I.value.paid }, null, 8, ["amount"]),
										t[16] ||= f(" / ", -1),
										d(Y, { amount: I.value.total }, null, 8, ["amount"]),
										t[17] ||= f(" paid ", -1)
									])
								]), u("div", null, [
									u("div", dt, [t[18] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", ft, p(ee.value.percentage.toFixed(1)) + "%", 1)]),
									u("div", pt, [u("div", {
										class: "h-full bg-primary-500 transition-all",
										style: h({ width: `${Math.min(100, ee.value.percentage)}%` })
									}, null, 4)]),
									u("p", mt, p(ee.value.paid) + " / " + p(ee.value.total) + " installments settled ", 1)
								])])]),
								_: 1
							}),
							d(ne, { "container-class": "p-0" }, {
								header: v(() => [u("div", ht, [t[20] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), E.value?.generate_invoice ? (c(), y(a, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: C.value,
									onClick: ce
								}, {
									default: v(() => [...t[19] ||= [f(" Generate All Missing ", -1)]]),
									_: 1
								}, 8, ["loading"])) : g("", !0)])]),
								default: v(() => [d(re, {
									data: T.value,
									columns: H,
									loading: C.value,
									"placeholder-count": 5
								}, {
									"cell-select": v(({ row: e }) => [q(e.data) ? (c(), l("input", {
										key: 0,
										type: "checkbox",
										"aria-label": `Select installment ${e.data.installment_number}`,
										checked: D.value.includes(e.data.id),
										class: "rounded border-control-border text-primary-600 focus:ring-primary-500",
										onChange: (t) => K(e.data.id, J(t))
									}, null, 40, gt)) : g("", !0)]),
									"cell-due_date": v(({ row: e }) => [f(p(U(e.data.due_date)), 1)]),
									"cell-amount": v(({ row: e }) => [d(Y, { amount: e.data.amount }, null, 8, ["amount"])]),
									"cell-financial_status": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", W(e.data.financial_status)]) }, p(te(e.data.financial_status)), 3)]),
									"cell-paid_amount": v(({ row: e }) => [d(Y, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
									"cell-outstanding_amount": v(({ row: e }) => [u("span", { class: m(e.data.is_overdue && e.data.financial_status !== "paid" ? "font-medium text-alert-error-text" : "") }, [d(Y, { amount: e.data.outstanding_amount }, null, 8, ["amount"])], 2)]),
									"cell-invoice_number": v(({ row: e }) => [e.data.invoice_number && e.data.invoice_id ? (c(), y(s, {
										key: 0,
										to: `/admin/invoices/${e.data.invoice_id}/view`,
										class: "font-medium text-primary-500 hover:text-primary-600"
									}, {
										default: v(() => [f(p(e.data.invoice_number), 1)]),
										_: 2
									}, 1032, ["to"])) : (c(), l("span", _t, "Not generated"))]),
									"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", vt, p(e.data.invoice_reference), 1)) : (c(), l("span", yt, "-"))]),
									"cell-actions": v(({ row: e }) => [E.value?.generate_invoice && !e.data.is_generated ? (c(), y(a, {
										key: 0,
										size: "sm",
										variant: "primary-outline",
										loading: C.value,
										onClick: (t) => se(e.data)
									}, {
										default: v(() => [...t[21] ||= [f(" Generate ", -1)]]),
										_: 1
									}, 8, ["loading", "onClick"])) : E.value?.delete_installment && !e.data.is_generated ? (c(), l("div", bt, [d(a, {
										size: "sm",
										variant: "white",
										disabled: C.value,
										onClick: (t) => me(e.data)
									}, {
										default: v(() => [...t[22] ||= [f(" Split ", -1)]]),
										_: 1
									}, 8, ["disabled", "onClick"]), d(a, {
										size: "sm",
										variant: "danger",
										disabled: C.value,
										onClick: (t) => le(e.data)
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
									}, 8, ["to"])) : e.data.is_generated ? (c(), l("span", xt, "Generated")) : g("", !0)]),
									_: 1
								}, 8, ["data", "loading"])]),
								_: 1
							})
						]), u("div", St, [d(ne, { class: "h-fit" }, {
							header: v(() => [...t[25] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
							default: v(() => [u("dl", Ct, [
								u("div", wt, [t[26] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", W(o.value.state)]) }, p(te(o.value.state)), 3)])]),
								u("div", Tt, [t[27] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", Et, p(o.value.schedule_type), 1)]),
								u("div", Dt, [t[28] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Ot, p(o.value.installment_count), 1)]),
								o.value.frequency ? (c(), l("div", kt, [t[29] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", At, p(o.value.frequency), 1)])) : g("", !0),
								u("div", jt, [t[30] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", Mt, p(o.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
								u("div", Nt, [u("dt", Pt, p(o.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Ft, [d(s, {
									to: `/admin/invoices/${o.value.original_invoice.id}/view`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(o.value.original_invoice.invoice_number), 1)]),
									_: 1
								}, 8, ["to"]), o.value.original_invoice.reference_number ? (c(), l("span", It, p(o.value.original_invoice.reference_number), 1)) : g("", !0)])]),
								o.value.first_due_date ? (c(), l("div", Lt, [t[31] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", Rt, p(U(o.value.first_due_date)), 1)])) : g("", !0),
								o.value.last_due_date ? (c(), l("div", zt, [t[32] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", Bt, p(U(o.value.last_due_date)), 1)])) : g("", !0),
								o.value.confirmed_at ? (c(), l("div", Vt, [t[33] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", Ht, p(U(o.value.confirmed_at)), 1)])) : g("", !0),
								o.value.cancelled_at ? (c(), l("div", Ut, [t[34] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", Wt, p(U(o.value.cancelled_at)), 1)])) : g("", !0),
								o.value.interest_type === "none" ? g("", !0) : (c(), l("div", Gt, [t[35] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Kt, [f(p(o.value.interest_type === "percentage" ? `${o.value.interest_rate / 100}%` : "") + " ", 1), o.value.interest_type === "fixed" ? (c(), y(Y, {
									key: 0,
									amount: o.value.interest_amount
								}, null, 8, ["amount"])) : g("", !0)])]))
							])]),
							_: 1
						}), d(ne, { class: "h-fit" }, {
							header: v(() => [...t[36] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Activity", -1)]]),
							default: v(() => [u("div", qt, [(c(!0), l(x, null, b(o.value.activities, (e) => (c(), l("div", {
								key: e.id,
								class: "text-sm"
							}, [u("div", Jt, p(G(e.action)), 1), u("div", Yt, p(U(e.created_at)), 1)]))), 128)), o.value.activities.length ? g("", !0) : (c(), l("div", Xt, "No activity yet"))])]),
							_: 1
						})])])
					], 64)) : g("", !0),
					d(ye, {
						show: O.value,
						closable: "",
						onClose: Z
					}, {
						header: v(() => [...t[37] ||= [f("Merge installments", -1)]]),
						footer: v(() => [u("div", $t, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Z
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
							onSubmit: S(de, ["prevent"])
						}, [u("div", Zt, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							u("p", Qt, " Combine " + p(z.value.length) + " selected draft installments into one. ", 1),
							d(Q, { label: "Merged due date" }, {
								default: v(() => [d(X, {
									modelValue: j.value,
									"onUpdate:modelValue": t[0] ||= (e) => j.value = e,
									type: "date"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(ye, {
						show: k.value,
						closable: "",
						size: "lg",
						onClose: Z
					}, {
						header: v(() => [...t[40] ||= [f("Reschedule installments", -1)]]),
						footer: v(() => [u("div", nn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Z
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
							onSubmit: S(pe, ["prevent"])
						}, [u("div", en, [F.value ? (c(), y(R, {
							key: 0,
							errors: [F.value]
						}, null, 8, ["errors"])) : g("", !0), (c(!0), l(x, null, b(M.value, (e) => (c(), l("div", {
							key: e.id,
							class: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
						}, [u("div", tn, " Installment " + p(e.installmentNumber), 1), d(Q, { label: "Due date" }, {
							default: v(() => [d(X, {
								modelValue: e.dueDate,
								"onUpdate:modelValue": (t) => e.dueDate = t,
								type: "date"
							}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
							_: 2
						}, 1024)]))), 128))])], 32)]),
						_: 1
					}, 8, ["show"]),
					d(ye, {
						show: A.value,
						closable: "",
						size: "lg",
						onClose: Z
					}, {
						header: v(() => [...t[43] ||= [f("Split installment", -1)]]),
						footer: v(() => [u("div", sn, [d(a, {
							type: "button",
							variant: "primary-outline",
							onClick: Z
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
							onSubmit: S(_e, ["prevent"])
						}, [u("div", rn, [
							F.value ? (c(), y(R, {
								key: 0,
								errors: [F.value]
							}, null, 8, ["errors"])) : g("", !0),
							N.value ? (c(), l("p", an, [
								t[44] ||= f(" Replacement amounts must equal ", -1),
								d(Y, { amount: N.value.amount }, null, 8, ["amount"]),
								t[45] ||= f(". ", -1)
							])) : g("", !0),
							(c(!0), l(x, null, b(P.value, (e, n) => (c(), l("div", {
								key: n,
								class: "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
							}, [
								d(Q, { label: "Due date" }, {
									default: v(() => [d(X, {
										modelValue: e.dueDate,
										"onUpdate:modelValue": (t) => e.dueDate = t,
										type: "date"
									}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
									_: 2
								}, 1024),
								d(Q, { label: "Amount" }, {
									default: v(() => [d(X, {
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
									onClick: (e) => ge(n)
								}, {
									left: v((e) => [d(be, {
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
								onClick: he
							}, {
								left: v((e) => [d(be, {
									name: "PlusIcon",
									class: m(e.class)
								}, null, 8, ["class"])]),
								default: v(() => [t[47] ||= f(" Add installment ", -1)]),
								_: 1
							}),
							u("div", on, [t[48] ||= u("span", { class: "text-body" }, "Replacement total", -1), d(Y, {
								amount: B.value,
								class: m(["font-semibold", N.value && B.value !== N.value.amount ? "text-alert-error-text" : "text-heading"])
							}, null, 8, ["amount", "class"])])
						])], 32)]),
						_: 1
					}, 8, ["show"]),
					!o.value && C.value ? (c(), l("div", cn, [d(xe, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), un = { class: "text-base font-semibold text-heading" }, dn = { class: "font-normal text-muted" }, fn = { class: "space-y-6" }, pn = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, mn = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, hn = { class: "flex flex-wrap items-end gap-3" }, gn = { class: "flex flex-wrap items-end gap-3" }, _n = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, vn = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, yn = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, bn = { class: "overflow-x-auto rounded-lg border border-line-default" }, xn = { class: "min-w-full divide-y divide-line-default" }, Sn = { class: "divide-y divide-line-light" }, Cn = { class: "px-4 py-3 text-sm text-body" }, wn = { class: "px-4 py-3" }, Tn = { class: "px-4 py-3" }, En = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Dn = { class: "flex justify-between" }, On = { class: "flex justify-between" }, kn = { class: "flex justify-between" }, An = {
	key: 0,
	class: "text-alert-error-text"
}, jn = {
	key: 1,
	class: "text-alert-warning-text"
}, Mn = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, Nn = { class: "flex justify-end gap-3" }, Pn = {
	key: 2,
	class: "flex justify-center py-12"
}, Fn = /* @__PURE__ */ s({
	__name: "PaymentPlanEdit",
	setup(e) {
		let o = t(() => R()), s = L(), h = ne(), S = t(() => Number(o.value.params.id)), C = n(null), w = n(!1), T = n(null), E = n(null), D = r({
			reference: "",
			original_amount: 0,
			down_payment_amount: "0",
			interest_type: "none",
			interest_rate: "0",
			interest_amount: "0",
			schedule_type: "automatic",
			installment_count: 12,
			frequency: "monthly",
			first_due_date: ae(),
			invoice_generation_mode: "child"
		}), O = n([]), k = t(() => D.original_amount / 100), A = t(() => Q(D.installment_count)), j = t(() => X(D.down_payment_amount)), N = t(() => D.original_amount - j.value), P = t(() => D.interest_type === "percentage" ? Math.round(N.value * Z(D.interest_rate) / 100) : D.interest_type === "fixed" ? X(D.interest_amount) : 0), F = t(() => N.value + P.value), I = t(() => O.value.reduce((e, t) => e + X(t.amount), 0)), B = t(() => F.value - I.value), V = [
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
		}), te = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), W = t(() => E.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), G = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), K = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, D.interest_type === "percentage" ? Z(D.interest_rate) : 0)), q = t(() => Math.max(E.value?.maximum_installment_count ?? 36, Q(D.installment_count)));
		async function J() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (D.reference = e.reference, D.original_amount = e.original_amount, D.down_payment_amount = String(e.down_payment_amount / 100), D.interest_type = e.interest_type, D.interest_rate = String(e.interest_rate / 100), D.interest_amount = String(e.interest_amount / 100), D.schedule_type = e.schedule_type, D.installment_count = e.installment_count, D.frequency = e.frequency || "monthly", D.first_due_date = e.first_due_date || ae(), D.invoice_generation_mode = e.invoice_generation_mode || "child", O.value = (e.installments || []).map((e) => ({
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
			return re(e, ee());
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
		function ie(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function ae() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), ie(e);
		}
		function oe(e) {
			let t = /* @__PURE__ */ new Date(`${D.first_due_date}T00:00:00`);
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), ie(t);
		}
		function se(e) {
			let t = X(O.value[e]?.amount || 0), n = I.value - t;
			return Math.max(0, F.value - n) / 100;
		}
		async function ce() {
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
				E.value = await U.getSettings(), M(E.value);
			} catch {}
			await Promise.all([z(), J()]);
		}), i(() => [D.schedule_type, D.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = Q(t);
			for (; O.value.length < n;) O.value.push({
				due_date: oe(O.value.length),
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
						header: v(() => [u("h2", un, [f(p(C.value.reference) + " ", 1), u("span", dn, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", Nn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[24] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: ce
						}, {
							default: v(() => [...t[25] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", fn, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", pn, " This plan cannot be modified because its state or financial history is locked. ")),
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
							C.value.actions.edit ? (c(), l("section", mn, [
								t[17] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Interest", -1),
								G.value.includes("none") ? (c(), y(E, {
									key: 0,
									id: "edit-interest-none",
									modelValue: D.interest_type,
									"onUpdate:modelValue": t[2] ||= (e) => D.interest_type = e,
									name: "interest",
									value: "none",
									label: "None"
								}, null, 8, ["modelValue"])) : g("", !0),
								u("div", hn, [G.value.includes("percentage") ? (c(), y(E, {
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
										max: K.value,
										step: "0.01",
										"inline-addon": "%"
									}, null, 8, ["modelValue", "max"])]),
									_: 1
								})) : g("", !0)]),
								u("div", gn, [G.value.includes("fixed") ? (c(), y(E, {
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
							C.value.actions.edit ? (c(), l("section", _n, [
								t[22] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								te.value.includes("automatic") ? (c(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "automatic" ? (c(), l("div", vn, [d(h, null, {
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
								te.value.includes("manual") ? (c(), y(E, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "manual" ? (c(), l("div", yn, [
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
									u("div", bn, [u("table", xn, [t[18] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Sn, [(c(!0), l(x, null, b(O.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Cn, p(t + 1), 1),
										u("td", wn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Tn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: se(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", En, [
										u("div", Dn, [t[19] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: I.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", On, [t[20] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", kn, [t[21] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, B.value),
											class: m(["font-semibold", B.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										I.value > F.value ? (c(), l("p", An, " Manual schedule total cannot exceed the financed total. ")) : I.value < F.value ? (c(), l("p", jn, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", Mn, [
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
					})) : w.value ? (c(), l("div", Pn, [d(L, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), In = { class: "min-w-32" }, Ln = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, Rn = { class: "mt-1 text-xs text-subtle" }, zn = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Bn = /* @__PURE__ */ s({
	__name: "PaymentPlansList",
	setup(e) {
		let r = L(), i = ne(), o = n(""), s = n("ALL"), l = n(!1), b = t(() => i.loading), x = [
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
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), L = _("BaseButton"), R = _("BasePageHeader"), ee = _("BaseInput"), z = _("BaseInputGroup"), B = _("BaseSelectInput"), V = _("BaseFilterWrapper"), H = _("BaseErrorAlert"), U = _("BaseEmptyPlaceholder"), te = _("router-link"), W = _("BaseFormatMoney"), G = _("BaseDropdownItem"), K = _("BaseDropdown"), q = _("BaseTable"), J = _("BaseTablePagination"), Y = _("BasePage");
			return c(), y(Y, null, {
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
					})) : (c(), y(q, {
						key: 2,
						data: S.value,
						columns: E,
						loading: b.value,
						"placeholder-count": 5,
						class: "mt-5"
					}, {
						"cell-reference": v(({ row: e }) => [d(te, {
							to: `/admin/modules/payment-plan/${e.data.id}`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.reference), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-customer_name": v(({ row: e }) => [f(p(e.data.customer_name), 1)]),
						"cell-invoice_number": v(({ row: e }) => [d(te, {
							to: `/admin/invoices/${e.data.original_invoice.id}/view`,
							class: "font-medium text-primary-500 hover:text-primary-600"
						}, {
							default: v(() => [f(p(e.data.original_invoice.invoice_number), 1)]),
							_: 2
						}, 1032, ["to"])]),
						"cell-financed_total": v(({ row: e }) => [d(W, { amount: e.data.financed_total }, null, 8, ["amount"])]),
						"cell-paid_amount": v(({ row: e }) => [d(W, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
						"cell-outstanding_amount": v(({ row: e }) => [d(W, { amount: e.data.outstanding_amount }, null, 8, ["amount"])]),
						"cell-progress": v(({ row: e }) => [u("div", In, [u("div", Ln, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", Rn, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)]) }, p(O(e.data.state)), 3)]),
						"cell-created_at": v(({ row: e }) => [f(p(D(e.data.created_at)), 1)]),
						"cell-actions": v(({ row: e }) => [d(K, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", zn, [d(a, {
								name: "EllipsisHorizontalIcon",
								class: "h-5 w-5"
							})])]),
							default: v(() => [
								d(G, { to: `/admin/modules/payment-plan/${e.data.id}` }, {
									default: v(() => [d(a, {
										name: "EyeIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[7] ||= f(" View ", -1)]),
									_: 1
								}, 8, ["to"]),
								e.data.actions.edit ? (c(), y(G, {
									key: 0,
									to: `/admin/modules/payment-plan/${e.data.id}/edit`
								}, {
									default: v(() => [d(a, {
										name: "PencilIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[8] ||= f(" Edit ", -1)]),
									_: 1
								}, 8, ["to"])) : g("", !0),
								e.data.actions.confirm ? (c(), y(G, {
									key: 1,
									onClick: (t) => j(e.data)
								}, {
									default: v(() => [d(a, {
										name: "CheckCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[9] ||= f(" Confirm Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.generate_invoice ? (c(), y(G, {
									key: 2,
									onClick: (t) => M(e.data)
								}, {
									default: v(() => [d(a, {
										name: "DocumentPlusIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[10] ||= f(" Generate Invoices ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.cancel ? (c(), y(G, {
									key: 3,
									onClick: (t) => N(e.data)
								}, {
									default: v(() => [d(a, {
										name: "XCircleIcon",
										class: "h-5 w-5 me-3 text-subtle group-hover:text-muted"
									}), t[11] ||= f(" Cancel Plan ", -1)]),
									_: 1
								}, 8, ["onClick"])) : g("", !0),
								e.data.actions.delete ? (c(), y(G, {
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
					T.value.totalPages > 1 ? (c(), y(J, {
						key: 3,
						pagination: T.value,
						onPageChange: A
					}, null, 8, ["pagination"])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), Vn = { class: "space-y-6" }, Hn = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, Un = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Wn = { class: "space-y-4" }, Gn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Kn = { class: "grid gap-4 md:grid-cols-2" }, qn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Jn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Yn = { class: "space-y-5" }, Xn = { class: "flex flex-wrap gap-4" }, Zn = { class: "flex flex-wrap gap-4" }, Qn = { class: "flex flex-wrap gap-4" }, $n = { class: "flex flex-wrap gap-4" }, er = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, tr = { class: "flex flex-wrap gap-4" }, nr = { class: "space-y-4" }, rr = { class: "space-y-4" }, ir = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, ar = { class: "space-y-5" }, or = { class: "rounded-lg border border-line-light p-4 space-y-4" }, sr = { class: "flex items-center justify-between" }, cr = { class: "flex flex-wrap gap-4" }, lr = { class: "flex flex-wrap gap-4" }, ur = { class: "rounded-lg border border-line-light p-4 space-y-4" }, dr = { class: "flex items-center justify-between" }, fr = { class: "flex flex-wrap gap-4" }, pr = { class: "flex flex-wrap gap-4" }, mr = { class: "space-y-4" }, hr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, gr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, _r = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, vr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, yr = { class: "space-y-4" }, br = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, xr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Sr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Cr = { class: "flex justify-end" }, wr = /* @__PURE__ */ s({
	__name: "PaymentPlanSettings",
	setup(e) {
		let i = n(!0), o = n(!1), s = n(null), p = n(!1), m = r({
			enable_payment_plans: !0,
			default_invoice_relationship: "child",
			default_schedule_mode: "automatic",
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
				let e = await U.getSettings();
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
				let e = await U.updateSettings({ ...m });
				Object.assign(m, e), M(e), p.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(N), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), E = _("BaseSelectInput"), M = _("BaseInputGroup"), N = _("BaseInput"), F = _("BaseInputGrid"), I = _("BaseCheckbox"), L = _("BaseTextarea"), R = _("BaseButton");
			return c(), l("div", Vn, [
				t[77] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure defaults, validation limits, references, and invoice automation for this company. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				p.value ? (c(), l("div", Hn, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", Un, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(P, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[53] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", Wn, [u("div", Gn, [t[54] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: m.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => m.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", Kn, [u("div", qn, [t[55] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: m.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => m.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", Jn, [t[56] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
							modelValue: m.show_create_payment_plan_on_invoice_create,
							"onUpdate:modelValue": t[2] ||= (e) => m.show_create_payment_plan_on_invoice_create = e
						}, null, 8, ["modelValue"])])])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[57] ||= [u("h3", { class: "font-semibold text-heading" }, "Defaults", -1)]]),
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
						})]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[58] ||= [u("h3", { class: "font-semibold text-heading" }, "Limits and validation", -1)]]),
						default: v(() => [u("div", Yn, [
							d(M, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Xn, [d(I, {
									"model-value": m.allowed_schedule_modes.includes("automatic"),
									label: "Automatic",
									"onUpdate:modelValue": t[11] ||= (e) => D("automatic")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.allowed_schedule_modes.includes("manual"),
									label: "Manual",
									"onUpdate:modelValue": t[12] ||= (e) => D("manual")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed invoice relationships" }, {
								default: v(() => [u("div", Zn, [d(I, {
									"model-value": m.allowed_invoice_relationship_modes.includes("child"),
									label: "Child invoice of parent",
									"onUpdate:modelValue": t[13] ||= (e) => O("child")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.allowed_invoice_relationship_modes.includes("independent"),
									label: "Independent invoice",
									"onUpdate:modelValue": t[14] ||= (e) => O("independent")
								}, null, 8, ["model-value"])])]),
								_: 1
							}),
							d(M, { label: "Allowed interest types" }, {
								default: v(() => [u("div", Qn, [
									d(I, {
										"model-value": m.allowed_interest_types.includes("none"),
										label: "None",
										"onUpdate:modelValue": t[15] ||= (e) => k("none")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_interest_types.includes("percentage"),
										label: "Percentage",
										"onUpdate:modelValue": t[16] ||= (e) => k("percentage")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_interest_types.includes("fixed"),
										label: "Fixed amount",
										"onUpdate:modelValue": t[17] ||= (e) => k("fixed")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							}),
							d(M, { label: "Allowed frequencies" }, {
								default: v(() => [u("div", $n, [(c(), l(x, null, b(h, (e) => d(I, {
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
											"onUpdate:modelValue": t[18] ||= (e) => m.maximum_interest_percentage = e,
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
											"onUpdate:modelValue": t[19] ||= (e) => m.maximum_installment_count = e,
											type: "number",
											min: "1"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Overdue grace period (days)" }, {
										default: v(() => [d(N, {
											modelValue: m.overdue_grace_period_days,
											"onUpdate:modelValue": t[20] ||= (e) => m.overdue_grace_period_days = e,
											type: "number",
											min: "0"
										}, null, 8, ["modelValue"])]),
										_: 1
									}),
									d(M, { label: "Minimum down payment type" }, {
										default: v(() => [d(E, {
											modelValue: m.minimum_down_payment_type,
											"onUpdate:modelValue": t[21] ||= (e) => m.minimum_down_payment_type = e,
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
											"onUpdate:modelValue": t[22] ||= (e) => m.minimum_down_payment_value = e,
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
							u("div", er, [t[59] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require down payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: m.require_down_payment,
								"onUpdate:modelValue": t[23] ||= (e) => m.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Allowed parent invoice statuses" }, {
								default: v(() => [u("div", tr, [
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("SENT"),
										label: "Sent",
										"onUpdate:modelValue": t[24] ||= (e) => T("SENT")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("VIEWED"),
										label: "Viewed",
										"onUpdate:modelValue": t[25] ||= (e) => T("VIEWED")
									}, null, 8, ["model-value"]),
									d(I, {
										"model-value": m.allowed_parent_invoice_statuses.includes("PARTIALLY_PAID"),
										label: "Partially paid",
										"onUpdate:modelValue": t[26] ||= (e) => T("PARTIALLY_PAID")
									}, null, 8, ["model-value"])
								])]),
								_: 1
							})
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[60] ||= [u("h3", { class: "font-semibold text-heading" }, "References and invoice content", -1)]]),
						default: v(() => [u("div", nr, [
							d(M, { label: "Payment Plan reference format" }, {
								default: v(() => [d(N, {
									modelValue: m.payment_plan_reference_format,
									"onUpdate:modelValue": t[27] ||= (e) => m.payment_plan_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Installment invoice reference format" }, {
								default: v(() => [d(N, {
									modelValue: m.installment_invoice_reference_format,
									"onUpdate:modelValue": t[28] ||= (e) => m.installment_invoice_reference_format = e
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							d(M, { label: "Generated invoice item name" }, {
								default: v(() => [d(L, {
									modelValue: m.generated_invoice_item_name_template,
									"onUpdate:modelValue": t[29] ||= (e) => m.generated_invoice_item_name_template = e,
									rows: "2"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							t[61] ||= u("p", { class: "text-xs text-muted" }, "Invoice numbers continue to use InvoiceShelf's standard sequence.", -1)
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[62] ||= [u("h3", { class: "font-semibold text-heading" }, "Generated invoice delivery", -1)]]),
						default: v(() => [u("div", rr, [
							d(F, null, {
								default: v(() => [d(M, { label: "Template source" }, {
									default: v(() => [d(E, {
										modelValue: m.generated_invoice_template_source,
										"onUpdate:modelValue": t[30] ||= (e) => m.generated_invoice_template_source = e,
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
										"onUpdate:modelValue": t[31] ||= (e) => m.generated_invoice_attachment = e,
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
							u("div", ir, [t[63] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically email generated invoices"), u("div", { class: "text-sm text-muted" }, "Sending remains separate from the invoice status.")], -1), d(r, {
								modelValue: m.automatically_email_generated_invoices,
								"onUpdate:modelValue": t[32] ||= (e) => m.automatically_email_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Generated invoice notes template" }, {
								default: v(() => [d(L, {
									modelValue: m.generated_invoice_notes_template,
									"onUpdate:modelValue": t[33] ||= (e) => m.generated_invoice_notes_template = e,
									rows: "3"
								}, null, 8, ["modelValue"])]),
								_: 1
							})
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[64] ||= [u("h3", { class: "font-semibold text-heading" }, "Notifications", -1)]]),
						default: v(() => [u("div", ar, [u("div", or, [u("div", sr, [t[65] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
							modelValue: m.notify_before_installment_due,
							"onUpdate:modelValue": t[34] ||= (e) => m.notify_before_installment_due = e
						}, null, 8, ["modelValue"])]), m.notify_before_installment_due ? (c(), y(F, { key: 0 }, {
							default: v(() => [
								d(M, { label: "Days before due date" }, {
									default: v(() => [d(N, {
										modelValue: m.notify_before_installment_due_days,
										"onUpdate:modelValue": t[35] ||= (e) => m.notify_before_installment_due_days = e,
										type: "number",
										min: "1"
									}, null, 8, ["modelValue"])]),
									_: 1
								}),
								d(M, { label: "Recipients" }, {
									default: v(() => [u("div", cr, [d(I, {
										"model-value": m.notify_before_installment_due_recipients.includes("customer"),
										label: "Customer",
										"onUpdate:modelValue": t[36] ||= (e) => A(m.notify_before_installment_due_recipients, "customer")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": m.notify_before_installment_due_recipients.includes("company_users"),
										label: "Company users",
										"onUpdate:modelValue": t[37] ||= (e) => A(m.notify_before_installment_due_recipients, "company_users")
									}, null, 8, ["model-value"])])]),
									_: 1
								}),
								d(M, { label: "Channels" }, {
									default: v(() => [u("div", lr, [d(I, {
										"model-value": m.notify_before_installment_due_channels.includes("email"),
										label: "Email",
										"onUpdate:modelValue": t[38] ||= (e) => j(m.notify_before_installment_due_channels, "email")
									}, null, 8, ["model-value"]), d(I, {
										"model-value": m.notify_before_installment_due_channels.includes("in_app"),
										label: "In-app",
										"onUpdate:modelValue": t[39] ||= (e) => j(m.notify_before_installment_due_channels, "in_app")
									}, null, 8, ["model-value"])])]),
									_: 1
								})
							]),
							_: 1
						})) : g("", !0)]), u("div", ur, [u("div", dr, [t[66] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients after invoice creation succeeds.")], -1), d(r, {
							modelValue: m.notify_when_installment_invoice_generated,
							"onUpdate:modelValue": t[40] ||= (e) => m.notify_when_installment_invoice_generated = e
						}, null, 8, ["modelValue"])]), m.notify_when_installment_invoice_generated ? (c(), y(F, { key: 0 }, {
							default: v(() => [d(M, { label: "Recipients" }, {
								default: v(() => [u("div", fr, [d(I, {
									"model-value": m.notify_when_installment_invoice_generated_recipients.includes("customer"),
									label: "Customer",
									"onUpdate:modelValue": t[41] ||= (e) => A(m.notify_when_installment_invoice_generated_recipients, "customer")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.notify_when_installment_invoice_generated_recipients.includes("company_users"),
									label: "Company users",
									"onUpdate:modelValue": t[42] ||= (e) => A(m.notify_when_installment_invoice_generated_recipients, "company_users")
								}, null, 8, ["model-value"])])]),
								_: 1
							}), d(M, { label: "Channels" }, {
								default: v(() => [u("div", pr, [d(I, {
									"model-value": m.notify_when_installment_invoice_generated_channels.includes("email"),
									label: "Email",
									"onUpdate:modelValue": t[43] ||= (e) => j(m.notify_when_installment_invoice_generated_channels, "email")
								}, null, 8, ["model-value"]), d(I, {
									"model-value": m.notify_when_installment_invoice_generated_channels.includes("in_app"),
									label: "In-app",
									"onUpdate:modelValue": t[44] ||= (e) => j(m.notify_when_installment_invoice_generated_channels, "in_app")
								}, null, 8, ["model-value"])])]),
								_: 1
							})]),
							_: 1
						})) : g("", !0)])])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[67] ||= [u("h3", { class: "font-semibold text-heading" }, "Customer portal", -1)]]),
						default: v(() => [u("div", mr, [
							u("div", hr, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: m.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[45] ||= (e) => m.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", gr, [t[69] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show scheduled installments that do not yet have invoices.")], -1), d(r, {
								modelValue: m.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[46] ||= (e) => m.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", _r, [t[70] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow invoice downloads"), u("div", { class: "text-sm text-muted" }, "Allow customers to download generated installment invoices.")], -1), d(r, {
								modelValue: m.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[47] ||= (e) => m.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", vr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show financial breakdown"), u("div", { class: "text-sm text-muted" }, "Show interest and down-payment amounts in the portal.")], -1), d(r, {
								modelValue: m.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[48] ||= (e) => m.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[72] ||= [u("h3", { class: "font-semibold text-heading" }, "Automation and lifecycle", -1)]]),
						default: v(() => [u("div", yr, [
							u("div", br, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "The scheduler creates eligible installment invoices.")], -1), d(r, {
								modelValue: m.automatically_generate_due_invoices,
								"onUpdate:modelValue": t[49] ||= (e) => m.automatically_generate_due_invoices = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Generate before due date (days)" }, {
								default: v(() => [d(N, {
									modelValue: m.generate_invoices_before_due_days,
									"onUpdate:modelValue": t[50] ||= (e) => m.generate_invoices_before_due_days = e,
									type: "number",
									min: "0"
								}, null, 8, ["modelValue"])]),
								_: 1
							}),
							u("div", xr, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Financial activity still locks unsafe changes.")], -1), d(r, {
								modelValue: m.allow_editing_active_plans,
								"onUpdate:modelValue": t[51] ||= (e) => m.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", Sr, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with financial activity remain protected.")], -1), d(r, {
								modelValue: m.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[52] ||= (e) => m.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", Cr, [d(R, {
						type: "submit",
						variant: "primary",
						loading: o.value,
						disabled: o.value
					}, {
						default: v(() => [...t[76] ||= [f("Save settings", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 32))
			]);
		};
	}
});
//#endregion
//#region Modules/PaymentPlan/resources/scripts/routes.ts
function Tr(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(wr),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(Bn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T($),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(ln),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(Fn),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var Er = {
	key: 0,
	class: "mx-6 mt-5 rounded-xl border border-line-default bg-surface p-4"
}, Dr = { class: "flex flex-wrap items-start justify-between gap-3" }, Or = { class: "text-base font-semibold text-heading" }, kr = { class: "mt-1 text-sm text-subtle" }, Ar = {
	key: 1,
	class: "text-right text-sm"
}, jr = { class: "font-semibold text-heading" }, Mr = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, Nr = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, Pr = { class: "font-semibold text-heading" }, Fr = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, Ir = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, Lr = { class: "flex flex-wrap items-center justify-between gap-3" }, Rr = { class: "flex flex-wrap items-center gap-5" }, zr = { class: "mt-4" }, Br = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, Vr = {
	key: 1,
	class: "space-y-3"
}, Hr = { class: "grid gap-3 md:grid-cols-3" }, Ur = { class: "overflow-x-auto rounded-lg border border-line-default" }, Wr = { class: "min-w-full divide-y divide-line-light text-sm" }, Gr = { class: "divide-y divide-line-light" }, Kr = { class: "w-12 px-3 py-2 text-body" }, qr = { class: "min-w-44 px-3 py-2" }, Jr = { class: "min-w-44 px-3 py-2" }, Yr = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Xr = { class: "ms-2 font-semibold text-heading" }, Zr = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Qr = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, $r = { class: "grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" }, ei = { class: "rounded-lg border border-line-light p-4" }, ti = { class: "mt-3 flex flex-wrap gap-x-5 gap-y-3" }, ni = { class: "grid gap-2 text-sm sm:grid-cols-3" }, ri = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ii = { class: "font-semibold text-heading" }, ai = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, oi = { class: "font-semibold text-heading" }, si = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, ci = { class: "text-subtle" }, li = { class: "font-semibold text-heading" }, ui = /* @__PURE__ */ s({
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
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => N()?.allowed_invoice_relationship_modes ?? ["child", "independent"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), F = t(() => Math.max(0, Math.round(n.context.total()))), I = t(() => Math.min(F.value, W(r.downPaymentAmount))), L = t(() => C.value / 100), R = t(() => Math.max(0, F.value - I.value)), ee = t(() => r.interestType === "percentage" ? Math.round(R.value * G(r.interestRate) / 100) : r.interestType === "fixed" ? W(r.interestAmount) : 0), z = t(() => R.value + ee.value), B = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(z.value / e);
		}), V = t(() => r.manualInstallments.reduce((e, t) => e + W(t.amount), 0)), H = t(() => z.value - V.value), te = t(() => n.context.currency());
		function W(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function G(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function K(e) {
			return re(e, te.value);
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
		function ne() {
			let e = q(), t = Math.floor(z.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? z.value - n : t;
				r.amount = String(Math.max(0, a) / 100), n += a;
			});
		}
		function X(e = !1, t = !0) {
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
			}), t && ne();
		}
		function Z(e) {
			let t = W(r.manualInstallments[e]?.amount ?? 0), n = V.value - t;
			return Math.max(0, z.value - n) / 100;
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && X();
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && X(!0, !1);
		}), i(z, () => {
			r.scheduleType === "manual" && X();
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await U.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || C.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), C = _("BaseRadio");
			return k.value && (e.showToggle || w(r).enabled) ? (c(), l("section", Er, [u("div", Dr, [u("div", null, [u("h2", Or, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", kr, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", Ar, [n[17] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", jr, p(K(F.value)), 1)]))]), w(r).enabled ? (c(), l("div", Mr, [
				e.showToggle ? (c(), l("div", Nr, [n[18] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", Pr, p(K(F.value)), 1)])) : g("", !0),
				u("div", Fr, [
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
				u("div", Ir, [u("div", Lr, [n[19] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", Rr, [D.value.includes("automatic") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", zr, [w(r).scheduleType === "automatic" ? (c(), l("div", Br, [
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
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", Vr, [
					u("div", Hr, [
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
					u("div", Ur, [u("table", Wr, [n[20] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", Gr, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", Kr, p(t + 1), 1),
						u("td", qr, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", Jr, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: "0.01",
							max: Z(t),
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"max"
						])])
					]))), 128))])])]),
					u("div", Yr, [u("div", null, [n[21] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Xr, p(K(V.value)), 1)]), u("div", null, [n[22] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", H.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(K(Math.abs(H.value))), 3)])]),
					H.value > 0 ? (c(), l("p", Zr, " Manual installment amounts must allocate the full financed total. ")) : H.value < 0 ? (c(), l("p", Qr, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", $r, [u("div", ei, [n[23] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Generated invoice relationship", -1), u("div", ti, [O.value.includes("child") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", ni, [
					u("div", ri, [n[24] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", ii, p(K(R.value)), 1)]),
					u("div", ai, [n[25] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", oi, p(K(ee.value)), 1)]),
					u("div", si, [u("div", ci, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", li, p(K(w(r).scheduleType === "automatic" ? B.value : V.value)), 1)])
				])])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), di = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, fi = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", di, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), pi = /* @__PURE__ */ s({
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
				o.value = (await U.byInvoice(e)).data;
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
}), mi = { class: "flex flex-wrap items-center justify-between gap-3" }, hi = { class: "divide-y divide-line-light" }, gi = { class: "mt-1 text-xs text-muted" }, _i = { class: "mt-1 text-xs text-body" }, vi = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, yi = {
	key: 1,
	class: "font-medium text-body"
}, bi = {
	key: 1,
	class: "mt-1 text-xs text-muted"
}, xi = { class: "font-medium text-body" }, Si = { class: "flex items-center gap-2" }, Ci = /* @__PURE__ */ s({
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
				o.value = (await U.byInvoice(e)).data, s.value = !0;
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
				header: v(() => [u("div", mi, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", hi, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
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
					u("div", gi, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1),
					u("div", _i, p(e.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1),
					e.invoice_generation_mode === "child" ? (c(), l("div", vi, [t[2] ||= f(" Parent invoice: ", -1), e.original_invoice.id === a.value.id ? (c(), l("span", yi, "This invoice")) : (c(), y(r, {
						key: 0,
						to: `/admin/invoices/${e.original_invoice.id}/view`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.original_invoice.invoice_number), 1)]),
						_: 2
					}, 1032, ["to"]))])) : g("", !0),
					S(e) ? (c(), l("div", bi, [t[3] ||= f(" Installment reference: ", -1), u("span", xi, p(S(e)?.invoice_reference || "-"), 1)])) : g("", !0)
				]), u("div", Si, [d(i, {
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
}), wi = /* @__PURE__ */ s({
	__name: "InvoicePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let r = e, i = n(!0), o = n(!1), s = n([]), u = t(() => r.context.invoice()), p = t(() => s.value[0] ?? null), m = t(() => {
			let e = u.value;
			return !i.value && o.value && p.value === null && e !== null && r.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && e.type === "INVOICE" && e.due_amount > 0 && e.paid_status !== "PAID" && e.related_invoice_id == null;
		});
		async function h() {
			let e = u.value;
			if (!e || !r.context.can("payment-plan:view")) {
				i.value = !1;
				return;
			}
			try {
				s.value = (await U.byInvoice(e.id)).data, o.value = !0;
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
function Ti(e) {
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
		component: wi
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: pi
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: fi
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: ui,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await U.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), Ei(A.downPaymentAmount)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(Di(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? Ei(A.interestAmount) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					invoice_generation_mode: A.invoiceGenerationMode,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: Ei(e.amount)
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", Oi(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: Ci,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function Ei(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function Di(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function Oi(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), U.setClient(n.client), Tr(n), Ti(n), U.getSettings().then(M).catch(() => void 0);
});
//#endregion
