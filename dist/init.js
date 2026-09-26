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
var U = "/api/v1/payment-plans", W = {
	client: null,
	setClient(e) {
		this.client = e;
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
		return (await (this.client ?? I()).get(`${U}/by-invoice/${e}`)).data;
	},
	async create(e) {
		return (await (this.client ?? I()).post(U, e)).data.data;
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
	async getProgress(e) {
		return (await (this.client ?? I()).get(`${U}/${e}/progress`)).data;
	},
	async listInstallments(e) {
		let t = await (this.client ?? I()).get(`${U}/${e}/installments`);
		return Array.isArray(t.data) ? t.data : t.data.data ?? [];
	},
	async generateInvoice(e, t) {
		return { invoice: (await (this.client ?? I()).post(`${U}/${e}/installments/${t}/generate-invoice`)).data.invoice };
	},
	async generateBatchInvoices(e) {
		return (await (this.client ?? I()).post(`${U}/${e}/installments/generate-batch`)).data;
	},
	async getSettings() {
		return (await (this.client ?? I()).get(`${U}/settings`)).data.data;
	},
	async updateSettings(e) {
		return (await (this.client ?? I()).put(`${U}/settings`, e)).data.data;
	}
}, ee = { async list() {
	return (await I().get("/api/v1/invoices", { params: { limit: "all" } })).data;
} }, G = n([]), K = n(null), q = n(null), J = n(!1), Y = n(null), X = n({
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0
});
function te() {
	let e = t(() => G.value);
	async function n(e = {}) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.list(e);
			G.value = t.data, t.meta && (X.value = t.meta);
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch payment plans", e;
		} finally {
			J.value = !1;
		}
	}
	async function i(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.get(e);
			return K.value = t, t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function a(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.create(e);
			return G.value.unshift(t), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to create payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function o(e, t) {
		J.value = !0, Y.value = null;
		try {
			let n = await W.update(e, t), r = G.value.findIndex((t) => t.id === e);
			return r !== -1 && (G.value[r] = n), K.value?.id === e && (K.value = n), n;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to update payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function s(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.confirm(e), n = G.value.findIndex((t) => t.id === e);
			return n !== -1 && (G.value[n] = t), K.value?.id === e && (K.value = t), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to confirm payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function c(e) {
		J.value = !0, Y.value = null;
		try {
			await W.cancel(e);
			let t = G.value.findIndex((t) => t.id === e);
			t !== -1 && (G.value[t].status = "cancelled"), K.value?.id === e && (K.value.status = "cancelled");
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to cancel payment plan", e;
		} finally {
			J.value = !1;
		}
	}
	async function l(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.getProgress(e);
			return q.value = t, t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to fetch progress", e;
		} finally {
			J.value = !1;
		}
	}
	async function u(e, t) {
		J.value = !0, Y.value = null;
		try {
			let n = await W.generateInvoice(e, t);
			return await i(e), n;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to generate installment invoice", e;
		} finally {
			J.value = !1;
		}
	}
	async function d(e) {
		J.value = !0, Y.value = null;
		try {
			let t = await W.generateBatchInvoices(e);
			return await i(e), t;
		} catch (e) {
			throw Y.value = e.response?.data?.message || "Failed to generate batch invoices", e;
		} finally {
			J.value = !1;
		}
	}
	function f() {
		K.value = null, q.value = null;
	}
	function p() {
		Y.value = null;
	}
	return r({
		plans: G,
		currentPlan: K,
		progress: q,
		loading: J,
		error: Y,
		pagination: X,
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
function ne(e, t) {
	let n = t?.precision ?? 2, r = t?.symbol ?? "$", i = t?.thousand_separator ?? ",", a = t?.decimal_separator ?? ".", o = (e / 100).toFixed(n).split(".");
	return `${r} ${o[0].replace(/\B(?=(\d{3})+(?!\d))/g, i)}${n ? a + (o[1] ?? "") : ""}`;
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/pages/PaymentPlanCreate.vue?vue&type=script&setup=true&lang.ts
var Z = { class: "flex flex-wrap items-center justify-between gap-4" }, re = { class: "text-lg font-medium text-heading" }, ie = {
	class: "flex items-center gap-2 overflow-x-auto pb-1",
	"aria-label": "Payment plan steps"
}, ae = { class: "space-y-6" }, oe = {
	key: 0,
	class: "space-y-4"
}, se = {
	key: 0,
	class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted"
}, ce = {
	key: 1,
	class: "divide-y divide-line-light rounded-lg border border-line-default"
}, le = { class: "mt-1 text-sm text-muted" }, ue = {
	key: 1,
	class: "space-y-4"
}, de = { class: "flex items-center justify-between rounded-lg bg-surface-secondary p-4" }, fe = {
	key: 2,
	class: "space-y-4"
}, pe = { class: "space-y-4" }, me = { class: "flex flex-wrap items-end gap-3" }, he = { class: "flex flex-wrap items-end gap-3" }, ge = { class: "space-y-2 rounded-lg bg-surface-secondary p-4" }, _e = { class: "flex justify-between text-sm" }, ve = { class: "flex justify-between text-sm" }, ye = {
	key: 3,
	class: "space-y-4"
}, be = {
	key: 1,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, xe = { class: "rounded-lg bg-surface-secondary p-4 text-sm text-muted" }, Se = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, Ce = { class: "overflow-x-auto rounded-lg border border-line-default" }, we = { class: "min-w-full divide-y divide-line-default" }, Te = { class: "divide-y divide-line-light" }, Ee = { class: "whitespace-nowrap px-4 py-3 text-sm text-body" }, De = { class: "px-4 py-3" }, Oe = { class: "px-4 py-3" }, ke = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, Ae = { class: "flex justify-between" }, je = { class: "flex justify-between" }, Me = { class: "flex justify-between" }, Ne = {
	key: 0,
	class: "text-alert-error-text"
}, Pe = {
	key: 1,
	class: "text-alert-warning-text"
}, Fe = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, Ie = {
	key: 5,
	class: "space-y-4"
}, Le = { class: "divide-y divide-line-light rounded-lg border border-line-default" }, Re = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, ze = { class: "font-medium text-heading" }, Be = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ve = { class: "font-medium text-heading" }, He = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ue = { class: "font-medium text-heading" }, We = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ge = { class: "font-medium text-heading" }, Ke = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, qe = { class: "font-medium text-heading" }, Je = { class: "flex justify-between gap-4 border-t border-line-default px-4 py-3 text-sm" }, Ye = { class: "font-semibold text-primary-500" }, Xe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, Ze = { class: "font-medium text-heading" }, Qe = { class: "flex justify-between gap-4 px-4 py-3 text-sm" }, $e = { class: "font-medium capitalize text-heading" }, et = { class: "flex flex-wrap items-center justify-between gap-3" }, tt = { key: 1 }, nt = { class: "flex gap-3" }, rt = 5, Q = /* @__PURE__ */ s({
	__name: "PaymentPlanCreate",
	setup(e) {
		let o = L(), s = t(() => R()), h = te(), S = n(!1), C = n(null), w = n(1), T = r({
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
		}), z = t(() => j.value?.allowed_schedule_modes ?? ["automatic", "manual"]), B = t(() => j.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), V = t(() => j.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), H = t(() => j.value?.maximum_interest_percentage ?? 100), U = t(() => j.value?.maximum_installment_count ?? 36), G = t(() => {
			let e = j.value;
			return e ? e.minimum_down_payment_type === "percentage" ? Math.round(T.original_amount * e.minimum_down_payment_value / 100) : Math.round(e.minimum_down_payment_value * 100) : 0;
		}), K = t(() => T.original_amount / 100), q = t(() => _t(T.installment_count)), J = t(() => $(T.down_payment_amount)), Y = t(() => T.original_amount - J.value), X = t(() => T.interest_type === "percentage" ? Math.round(Y.value * gt(T.interest_rate) / 100) : T.interest_type === "fixed" ? $(T.interest_amount) : 0), Q = t(() => Y.value + X.value), it = t(() => A.value.reduce((e, t) => e + $(t.amount), 0)), at = t(() => Q.value - it.value);
		async function ot() {
			try {
				let e = await ee.list(), t = await W.list({ limit: "all" }), n = /* @__PURE__ */ new Set();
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
				i && D.value.some((e) => e.id === i) && (T.original_invoice_id = i, await st());
			} catch (e) {
				console.error("Failed to load invoices", e);
			}
		}
		async function st() {
			let e = D.value.find((e) => e.id === T.original_invoice_id);
			if (O.value = [], !e) {
				E.value = null;
				return;
			}
			E.value = e, T.original_amount = e.total, T.reference = "", T.down_payment_amount = String(G.value / 100), T.first_due_date = P(j.value, e.invoice_date, e.due_date), k.value = !0;
			try {
				O.value = (await W.byInvoice(e.id)).data;
			} catch (e) {
				console.error("Failed to load linked payment plans", e);
			} finally {
				k.value = !1;
			}
		}
		function ct() {
			return T.original_invoice_id !== null;
		}
		function lt() {
			let e = $(T.down_payment_amount);
			return e >= G.value && e <= T.original_amount;
		}
		function ut() {
			if (T.interest_type === "percentage") {
				let e = gt(T.interest_rate);
				return e >= 0 && e <= H.value;
			}
			return T.interest_type === "fixed" ? $(T.interest_amount) >= 0 : !0;
		}
		function dt() {
			return Q.value <= 0 ? !0 : T.schedule_type === "automatic" ? q.value > 0 && q.value <= U.value && !!T.first_due_date : q.value > 0 && q.value <= U.value && A.value.length === q.value && A.value.every((e) => e.due_date && $(e.amount) > 0) && it.value === Q.value;
		}
		function ft() {
			return ct() && lt() && ut() && dt();
		}
		function pt() {
			w.value < rt && w.value++;
		}
		function mt() {
			w.value > 1 && w.value--;
		}
		async function ht() {
			if (!ft()) {
				C.value = "Please complete all required fields";
				return;
			}
			S.value = !0, C.value = null;
			try {
				let e = T.schedule_type === "manual" && A.value[0]?.due_date || T.first_due_date, t = {
					original_invoice_id: T.original_invoice_id,
					down_payment_amount: $(T.down_payment_amount),
					interest_type: T.interest_type,
					interest_rate: T.interest_type === "percentage" ? Math.round(gt(T.interest_rate) * 100) : 0,
					interest_amount: T.interest_type === "fixed" ? $(T.interest_amount) : 0,
					schedule_type: T.schedule_type,
					installment_count: q.value,
					frequency: T.frequency,
					first_due_date: e,
					installments: T.schedule_type === "manual" ? A.value.map((e) => ({
						due_date: e.due_date,
						amount: $(e.amount)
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
		function $(e) {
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
			return ne(e, t ?? E.value?.currency ?? E.value?.customer?.currency);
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
			let t = $(A.value[e]?.amount || 0), n = it.value - t;
			return Math.max(0, Q.value - n) / 100;
		}
		return a(async () => {
			try {
				j.value = await W.getSettings(), M(j.value), T.schedule_type = j.value.default_schedule_mode, T.frequency = j.value.default_frequency, T.interest_type = j.value.default_interest_type, T.invoice_generation_mode = j.value.default_invoice_relationship, T.installment_count = Math.min(j.value.default_installment_count, j.value.maximum_installment_count), T.first_due_date = P(j.value);
			} catch (e) {
				console.error("Failed to load Payment Plan settings", e);
			}
			ot();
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
			return c(), y(R, { class: "mx-auto max-w-7xl" }, {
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
						header: v(() => [u("div", Z, [u("h2", re, " Step " + p(w.value) + " of " + p(rt), 1), u("div", ie, [(c(), l(x, null, b(rt, (e) => (c(), l(x, { key: e }, [u("span", { class: m(["flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium", e <= w.value ? "bg-primary-500 text-white" : "bg-surface-muted text-subtle"]) }, p(e), 3), e < rt ? (c(), l("span", {
							key: 0,
							class: m(["h-1 w-8", e < w.value ? "bg-primary-500" : "bg-line-default"])
						}, null, 2)) : g("", !0)], 64))), 64))])])]),
						footer: v(() => [u("div", et, [w.value > 1 ? (c(), y(j, {
							key: 0,
							variant: "white",
							disabled: S.value,
							onClick: mt
						}, {
							default: v(() => [...t[44] ||= [f(" Back ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), l("span", tt)), u("div", nt, [w.value < rt ? (c(), y(j, {
							key: 0,
							variant: "primary",
							disabled: w.value === 1 && !ct() || w.value === 2 && !lt() || w.value === 3 && !ut() || w.value === 4 && !dt() || S.value,
							onClick: pt
						}, {
							default: v(() => [...t[45] ||= [f(" Next ", -1)]]),
							_: 1
						}, 8, ["disabled"])) : (c(), y(j, {
							key: 1,
							variant: "primary",
							loading: S.value,
							disabled: !ft(),
							onClick: ht
						}, {
							default: v(() => [...t[46] ||= [f(" Create Payment Plan ", -1)]]),
							_: 1
						}, 8, ["loading", "disabled"]))])])]),
						default: v(() => [u("div", ae, [
							w.value === 1 ? (c(), l("section", oe, [
								t[19] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Select original invoice"), u("p", { class: "mt-1 text-sm text-muted" }, " Choose an existing unpaid invoice for this payment plan. ")], -1),
								d(s, {
									label: "Invoice",
									required: ""
								}, {
									default: v(() => [d(o, {
										modelValue: T.original_invoice_id,
										"onUpdate:modelValue": [t[0] ||= (e) => T.original_invoice_id = e, st],
										options: N.value,
										"value-prop": "id",
										"label-key": "label",
										placeholder: "Select an invoice"
									}, null, 8, ["modelValue", "options"])]),
									_: 1
								}),
								k.value ? (c(), l("div", se, " Loading linked payment plans... ")) : O.value.length ? (c(), l("div", ce, [(c(!0), l(x, null, b(O.value, (e) => (c(), l("div", {
									key: e.id,
									class: "flex flex-wrap items-center justify-between gap-3 px-4 py-3"
								}, [u("div", null, [d(h, {
									to: `/admin/modules/payment-plan/${e.id}`,
									class: "font-medium text-primary-500 hover:text-primary-600"
								}, {
									default: v(() => [f(p(e.reference), 1)]),
									_: 2
								}, 1032, ["to"]), u("p", le, [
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
							w.value === 2 ? (c(), l("section", ue, [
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
											max: K.value,
											step: "0.01"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})]),
									_: 1
								}),
								u("div", de, [t[20] ||= u("span", { class: "text-sm text-body" }, "Financed balance", -1), d(D, {
									amount: Y.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])])
							])) : g("", !0),
							w.value === 3 ? (c(), l("section", fe, [
								t[24] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure interest"), u("p", { class: "mt-1 text-sm text-muted" }, "Choose how interest applies to the financed balance.")], -1),
								u("div", pe, [
									V.value.includes("none") ? (c(), y(F, {
										key: 0,
										id: "interest-none",
										modelValue: T.interest_type,
										"onUpdate:modelValue": t[2] ||= (e) => T.interest_type = e,
										name: "interest",
										value: "none",
										label: "None"
									}, null, 8, ["modelValue"])) : g("", !0),
									u("div", me, [V.value.includes("percentage") ? (c(), y(F, {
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
											max: H.value,
											step: "0.01",
											"inline-addon": "%"
										}, null, 8, ["modelValue", "max"])]),
										_: 1
									})) : g("", !0)]),
									u("div", he, [V.value.includes("fixed") ? (c(), y(F, {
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
								u("div", ge, [u("div", _e, [t[22] ||= u("span", { class: "text-body" }, "Interest amount", -1), d(D, {
									amount: X.value,
									class: "font-semibold text-heading"
								}, null, 8, ["amount"])]), u("div", ve, [t[23] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
									amount: Q.value,
									class: "font-semibold text-primary-500"
								}, null, 8, ["amount"])])])
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", ye, [
								t[31] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Configure schedule"), u("p", { class: "mt-1 text-sm text-muted" }, "Define how installments will be scheduled.")], -1),
								z.value.includes("automatic") ? (c(), y(F, {
									key: 0,
									id: "schedule-automatic",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "automatic" ? (c(), l("div", be, [d(P, null, {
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
												max: U.value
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
								}), u("div", xe, [
									t[25] ||= f(" Approximate installment: ", -1),
									d(D, {
										amount: q.value > 0 ? Math.round(Q.value / q.value) : 0,
										class: "font-semibold text-heading"
									}, null, 8, ["amount"]),
									t[26] ||= u("span", null, " (the final installment absorbs rounding)", -1)
								])])) : g("", !0),
								z.value.includes("manual") ? (c(), y(F, {
									key: 2,
									id: "schedule-manual",
									modelValue: T.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => T.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								T.schedule_type === "manual" ? (c(), l("div", Se, [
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
													max: U.value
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
									u("div", Ce, [u("table", we, [t[27] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", Te, [(c(!0), l(x, null, b(A.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", Ee, p(t + 1), 1),
										u("td", De, [d(M, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", Oe, [d(M, {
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
									u("div", ke, [
										u("div", Ae, [t[28] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(D, {
											amount: it.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", je, [t[29] ||= u("span", { class: "text-body" }, "Financed total", -1), d(D, {
											amount: Q.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", Me, [t[30] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(D, {
											amount: Math.max(0, at.value),
											class: m(["font-semibold", at.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										it.value > Q.value ? (c(), l("p", Ne, " Manual schedule total cannot exceed the financed total. ")) : it.value < Q.value ? (c(), l("p", Pe, " Manual schedule total must equal the financed total before continuing. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							w.value === 4 ? (c(), l("section", Fe, [
								t[32] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								B.value.includes("child") ? (c(), y(F, {
									key: 0,
									id: "invoice-generation-child",
									modelValue: T.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => T.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"])) : g("", !0),
								t[33] ||= u("p", { class: "ml-7 text-sm text-muted" }, "Recommended. Links each generated invoice to the selected parent through the Payment Plan.", -1),
								B.value.includes("independent") ? (c(), y(F, {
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
							w.value === 5 ? (c(), l("section", Ie, [t[43] ||= u("div", null, [u("h3", { class: "text-base font-semibold text-heading" }, "Preview and confirm"), u("p", { class: "mt-1 text-sm text-muted" }, "Review the payment plan before creating it.")], -1), u("dl", Le, [
								u("div", Re, [t[35] ||= u("dt", { class: "text-muted" }, "Invoice", -1), u("dd", ze, p(E.value?.invoice_number), 1)]),
								u("div", Be, [t[36] ||= u("dt", { class: "text-muted" }, "Customer", -1), u("dd", Ve, p(E.value?.customer?.name || "Customer"), 1)]),
								u("div", He, [t[37] ||= u("dt", { class: "text-muted" }, "Original amount", -1), u("dd", Ue, [d(D, { amount: T.original_amount }, null, 8, ["amount"])])]),
								u("div", We, [t[38] ||= u("dt", { class: "text-muted" }, "Down payment", -1), u("dd", Ge, [d(D, { amount: J.value }, null, 8, ["amount"])])]),
								u("div", Ke, [t[39] ||= u("dt", { class: "text-muted" }, "Interest", -1), u("dd", qe, [d(D, { amount: X.value }, null, 8, ["amount"])])]),
								u("div", Je, [t[40] ||= u("dt", { class: "font-medium text-body" }, "Financed total", -1), u("dd", Ye, [d(D, { amount: Q.value }, null, 8, ["amount"])])]),
								u("div", Xe, [t[41] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Ze, p(q.value), 1)]),
								u("div", Qe, [t[42] ||= u("dt", { class: "text-muted" }, "Schedule", -1), u("dd", $e, p(T.schedule_type) + " (" + p(T.frequency) + ") ", 1)])
							])])) : g("", !0)
						])]),
						_: 1
					})
				]),
				_: 1
			});
		};
	}
}), it = { class: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3" }, at = { class: "space-y-5 lg:col-span-2" }, ot = { class: "grid grid-cols-2 gap-5 md:grid-cols-4" }, st = { class: "space-y-5" }, ct = { class: "mb-1 flex justify-between text-sm" }, lt = { class: "font-medium text-heading" }, ut = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, dt = { class: "mt-1 text-xs text-muted" }, ft = { class: "mb-1 flex justify-between text-sm" }, pt = { class: "font-medium text-heading" }, mt = { class: "h-3 overflow-hidden rounded-full bg-line-default" }, ht = { class: "mt-1 text-xs text-muted" }, $ = { class: "flex flex-wrap items-center justify-between gap-3" }, gt = {
	key: 1,
	class: "text-muted"
}, _t = {
	key: 0,
	class: "font-medium text-body"
}, vt = {
	key: 1,
	class: "text-muted"
}, yt = {
	key: 2,
	class: "text-sm text-muted"
}, bt = { class: "divide-y divide-line-light" }, xt = { class: "flex justify-between gap-4 py-3 text-sm" }, St = { class: "flex justify-between gap-4 py-3 text-sm" }, Ct = { class: "capitalize text-body" }, wt = { class: "flex justify-between gap-4 py-3 text-sm" }, Tt = { class: "text-body" }, Et = {
	key: 0,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Dt = { class: "capitalize text-body" }, Ot = { class: "flex justify-between gap-4 py-3 text-sm" }, kt = { class: "text-right text-body" }, At = { class: "flex justify-between gap-4 py-3 text-sm" }, jt = { class: "text-muted" }, Mt = { class: "text-right" }, Nt = {
	key: 0,
	class: "block text-xs text-muted"
}, Pt = {
	key: 1,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Ft = { class: "text-body" }, It = {
	key: 2,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Lt = { class: "text-body" }, Rt = {
	key: 3,
	class: "flex justify-between gap-4 py-3 text-sm"
}, zt = { class: "text-body" }, Bt = {
	key: 4,
	class: "flex justify-between gap-4 py-3 text-sm"
}, Vt = { class: "text-body" }, Ht = {
	key: 5,
	class: "flex justify-between gap-4 border-t border-line-default py-3 text-sm"
}, Ut = { class: "text-body" }, Wt = {
	key: 1,
	class: "flex justify-center py-12"
}, Gt = /* @__PURE__ */ s({
	__name: "PaymentPlanDetail",
	setup(e) {
		let n = te(), r = t(() => Number(R().params.id)), i = t(() => n.currentPlan), o = t(() => n.progress), s = t(() => n.loading), b = t(() => i.value?.installments || []), S = t(() => i.value?.actions), C = t(() => o.value?.financial || {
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
		async function N(e) {
			await n.generateInstallmentInvoice(r.value, e.id), await n.fetchProgress(r.value), await n.fetchPlan(r.value);
		}
		async function P() {
			await n.generateBatchInvoices(r.value), await n.fetchProgress(r.value);
		}
		return a(() => {
			A();
		}), (e, t) => {
			let r = _("BaseBreadcrumbItem"), a = _("BaseBreadcrumb"), o = _("BaseButton"), A = _("router-link"), F = _("BasePageHeader"), I = _("BaseErrorAlert"), L = _("BaseFormatMoney"), R = _("BaseCard"), z = _("BaseTable"), B = _("BaseSpinner"), V = _("BasePage");
			return c(), y(V, null, {
				default: v(() => [i.value ? (c(), l(x, { key: 0 }, [
					d(F, { title: i.value.reference }, {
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
								onClick: P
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
					w(n).error ? (c(), y(I, {
						key: 0,
						class: "mt-5",
						errors: [w(n).error]
					}, null, 8, ["errors"])) : g("", !0),
					u("div", it, [u("div", at, [
						d(R, null, {
							header: v(() => [...t[4] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Financial summary", -1)]]),
							default: v(() => [u("div", ot, [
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
							default: v(() => [u("div", st, [u("div", null, [
								u("div", ct, [t[10] ||= u("span", { class: "text-body" }, "Financial progress", -1), u("span", lt, p(C.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", ut, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, C.value.percentage)}%` })
								}, null, 4)]),
								u("p", dt, [
									d(L, { amount: C.value.paid }, null, 8, ["amount"]),
									t[11] ||= f(" / ", -1),
									d(L, { amount: C.value.total }, null, 8, ["amount"]),
									t[12] ||= f(" paid ", -1)
								])
							]), u("div", null, [
								u("div", ft, [t[13] ||= u("span", { class: "text-body" }, "Schedule progress", -1), u("span", pt, p(T.value.percentage.toFixed(1)) + "%", 1)]),
								u("div", mt, [u("div", {
									class: "h-full bg-primary-500 transition-all",
									style: h({ width: `${Math.min(100, T.value.percentage)}%` })
								}, null, 4)]),
								u("p", ht, p(T.value.paid) + " / " + p(T.value.total) + " installments settled ", 1)
							])])]),
							_: 1
						}),
						d(R, { "container-class": "p-0" }, {
							header: v(() => [u("div", $, [t[15] ||= u("h2", { class: "text-base font-semibold text-heading" }, "Installment schedule", -1), S.value?.generate_invoice ? (c(), y(o, {
								key: 0,
								size: "sm",
								variant: "primary-outline",
								loading: s.value,
								onClick: P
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
								}, 1032, ["to"])) : (c(), l("span", gt, "Not generated"))]),
								"cell-invoice_reference": v(({ row: e }) => [e.data.invoice_reference ? (c(), l("span", _t, p(e.data.invoice_reference), 1)) : (c(), l("span", vt, "-"))]),
								"cell-actions": v(({ row: e }) => [S.value?.generate_invoice && !e.data.is_generated ? (c(), y(o, {
									key: 0,
									size: "sm",
									variant: "primary-outline",
									loading: s.value,
									onClick: (t) => N(e.data)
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
								}, 8, ["to"])) : e.data.is_generated ? (c(), l("span", yt, "Generated")) : g("", !0)]),
								_: 1
							}, 8, ["data", "loading"])]),
							_: 1
						})
					]), d(R, { class: "h-fit" }, {
						header: v(() => [...t[18] ||= [u("h2", { class: "text-base font-semibold text-heading" }, "Plan details", -1)]]),
						default: v(() => [u("dl", bt, [
							u("div", xt, [t[19] ||= u("dt", { class: "text-muted" }, "Status", -1), u("dd", null, [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(i.value.state)]) }, p(O(i.value.state)), 3)])]),
							u("div", St, [t[20] ||= u("dt", { class: "text-muted" }, "Schedule type", -1), u("dd", Ct, p(i.value.schedule_type), 1)]),
							u("div", wt, [t[21] ||= u("dt", { class: "text-muted" }, "Installments", -1), u("dd", Tt, p(i.value.installment_count), 1)]),
							i.value.frequency ? (c(), l("div", Et, [t[22] ||= u("dt", { class: "text-muted" }, "Frequency", -1), u("dd", Dt, p(i.value.frequency), 1)])) : g("", !0),
							u("div", Ot, [t[23] ||= u("dt", { class: "text-muted" }, "Invoice relationship", -1), u("dd", kt, p(i.value.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1)]),
							u("div", At, [u("dt", jt, p(i.value.invoice_generation_mode === "child" ? "Parent invoice" : "Source invoice"), 1), u("dd", Mt, [d(A, {
								to: `/admin/invoices/${i.value.original_invoice.id}/view`,
								class: "font-medium text-primary-500 hover:text-primary-600"
							}, {
								default: v(() => [f(p(i.value.original_invoice.invoice_number), 1)]),
								_: 1
							}, 8, ["to"]), i.value.original_invoice.reference_number ? (c(), l("span", Nt, p(i.value.original_invoice.reference_number), 1)) : g("", !0)])]),
							i.value.first_due_date ? (c(), l("div", Pt, [t[24] ||= u("dt", { class: "text-muted" }, "First due", -1), u("dd", Ft, p(D(i.value.first_due_date)), 1)])) : g("", !0),
							i.value.last_due_date ? (c(), l("div", It, [t[25] ||= u("dt", { class: "text-muted" }, "Last due", -1), u("dd", Lt, p(D(i.value.last_due_date)), 1)])) : g("", !0),
							i.value.confirmed_at ? (c(), l("div", Rt, [t[26] ||= u("dt", { class: "text-muted" }, "Confirmed", -1), u("dd", zt, p(D(i.value.confirmed_at)), 1)])) : g("", !0),
							i.value.cancelled_at ? (c(), l("div", Bt, [t[27] ||= u("dt", { class: "text-muted" }, "Cancelled", -1), u("dd", Vt, p(D(i.value.cancelled_at)), 1)])) : g("", !0),
							i.value.interest_type === "none" ? g("", !0) : (c(), l("div", Ht, [t[28] ||= u("dt", { class: "text-muted" }, "Interest type", -1), u("dd", Ut, [f(p(i.value.interest_type === "percentage" ? `${i.value.interest_rate / 100}%` : "") + " ", 1), i.value.interest_type === "fixed" ? (c(), y(L, {
								key: 0,
								amount: i.value.interest_amount
							}, null, 8, ["amount"])) : g("", !0)])]))
						])]),
						_: 1
					})])
				], 64)) : s.value ? (c(), l("div", Wt, [d(B, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)]),
				_: 1
			});
		};
	}
}), Kt = { class: "text-base font-semibold text-heading" }, qt = { class: "font-normal text-muted" }, Jt = { class: "space-y-6" }, Yt = {
	key: 0,
	class: "rounded-lg bg-alert-warning-bg p-4 text-sm text-alert-warning-text"
}, Xt = {
	key: 2,
	class: "space-y-4 border-t border-line-default pt-6"
}, Zt = { class: "flex flex-wrap items-end gap-3" }, Qt = { class: "flex flex-wrap items-end gap-3" }, $t = {
	key: 3,
	class: "space-y-4 border-t border-line-default pt-6"
}, en = {
	key: 1,
	class: "ml-7 border-l border-line-light pl-4"
}, tn = {
	key: 3,
	class: "ml-7 space-y-4 border-l border-line-light pl-4"
}, nn = { class: "overflow-x-auto rounded-lg border border-line-default" }, rn = { class: "min-w-full divide-y divide-line-default" }, an = { class: "divide-y divide-line-light" }, on = { class: "px-4 py-3 text-sm text-body" }, sn = { class: "px-4 py-3" }, cn = { class: "px-4 py-3" }, ln = { class: "space-y-2 rounded-lg bg-surface-secondary p-4 text-sm" }, un = { class: "flex justify-between" }, dn = { class: "flex justify-between" }, fn = { class: "flex justify-between" }, pn = {
	key: 0,
	class: "text-alert-error-text"
}, mn = {
	key: 1,
	class: "text-alert-warning-text"
}, hn = {
	key: 4,
	class: "space-y-3 border-t border-line-default pt-6"
}, gn = { class: "flex justify-end gap-3" }, _n = {
	key: 2,
	class: "flex justify-center py-12"
}, vn = /* @__PURE__ */ s({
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
			first_due_date: oe(),
			invoice_generation_mode: "child"
		}), O = n([]), k = t(() => D.original_amount / 100), A = t(() => ie(D.installment_count)), j = t(() => Z(D.down_payment_amount)), N = t(() => D.original_amount - j.value), P = t(() => D.interest_type === "percentage" ? Math.round(N.value * re(D.interest_rate) / 100) : D.interest_type === "fixed" ? Z(D.interest_amount) : 0), F = t(() => N.value + P.value), I = t(() => O.value.reduce((e, t) => e + Z(t.amount), 0)), V = t(() => F.value - I.value), H = [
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
		], U = t(() => {
			let e = E.value?.allowed_frequencies ?? H.map((e) => e.id);
			return H.filter((t) => e.includes(t.id) || t.id === D.frequency);
		}), ee = t(() => E.value?.allowed_schedule_modes ?? ["automatic", "manual"]), G = t(() => E.value?.allowed_invoice_relationship_modes ?? ["child", "independent"]), K = t(() => E.value?.allowed_interest_types ?? [
			"none",
			"percentage",
			"fixed"
		]), q = t(() => Math.max(E.value?.maximum_interest_percentage ?? 100, D.interest_type === "percentage" ? re(D.interest_rate) : 0)), J = t(() => Math.max(E.value?.maximum_installment_count ?? 36, ie(D.installment_count)));
		async function Y() {
			w.value = !0, T.value = null;
			try {
				let e = await h.fetchPlan(S.value);
				C.value = e, e && (D.reference = e.reference, D.original_amount = e.original_amount, D.down_payment_amount = String(e.down_payment_amount / 100), D.interest_type = e.interest_type, D.interest_rate = String(e.interest_rate / 100), D.interest_amount = String(e.interest_amount / 100), D.schedule_type = e.schedule_type, D.installment_count = e.installment_count, D.frequency = e.frequency || "monthly", D.first_due_date = e.first_due_date || oe(), D.invoice_generation_mode = e.invoice_generation_mode || "child", O.value = (e.installments || []).map((e) => ({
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
			return ne(e, z());
		}
		function Z(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.round(t * 100) : 0;
		}
		function re(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? t : 0;
		}
		function ie(e) {
			let t = Number(e || 0);
			return Number.isFinite(t) ? Math.max(0, Math.trunc(t)) : 0;
		}
		function ae(e) {
			return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}
		function oe() {
			let e = /* @__PURE__ */ new Date();
			return e.setMonth(e.getMonth() + 1, 1), ae(e);
		}
		function se(e) {
			let t = /* @__PURE__ */ new Date(`${D.first_due_date}T00:00:00`);
			return D.frequency === "weekly" && t.setDate(t.getDate() + e * 7), D.frequency === "biweekly" && t.setDate(t.getDate() + e * 14), D.frequency === "monthly" && t.setMonth(t.getMonth() + e), D.frequency === "quarterly" && t.setMonth(t.getMonth() + e * 3), ae(t);
		}
		function ce(e) {
			let t = Z(O.value[e]?.amount || 0), n = I.value - t;
			return Math.max(0, F.value - n) / 100;
		}
		async function le() {
			if (C.value) {
				w.value = !0, T.value = null;
				try {
					let e = D.schedule_type === "manual" && O.value[0]?.due_date || D.first_due_date;
					await h.updatePlan(S.value, {
						reference: D.reference,
						down_payment_amount: Z(D.down_payment_amount),
						interest_type: D.interest_type,
						interest_rate: D.interest_type === "percentage" ? Math.round(re(D.interest_rate) * 100) : 0,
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
				E.value = await W.getSettings(), M(E.value);
			} catch {}
			await Promise.all([B(), Y()]);
		}), i(() => [D.schedule_type, D.installment_count], ([e, t]) => {
			if (e !== "manual") return;
			let n = ie(t);
			for (; O.value.length < n;) O.value.push({
				due_date: se(O.value.length),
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
						header: v(() => [u("h2", Kt, [f(p(C.value.reference) + " ", 1), u("span", qt, "(" + p(C.value.status) + ")", 1)])]),
						footer: v(() => [u("div", gn, [d(N, { to: `/admin/modules/payment-plan/${S.value}` }, {
							default: v(() => [d(M, { variant: "white" }, {
								default: v(() => [...t[24] ||= [f("Cancel", -1)]]),
								_: 1
							})]),
							_: 1
						}, 8, ["to"]), C.value.actions.edit ? (c(), y(M, {
							key: 0,
							variant: "primary",
							loading: w.value,
							onClick: le
						}, {
							default: v(() => [...t[25] ||= [f(" Save Changes ", -1)]]),
							_: 1
						}, 8, ["loading"])) : g("", !0)])]),
						default: v(() => [u("div", Jt, [
							C.value.actions.edit ? g("", !0) : (c(), l("div", Yt, " This plan cannot be modified because its state or financial history is locked. ")),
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
							C.value.actions.edit ? (c(), l("section", Xt, [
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
								u("div", Zt, [K.value.includes("percentage") ? (c(), y(E, {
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
								u("div", Qt, [K.value.includes("fixed") ? (c(), y(E, {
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
							C.value.actions.edit ? (c(), l("section", $t, [
								t[22] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Schedule", -1),
								ee.value.includes("automatic") ? (c(), y(E, {
									key: 0,
									id: "edit-schedule-automatic",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[7] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "automatic",
									label: "Automatic"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "automatic" ? (c(), l("div", en, [d(h, null, {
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
												options: U.value,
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
								ee.value.includes("manual") ? (c(), y(E, {
									key: 2,
									id: "edit-schedule-manual",
									modelValue: D.schedule_type,
									"onUpdate:modelValue": t[11] ||= (e) => D.schedule_type = e,
									name: "schedule",
									value: "manual",
									label: "Manual"
								}, null, 8, ["modelValue"])) : g("", !0),
								D.schedule_type === "manual" ? (c(), l("div", tn, [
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
													options: U.value,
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
									u("div", nn, [u("table", rn, [t[18] ||= u("thead", { class: "bg-surface-secondary" }, [u("tr", null, [
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "#"),
										u("th", { class: "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted" }, "Due date"),
										u("th", { class: "px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted" }, "Amount")
									])], -1), u("tbody", an, [(c(!0), l(x, null, b(O.value, (e, t) => (c(), l("tr", { key: t }, [
										u("td", on, p(t + 1), 1),
										u("td", sn, [d(o, {
											modelValue: e.due_date,
											"onUpdate:modelValue": (t) => e.due_date = t,
											type: "date"
										}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
										u("td", cn, [d(o, {
											modelValue: e.amount,
											"onUpdate:modelValue": (t) => e.amount = t,
											type: "number",
											min: "0.01",
											max: ce(t),
											step: "0.01"
										}, null, 8, [
											"modelValue",
											"onUpdate:modelValue",
											"max"
										])])
									]))), 128))])])]),
									u("div", ln, [
										u("div", un, [t[19] ||= u("span", { class: "text-body" }, "Manual schedule total", -1), d(j, {
											amount: I.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", dn, [t[20] ||= u("span", { class: "text-body" }, "Financed total", -1), d(j, {
											amount: F.value,
											class: "font-semibold text-heading"
										}, null, 8, ["amount"])]),
										u("div", fn, [t[21] ||= u("span", { class: "text-body" }, "Remaining balance", -1), d(j, {
											amount: Math.max(0, V.value),
											class: m(["font-semibold", V.value < 0 ? "text-alert-error-text" : "text-heading"])
										}, null, 8, ["amount", "class"])]),
										I.value > F.value ? (c(), l("p", pn, " Manual schedule total cannot exceed the financed total. ")) : I.value < F.value ? (c(), l("p", mn, " Manual schedule total must equal the financed total before saving. ")) : g("", !0)
									])
								])) : g("", !0)
							])) : g("", !0),
							C.value.actions.edit ? (c(), l("section", hn, [
								t[23] ||= u("h3", { class: "text-base font-semibold text-heading" }, "Generated invoice relationship", -1),
								G.value.includes("child") ? (c(), y(E, {
									key: 0,
									id: "edit-invoice-generation-child",
									modelValue: D.invoice_generation_mode,
									"onUpdate:modelValue": t[15] ||= (e) => D.invoice_generation_mode = e,
									name: "invoice-generation-mode",
									value: "child",
									label: "Child invoice of parent"
								}, null, 8, ["modelValue"])) : g("", !0),
								G.value.includes("independent") ? (c(), y(E, {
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
					})) : w.value ? (c(), l("div", _n, [d(L, { class: "h-8 w-8 text-primary-500" })])) : g("", !0)
				]),
				_: 1
			});
		};
	}
}), yn = { class: "min-w-32" }, bn = { class: "h-2 overflow-hidden rounded-full bg-line-default" }, xn = { class: "mt-1 text-xs text-subtle" }, Sn = { class: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover-strong hover:text-heading" }, Cn = /* @__PURE__ */ s({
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
		function P() {
			o.value = "", s.value = "ALL", A();
		}
		function F() {
			r.push("/admin/modules/payment-plan/create");
		}
		return a(() => {
			A();
		}), (e, t) => {
			let n = _("BaseBreadcrumbItem"), r = _("BaseBreadcrumb"), a = _("BaseIcon"), I = _("BaseButton"), L = _("BasePageHeader"), R = _("BaseInput"), z = _("BaseInputGroup"), B = _("BaseSelectInput"), V = _("BaseFilterWrapper"), H = _("BaseErrorAlert"), U = _("BaseEmptyPlaceholder"), W = _("router-link"), ee = _("BaseFormatMoney"), G = _("BaseDropdownItem"), K = _("BaseDropdown"), q = _("BaseTable"), J = _("BaseTablePagination"), Y = _("BasePage");
			return c(), y(Y, null, {
				default: v(() => [
					d(L, { title: "Payment Plans" }, {
						actions: v(() => [d(I, {
							variant: "primary-outline",
							onClick: t[0] ||= (e) => l.value = !l.value
						}, {
							left: v((e) => [d(a, {
								name: l.value ? "XMarkIcon" : "FunnelIcon",
								class: m(e.class)
							}, null, 8, ["name", "class"])]),
							default: v(() => [f(" " + p(l.value ? "Hide filters" : "Filter"), 1)]),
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
					d(V, {
						show: l.value,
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
						"cell-financed_total": v(({ row: e }) => [d(ee, { amount: e.data.financed_total }, null, 8, ["amount"])]),
						"cell-paid_amount": v(({ row: e }) => [d(ee, { amount: e.data.paid_amount }, null, 8, ["amount"])]),
						"cell-outstanding_amount": v(({ row: e }) => [d(ee, { amount: e.data.outstanding_amount }, null, 8, ["amount"])]),
						"cell-progress": v(({ row: e }) => [u("div", yn, [u("div", bn, [u("div", {
							class: "h-full bg-primary-500 transition-all",
							style: h({ width: `${e.data.financial_progress.total ? Math.min(100, e.data.financial_progress.paid / e.data.financial_progress.total * 100) : 0}%` })
						}, null, 4)]), u("p", xn, p(e.data.installment_progress.paid) + " / " + p(e.data.installment_progress.total), 1)])]),
						"cell-status_badge": v(({ row: e }) => [u("span", { class: m(["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", k(e.data.state)]) }, p(O(e.data.state)), 3)]),
						"cell-created_at": v(({ row: e }) => [f(p(D(e.data.created_at)), 1)]),
						"cell-actions": v(({ row: e }) => [d(K, { label: `Actions for ${e.data.reference}` }, {
							activator: v(() => [u("span", Sn, [d(a, {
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
}), wn = { class: "space-y-6" }, Tn = {
	key: 1,
	class: "rounded-lg bg-alert-success-bg p-3 text-sm text-alert-success-text"
}, En = {
	key: 2,
	class: "rounded-lg bg-surface-secondary p-5 text-sm text-muted"
}, Dn = { class: "space-y-4" }, On = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, kn = { class: "grid gap-4 md:grid-cols-2" }, An = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, jn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Mn = { class: "space-y-5" }, Nn = { class: "flex flex-wrap gap-4" }, Pn = { class: "flex flex-wrap gap-4" }, Fn = { class: "flex flex-wrap gap-4" }, In = { class: "flex flex-wrap gap-4" }, Ln = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Rn = { class: "flex flex-wrap gap-4" }, zn = { class: "space-y-4" }, Bn = { class: "space-y-4" }, Vn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, Hn = { class: "space-y-5" }, Un = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Wn = { class: "flex items-center justify-between" }, Gn = { class: "flex flex-wrap gap-4" }, Kn = { class: "flex flex-wrap gap-4" }, qn = { class: "rounded-lg border border-line-light p-4 space-y-4" }, Jn = { class: "flex items-center justify-between" }, Yn = { class: "flex flex-wrap gap-4" }, Xn = { class: "flex flex-wrap gap-4" }, Zn = { class: "space-y-4" }, Qn = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, $n = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, er = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, tr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, nr = { class: "space-y-4" }, rr = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, ir = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, ar = { class: "flex items-center justify-between rounded-lg border border-line-light p-4" }, or = { class: "flex justify-end" }, sr = /* @__PURE__ */ s({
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
				let e = await W.getSettings();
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
				let e = await W.updateSettings({ ...m });
				Object.assign(m, e), M(e), p.value = !0;
			} catch (e) {
				s.value = e.response?.data?.message ?? "Unable to save Payment Plan settings.";
			} finally {
				o.value = !1;
			}
		}
		return a(N), (e, t) => {
			let n = _("BaseErrorAlert"), r = _("BaseSwitch"), a = _("BaseCard"), E = _("BaseSelectInput"), M = _("BaseInputGroup"), N = _("BaseInput"), F = _("BaseInputGrid"), I = _("BaseCheckbox"), L = _("BaseTextarea"), R = _("BaseButton");
			return c(), l("div", wn, [
				t[77] ||= u("div", null, [u("h2", { class: "text-xl font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " Configure defaults, validation limits, references, and invoice automation for this company. ")], -1),
				s.value ? (c(), y(n, {
					key: 0,
					errors: [s.value]
				}, null, 8, ["errors"])) : g("", !0),
				p.value ? (c(), l("div", Tn, " Payment Plan settings were updated. ")) : g("", !0),
				i.value ? (c(), l("div", En, " Loading settings... ")) : (c(), l("form", {
					key: 3,
					class: "space-y-6",
					onSubmit: S(P, ["prevent"])
				}, [
					d(a, null, {
						header: v(() => [...t[53] ||= [u("h3", { class: "font-semibold text-heading" }, "Feature availability", -1)]]),
						default: v(() => [u("div", Dn, [u("div", On, [t[54] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Enable Payment Plans"), u("div", { class: "text-sm text-muted" }, "Controls whether this company may create new plans.")], -1), d(r, {
							modelValue: m.enable_payment_plans,
							"onUpdate:modelValue": t[0] ||= (e) => m.enable_payment_plans = e
						}, null, 8, ["modelValue"])]), u("div", kn, [u("div", An, [t[55] ||= u("div", { class: "font-medium text-heading" }, "Invoice detail panel", -1), d(r, {
							modelValue: m.show_payment_plan_panel_on_invoice_detail,
							"onUpdate:modelValue": t[1] ||= (e) => m.show_payment_plan_panel_on_invoice_detail = e
						}, null, 8, ["modelValue"])]), u("div", jn, [t[56] ||= u("div", { class: "font-medium text-heading" }, "Invoice-create option", -1), d(r, {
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
						default: v(() => [u("div", Mn, [
							d(M, { label: "Allowed schedule modes" }, {
								default: v(() => [u("div", Nn, [d(I, {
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
								default: v(() => [u("div", Pn, [d(I, {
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
								default: v(() => [u("div", Fn, [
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
								default: v(() => [u("div", In, [(c(), l(x, null, b(h, (e) => d(I, {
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
							u("div", Ln, [t[59] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Require down payment"), u("div", { class: "text-sm text-muted" }, "New plans must meet the configured minimum.")], -1), d(r, {
								modelValue: m.require_down_payment,
								"onUpdate:modelValue": t[23] ||= (e) => m.require_down_payment = e
							}, null, 8, ["modelValue"])]),
							d(M, { label: "Allowed parent invoice statuses" }, {
								default: v(() => [u("div", Rn, [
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
						default: v(() => [u("div", zn, [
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
						default: v(() => [u("div", Bn, [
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
							u("div", Vn, [t[63] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically email generated invoices"), u("div", { class: "text-sm text-muted" }, "Sending remains separate from the invoice status.")], -1), d(r, {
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
						default: v(() => [u("div", Hn, [u("div", Un, [u("div", Wn, [t[65] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Before installment due date"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients before the contractual due date.")], -1), d(r, {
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
									default: v(() => [u("div", Gn, [d(I, {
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
									default: v(() => [u("div", Kn, [d(I, {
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
						})) : g("", !0)]), u("div", qn, [u("div", Jn, [t[66] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "When an installment invoice is generated"), u("div", { class: "text-sm text-muted" }, "Notify configured recipients after invoice creation succeeds.")], -1), d(r, {
							modelValue: m.notify_when_installment_invoice_generated,
							"onUpdate:modelValue": t[40] ||= (e) => m.notify_when_installment_invoice_generated = e
						}, null, 8, ["modelValue"])]), m.notify_when_installment_invoice_generated ? (c(), y(F, { key: 0 }, {
							default: v(() => [d(M, { label: "Recipients" }, {
								default: v(() => [u("div", Yn, [d(I, {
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
								default: v(() => [u("div", Xn, [d(I, {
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
						default: v(() => [u("div", Zn, [
							u("div", Qn, [t[68] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show Payment Plans"), u("div", { class: "text-sm text-muted" }, "Expose eligible plan summaries to the customer portal.")], -1), d(r, {
								modelValue: m.show_payment_plans_in_customer_portal,
								"onUpdate:modelValue": t[45] ||= (e) => m.show_payment_plans_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", $n, [t[69] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show future installments"), u("div", { class: "text-sm text-muted" }, "Show scheduled installments that do not yet have invoices.")], -1), d(r, {
								modelValue: m.show_future_installments_in_customer_portal,
								"onUpdate:modelValue": t[46] ||= (e) => m.show_future_installments_in_customer_portal = e
							}, null, 8, ["modelValue"])]),
							u("div", er, [t[70] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow invoice downloads"), u("div", { class: "text-sm text-muted" }, "Allow customers to download generated installment invoices.")], -1), d(r, {
								modelValue: m.allow_customer_download_generated_invoices,
								"onUpdate:modelValue": t[47] ||= (e) => m.allow_customer_download_generated_invoices = e
							}, null, 8, ["modelValue"])]),
							u("div", tr, [t[71] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Show financial breakdown"), u("div", { class: "text-sm text-muted" }, "Show interest and down-payment amounts in the portal.")], -1), d(r, {
								modelValue: m.show_interest_down_payment_breakdown,
								"onUpdate:modelValue": t[48] ||= (e) => m.show_interest_down_payment_breakdown = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					d(a, null, {
						header: v(() => [...t[72] ||= [u("h3", { class: "font-semibold text-heading" }, "Automation and lifecycle", -1)]]),
						default: v(() => [u("div", nr, [
							u("div", rr, [t[73] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Automatically generate due invoices"), u("div", { class: "text-sm text-muted" }, "The scheduler creates eligible installment invoices.")], -1), d(r, {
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
							u("div", ir, [t[74] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow editing active plans"), u("div", { class: "text-sm text-muted" }, "Financial activity still locks unsafe changes.")], -1), d(r, {
								modelValue: m.allow_editing_active_plans,
								"onUpdate:modelValue": t[51] ||= (e) => m.allow_editing_active_plans = e
							}, null, 8, ["modelValue"])]),
							u("div", ar, [t[75] ||= u("div", null, [u("div", { class: "font-medium text-heading" }, "Allow cancelling active plans"), u("div", { class: "text-sm text-muted" }, "Plans with financial activity remain protected.")], -1), d(r, {
								modelValue: m.allow_cancelling_active_plans,
								"onUpdate:modelValue": t[52] ||= (e) => m.allow_cancelling_active_plans = e
							}, null, 8, ["modelValue"])])
						])]),
						_: 1
					}),
					u("div", or, [d(R, {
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
function cr(e) {
	e.registerCompanySettingsPage?.({
		id: "payment-plan-settings",
		path: "payment-plan",
		title: "Payment Plans",
		icon: "DocumentTextIcon",
		priority: 35,
		component: T(sr),
		meta: { isOwner: !0 }
	}), e.registerPage({
		id: "payment-plans-list",
		module: "payment-plan",
		path: "",
		component: T(Cn),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-create",
		module: "payment-plan",
		path: "create",
		component: T(Q),
		meta: { ability: "payment-plan:create" }
	}), e.registerPage({
		id: "payment-plans-detail",
		module: "payment-plan",
		path: ":id",
		component: T(Gt),
		meta: { ability: "payment-plan:view" }
	}), e.registerPage({
		id: "payment-plans-edit",
		module: "payment-plan",
		path: ":id/edit",
		component: T(vn),
		meta: { ability: "payment-plan:update" }
	});
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/components/InvoiceCreatePaymentPlan.vue?vue&type=script&setup=true&lang.ts
var lr = {
	key: 0,
	class: "mx-6 mt-5 rounded-xl border border-line-default bg-surface p-4"
}, ur = { class: "flex flex-wrap items-start justify-between gap-3" }, dr = { class: "text-base font-semibold text-heading" }, fr = { class: "mt-1 text-sm text-subtle" }, pr = {
	key: 1,
	class: "text-right text-sm"
}, mr = { class: "font-semibold text-heading" }, hr = {
	key: 0,
	class: "mt-4 space-y-4 border-t border-line-light pt-4"
}, gr = {
	key: 0,
	class: "flex justify-between gap-4 text-sm"
}, _r = { class: "font-semibold text-heading" }, vr = { class: "grid gap-3 md:grid-cols-2 xl:grid-cols-4" }, yr = { class: "rounded-lg border border-line-light bg-surface-secondary p-4" }, br = { class: "flex flex-wrap items-center justify-between gap-3" }, xr = { class: "flex flex-wrap items-center gap-5" }, Sr = { class: "mt-4" }, Cr = {
	key: 0,
	class: "grid gap-3 md:grid-cols-3"
}, wr = {
	key: 1,
	class: "space-y-3"
}, Tr = { class: "grid gap-3 md:grid-cols-3" }, Er = { class: "overflow-x-auto rounded-lg border border-line-default" }, Dr = { class: "min-w-full divide-y divide-line-light text-sm" }, Or = { class: "divide-y divide-line-light" }, kr = { class: "w-12 px-3 py-2 text-body" }, Ar = { class: "min-w-44 px-3 py-2" }, jr = { class: "min-w-44 px-3 py-2" }, Mr = { class: "flex flex-wrap justify-end gap-x-8 gap-y-2 text-sm" }, Nr = { class: "ms-2 font-semibold text-heading" }, Pr = {
	key: 0,
	class: "text-sm text-alert-warning-text"
}, Fr = {
	key: 1,
	class: "text-sm text-alert-error-text"
}, Ir = { class: "grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" }, Lr = { class: "rounded-lg border border-line-light p-4" }, Rr = { class: "mt-3 flex flex-wrap gap-x-5 gap-y-3" }, zr = { class: "grid gap-2 text-sm sm:grid-cols-3" }, Br = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Vr = { class: "font-semibold text-heading" }, Hr = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Ur = { class: "font-semibold text-heading" }, Wr = { class: "rounded-lg border border-line-light bg-surface-secondary p-3" }, Gr = { class: "text-subtle" }, Kr = { class: "font-semibold text-heading" }, qr = /* @__PURE__ */ s({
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
		}), D = t(() => N()?.allowed_schedule_modes ?? ["automatic", "manual"]), O = t(() => N()?.allowed_invoice_relationship_modes ?? ["child", "independent"]), k = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0), F = t(() => Math.max(0, Math.round(n.context.total()))), I = t(() => Math.min(F.value, G(r.downPaymentAmount))), L = t(() => C.value / 100), R = t(() => Math.max(0, F.value - I.value)), z = t(() => r.interestType === "percentage" ? Math.round(R.value * K(r.interestRate) / 100) : r.interestType === "fixed" ? G(r.interestAmount) : 0), B = t(() => R.value + z.value), V = t(() => {
			let e = Math.max(1, Math.trunc(Number(r.installmentCount) || 1));
			return Math.round(B.value / e);
		}), H = t(() => r.manualInstallments.reduce((e, t) => e + G(t.amount), 0)), U = t(() => B.value - H.value), ee = t(() => n.context.currency());
		function G(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
		}
		function K(e) {
			let t = Number(String(e || 0).replace(/,/g, ""));
			return Number.isFinite(t) ? Math.max(0, t) : 0;
		}
		function q(e) {
			return ne(e, ee.value);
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
		function te() {
			let e = J(), t = Math.floor(B.value / e), n = 0;
			r.manualInstallments.forEach((r, i) => {
				let a = i === e - 1 ? B.value - n : t;
				r.amount = String(Math.max(0, a) / 100), n += a;
			});
		}
		function Z(e = !1, t = !0) {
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
			}), t && te();
		}
		function re(e) {
			let t = G(r.manualInstallments[e]?.amount ?? 0), n = H.value - t;
			return Math.max(0, B.value - n) / 100;
		}
		return i(() => [r.scheduleType, r.installmentCount], ([e]) => {
			e === "manual" && Z();
		}), i(() => [r.frequency, r.firstDueDate], () => {
			r.scheduleType === "manual" && Z(!0, !1);
		}), i(B, () => {
			r.scheduleType === "manual" && Z();
		}), a(async () => {
			let e = r.enabled;
			try {
				M(await W.getSettings());
			} catch {}
			j(n.context.invoiceDate?.(), n.context.dueDate?.()), r.enabled = n.showToggle ? !1 : e, (N()?.require_down_payment || C.value > 0) && (r.downPaymentAmount = String(L.value)), r.firstDueDate = P(N(), n.context.invoiceDate?.(), n.context.dueDate?.());
		}), o(j), (t, n) => {
			let i = _("BaseSwitch"), a = _("BaseInput"), o = _("BaseInputGroup"), s = _("BaseSelectInput"), C = _("BaseRadio");
			return k.value && (e.showToggle || w(r).enabled) ? (c(), l("section", lr, [u("div", ur, [u("div", null, [u("h2", dr, p(e.showToggle ? "Create Payment Plan" : "Payment Plan Options"), 1), u("p", fr, p(e.showToggle ? "Enable and configure a draft plan before saving this invoice." : "A draft payment plan will be linked after this invoice is saved."), 1)]), e.showToggle ? (c(), y(i, {
				key: 0,
				modelValue: w(r).enabled,
				"onUpdate:modelValue": n[0] ||= (e) => w(r).enabled = e,
				"aria-label": "Create Payment Plan"
			}, null, 8, ["modelValue"])) : (c(), l("div", pr, [n[17] ||= u("div", { class: "text-subtle" }, "Invoice total", -1), u("div", mr, p(q(F.value)), 1)]))]), w(r).enabled ? (c(), l("div", hr, [
				e.showToggle ? (c(), l("div", gr, [n[18] ||= u("span", { class: "text-subtle" }, "Invoice total", -1), u("span", _r, p(q(F.value)), 1)])) : g("", !0),
				u("div", vr, [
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
				u("div", yr, [u("div", br, [n[19] ||= u("div", null, [u("h3", { class: "text-sm font-semibold text-heading" }, "Schedule"), u("p", { class: "mt-0.5 text-xs text-muted" }, " Generate equal installments or enter dates and amounts manually. ")], -1), u("div", xr, [D.value.includes("automatic") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", Sr, [w(r).scheduleType === "automatic" ? (c(), l("div", Cr, [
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
				])) : g("", !0), w(r).scheduleType === "manual" ? (c(), l("div", wr, [
					u("div", Tr, [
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
					u("div", Er, [u("table", Dr, [n[20] ||= u("thead", { class: "bg-surface-secondary text-left text-muted" }, [u("tr", null, [
						u("th", { class: "px-3 py-2 font-medium" }, "#"),
						u("th", { class: "px-3 py-2 font-medium" }, "Date"),
						u("th", { class: "px-3 py-2 font-medium" }, "Amount")
					])], -1), u("tbody", Or, [(c(!0), l(x, null, b(w(r).manualInstallments, (e, t) => (c(), l("tr", { key: t }, [
						u("td", kr, p(t + 1), 1),
						u("td", Ar, [d(a, {
							modelValue: e.dueDate,
							"onUpdate:modelValue": (t) => e.dueDate = t,
							type: "date"
						}, null, 8, ["modelValue", "onUpdate:modelValue"])]),
						u("td", jr, [d(a, {
							modelValue: e.amount,
							"onUpdate:modelValue": (t) => e.amount = t,
							type: "number",
							min: "0.01",
							max: re(t),
							step: "0.01"
						}, null, 8, [
							"modelValue",
							"onUpdate:modelValue",
							"max"
						])])
					]))), 128))])])]),
					u("div", Mr, [u("div", null, [n[21] ||= u("span", { class: "text-subtle" }, "Allocated:", -1), u("span", Nr, p(q(H.value)), 1)]), u("div", null, [n[22] ||= u("span", { class: "text-subtle" }, "Remaining:", -1), u("span", { class: m(["ms-2 font-semibold", U.value === 0 ? "text-heading" : "text-alert-error-text"]) }, p(q(Math.abs(U.value))), 3)])]),
					U.value > 0 ? (c(), l("p", Pr, " Manual installment amounts must allocate the full financed total. ")) : U.value < 0 ? (c(), l("p", Fr, " Manual installment amounts cannot exceed the financed total. ")) : g("", !0)
				])) : g("", !0)])]),
				u("div", Ir, [u("div", Lr, [n[23] ||= u("h3", { class: "text-sm font-semibold text-heading" }, "Generated invoice relationship", -1), u("div", Rr, [O.value.includes("child") ? (c(), y(C, {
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
				}, null, 8, ["modelValue"])) : g("", !0)])]), u("div", zr, [
					u("div", Br, [n[24] ||= u("div", { class: "text-subtle" }, "Financed amount", -1), u("div", Vr, p(q(R.value)), 1)]),
					u("div", Hr, [n[25] ||= u("div", { class: "text-subtle" }, "Interest amount", -1), u("div", Ur, p(q(z.value)), 1)]),
					u("div", Wr, [u("div", Gr, p(w(r).scheduleType === "automatic" ? "Approx. installment" : "Scheduled total"), 1), u("div", Kr, p(q(w(r).scheduleType === "automatic" ? V.value : H.value)), 1)])
				])])
			])) : g("", !0)])) : g("", !0);
		};
	}
}), Jr = {
	key: 0,
	class: "flex items-center justify-between gap-3 me-4"
}, Yr = /* @__PURE__ */ s({
	__name: "InvoiceCreatePaymentPlanAction",
	props: { context: {} },
	setup(e) {
		let n = e, r = t(() => !n.context.isEdit() && !n.context.isRecurring() && n.context.can("payment-plan:create") && N()?.enable_payment_plans === !0 && N()?.show_create_payment_plan_on_invoice_create === !0);
		return i(r, (e) => {
			e || (A.enabled = !1);
		}), (e, t) => {
			let n = _("BaseSwitch");
			return r.value ? (c(), l("label", Jr, [d(n, {
				modelValue: w(A).enabled,
				"onUpdate:modelValue": t[0] ||= (e) => w(A).enabled = e,
				"aria-labelledby": "create-payment-plan-label"
			}, null, 8, ["modelValue"]), t[1] ||= u("span", {
				id: "create-payment-plan-label",
				class: "text-sm font-medium text-heading whitespace-nowrap"
			}, " Create Payment Plan ", -1)])) : g("", !0);
		};
	}
}), Xr = /* @__PURE__ */ s({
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
				o.value = (await W.byInvoice(e)).data;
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
}), Zr = { class: "flex flex-wrap items-center justify-between gap-3" }, Qr = { class: "divide-y divide-line-light" }, $r = { class: "mt-1 text-xs text-muted" }, ei = { class: "mt-1 text-xs text-body" }, ti = {
	key: 0,
	class: "mt-1 text-xs text-muted"
}, ni = {
	key: 1,
	class: "font-medium text-body"
}, ri = {
	key: 1,
	class: "mt-1 text-xs text-muted"
}, ii = { class: "font-medium text-body" }, ai = { class: "flex items-center gap-2" }, oi = /* @__PURE__ */ s({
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
				o.value = (await W.byInvoice(e)).data, s.value = !0;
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
				header: v(() => [u("div", Zr, [t[1] ||= u("div", null, [u("h2", { class: "text-base font-semibold text-heading" }, "Payment Plans"), u("p", { class: "mt-1 text-sm text-muted" }, " View the financing relationship for this invoice. ")], -1), m.value ? (c(), y(r, {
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
				default: v(() => [u("div", Qr, [(c(!0), l(x, null, b(o.value, (e) => (c(), l("div", {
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
					u("div", $r, p(e.status) + " · " + p(e.installment_progress.paid) + " / " + p(e.installment_progress.total) + " installments ", 1),
					u("div", ei, p(e.invoice_generation_mode === "child" ? "Child invoice of parent" : "Independent invoice"), 1),
					e.invoice_generation_mode === "child" ? (c(), l("div", ti, [t[2] ||= f(" Parent invoice: ", -1), e.original_invoice.id === a.value.id ? (c(), l("span", ni, "This invoice")) : (c(), y(r, {
						key: 0,
						to: `/admin/invoices/${e.original_invoice.id}/view`,
						class: "font-medium text-primary-600 hover:text-primary-700"
					}, {
						default: v(() => [f(p(e.original_invoice.invoice_number), 1)]),
						_: 2
					}, 1032, ["to"]))])) : g("", !0),
					S(e) ? (c(), l("div", ri, [t[3] ||= f(" Installment reference: ", -1), u("span", ii, p(S(e)?.invoice_reference || "-"), 1)])) : g("", !0)
				]), u("div", ai, [d(i, {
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
}), si = /* @__PURE__ */ s({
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
				s.value = (await W.byInvoice(e.id)).data, o.value = !0;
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
function ci(e) {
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
		component: si
	}), e.registerInvoiceDetailAction?.({
		id: "payment-plan.invoice-detail-action",
		priority: 80,
		component: Xr
	}), e.registerInvoiceCreateAction?.({
		id: "payment-plan.invoice-create-action",
		priority: 80,
		component: Yr
	}), e.registerInvoiceCreateSection && e.registerInvoiceCreateSection({
		id: "payment-plan.invoice-create",
		priority: 80,
		component: qr,
		props: { showToggle: !e.registerInvoiceCreateAction }
	}), e.registerInvoiceCreateSaveHook && e.registerInvoiceCreateSaveHook({
		id: "payment-plan.invoice-create-save",
		priority: 80,
		async handle(t, n) {
			if (!A.enabled || n.isEdit() || n.isRecurring() || !n.can("payment-plan:create") || N()?.enable_payment_plans !== !0 || N()?.show_create_payment_plan_on_invoice_create !== !0) return !1;
			try {
				let e = await W.create({
					original_invoice_id: t.id,
					down_payment_amount: Math.min(n.total(), li(A.downPaymentAmount)),
					interest_type: A.interestType,
					interest_rate: A.interestType === "percentage" ? Math.round(ui(A.interestRate) * 100) : 0,
					interest_amount: A.interestType === "fixed" ? li(A.interestAmount) : 0,
					schedule_type: A.scheduleType,
					installment_count: Math.max(1, Math.trunc(Number(A.installmentCount) || 1)),
					frequency: A.frequency,
					first_due_date: A.scheduleType === "manual" ? A.manualInstallments[0]?.dueDate ?? A.firstDueDate : A.firstDueDateTouched ? A.firstDueDate : void 0,
					invoice_generation_mode: A.invoiceGenerationMode,
					installments: A.scheduleType === "manual" ? A.manualInstallments.map((e) => ({
						due_date: e.dueDate,
						amount: li(e.amount)
					})) : void 0
				});
				await L().push(`/admin/modules/payment-plan/${e.id}`);
			} catch (n) {
				e.notify("error", di(n)), await L().push(`/admin/invoices/${t.id}/view`);
			}
			return !0;
		}
	}), e.registerInvoiceDetailPanel && e.registerInvoiceDetailPanel({
		id: "payment-plan.invoice-detail",
		priority: 80,
		component: oi,
		props: { showCreateAction: !e.registerInvoiceDetailAction },
		visible: () => N()?.show_payment_plan_panel_on_invoice_detail === !0
	});
}
function li(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, Math.round(t * 100)) : 0;
}
function ui(e) {
	let t = Number(String(e || 0).replace(/,/g, ""));
	return Number.isFinite(t) ? Math.max(0, t) : 0;
}
function di(e) {
	return e.response?.data?.message ?? "The invoice was saved, but the payment plan could not be created.";
}
//#endregion
//#region Modules/PaymentPlan/resources/scripts/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	F(n.client, t), W.setClient(n.client), cr(n), ci(n), W.getSettings().then(M).catch(() => void 0);
});
//#endregion
