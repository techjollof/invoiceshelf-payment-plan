export interface PaymentPlan {
  id: number;
  reference: string;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  state: 'draft' | 'active' | 'partially_paid' | 'completed' | 'cancelled' | 'expired';
  customer: {
    id: number;
    name: string;
    contact_name: string | null;
    company_name: string | null;
  };
  original_invoice: {
    id: number;
    invoice_number: string;
    reference_number?: string | null;
    total: number;
    due_amount: number;
    currency?: InvoiceCurrency | null;
  };
  original_amount: number;
  already_paid_amount: number;
  plan_principal_amount: number;
  outstanding_amount: number;
  down_payment_amount: number;
  down_payment_collected_amount: number;
  financed_amount: number;
  interest_type: 'none' | 'percentage' | 'fixed';
  interest_rate: number;
  interest_amount: number;
  financed_total: number;
  schedule_type: 'automatic' | 'manual';
  invoice_generation_mode: 'child' | 'independent';
  installment_count: number;
  frequency: string | null;
  frequency_interval_days: number | null;
  first_due_date: string | null;
  last_due_date: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  can_confirm: boolean;
  can_edit_financials: boolean;
  can_cancel: boolean;
  can_delete: boolean;
  can_generate_invoice: boolean;
  actions: {
    view: boolean;
    edit: boolean;
    confirm: boolean;
    cancel: boolean;
    delete: boolean;
    delete_installment: boolean;
    merge_installments: boolean;
    split_installment: boolean;
    reschedule_installments: boolean;
    recalculate_schedule: boolean;
    generate_invoice: boolean;
    make_payment: boolean;
    reconcile: boolean;
    view_history: boolean;
  };
  activities: Array<{
    id: number;
    action: string;
    meta: Record<string, unknown> | null;
    user_id: number | null;
    created_at: string;
  }>;
  payment_history: PaymentPlanPaymentHistory[];
  financial_progress: {
    paid: number;
    outstanding: number;
    total: number;
  };
  installment_progress: {
    paid: number;
    total: number;
  };
  installments: PaymentPlanInstallment[];
  charges: PaymentPlanCharge[];
  pending_penalty_drafts: {
    count: number;
    amount: number;
  };
  penalty_settings: PaymentPlanPenaltySettings;
}

export interface PaymentPlanPenaltySettings {
  company_enabled: boolean;
  enabled: boolean;
  type: 'none' | 'percentage' | 'fixed';
  rate: number;
  amount: number;
  max_amount: number;
  scope: 'per_installment' | 'remaining_balance';
  basis: 'installment_total' | 'principal_only';
  grace_period_days: number;
}

export interface PaymentPlanCharge {
  id: number;
  type: 'overdue_penalty' | string;
  label: string;
  installment_id: number | null;
  invoice_id: number;
  invoice_number: string | null;
  reference_number: string | null;
  amount: number;
  paid_amount: number;
  outstanding_amount: number;
  paid_status: string | null;
  invoice_status: string | null;
  released_at: string | null;
  waived_at: string | null;
  is_pending_draft: boolean;
  delivery_failure_message: string | null;
  assessed_on: string | null;
  download_url?: string | null;
}

export interface InvoiceCurrency {
  precision: number
  thousand_separator: string
  decimal_separator: string
  symbol: string
  swap_currency_symbol?: boolean
}

export interface Invoice {
  id: number
  invoice_number: string
  invoice_date?: string | null
  due_date?: string | null
  total: number
  due_amount: number
  already_paid_amount?: number
  status?: string
  paid_status: string
  type?: string
  related_invoice_id?: number | null
  customer?: {
    name?: string
    currency?: InvoiceCurrency
  }
  currency?: InvoiceCurrency
}

export type PaymentPlanFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'days'

export interface PaymentPlanSettings {
  global_enabled: boolean
  enable_payment_plans: boolean
  default_invoice_relationship: 'child' | 'independent'
  default_schedule_mode: 'automatic' | 'manual'
  auto_distribute_manual_installments: boolean
  allowed_schedule_modes: Array<'automatic' | 'manual'>
  allowed_invoice_relationship_modes: Array<'child' | 'independent'>
  allowed_interest_types: Array<'none' | 'percentage' | 'fixed'>
  allowed_frequencies: PaymentPlanFrequency[]
  default_frequency: PaymentPlanFrequency
  default_frequency_interval_days: number
  default_installment_count: number
  default_first_due_date_rule: 'today' | 'invoice_due_date' | 'days_after_confirmation' | 'days_after_invoice_date'
  default_first_due_date_days: number
  default_interest_type: 'none' | 'percentage' | 'fixed'
  maximum_interest_percentage: number
  require_down_payment: boolean
  minimum_down_payment_type: 'amount' | 'percentage'
  minimum_down_payment_value: number
  maximum_installment_count: number
  payment_plan_reference_format: string
  installment_invoice_reference_format: string
  automatically_generate_due_invoices: boolean
  generate_invoices_before_due_days: number
  default_generated_invoice_status: 'draft' | 'sent'
  generated_invoice_item_name_template: string
  allow_editing_active_plans: boolean
  allow_cancelling_active_plans: boolean
  allowed_parent_invoice_statuses: Array<'SENT' | 'VIEWED' | 'PARTIALLY_PAID'>
  show_payment_plan_panel_on_invoice_detail: boolean
  show_create_payment_plan_on_invoice_create: boolean
  overdue_grace_period_days: number
  enable_overdue_penalties: boolean
  overdue_penalty_type: 'percentage' | 'fixed'
  overdue_penalty_percentage: number
  overdue_penalty_amount: number
  overdue_penalty_max_amount: number
  overdue_penalty_scope: 'per_installment' | 'remaining_balance'
  overdue_penalty_basis: 'installment_total' | 'principal_only'
  penalty_invoice_status: 'draft' | 'sent'
  penalty_invoice_auto_email: boolean
  penalty_invoice_notify_customer: boolean
  penalty_invoice_notify_company_users: boolean
  penalty_invoice_attach_pdf: boolean
  notify_before_installment_due: boolean
  notify_before_installment_due_days: number
  notify_before_installment_due_recipients: Array<'customer' | 'company_users'>
  notify_before_installment_due_channels: Array<'email' | 'in_app'>
  notify_when_installment_invoice_generated: boolean
  notify_when_installment_invoice_generated_recipients: Array<'customer' | 'company_users'>
  notify_when_installment_invoice_generated_channels: Array<'email' | 'in_app'>
  generated_invoice_template_source: 'parent' | 'company_default'
  automatically_email_generated_invoices: boolean
  generated_invoice_attachment: 'none' | 'pdf'
  generated_invoice_notes_template: string
  show_payment_plans_in_customer_portal: boolean
  show_future_installments_in_customer_portal: boolean
  allow_customer_download_generated_invoices: boolean
  show_interest_down_payment_breakdown: boolean
}

export interface PaymentPlanInstallment {
  id: number;
  installment_number: number;
  due_date: string;
  amount: number;
  invoice_id: number | null;
  invoice_number: string | null;
  invoice_reference: string | null;
  invoice_status: string | null;
  principal_amount: number;
  interest_amount: number;
  financial_status: 'scheduled' | 'unpaid' | 'partially_paid' | 'paid';
  paid_amount: number;
  outstanding_amount: number;
  payments: PaymentPlanPaymentHistory[];
  invoice_url: string | null;
  payment_url: string | null;
  actions: {
    view_invoice: boolean;
    make_payment: boolean;
  };
  is_overdue: boolean;
  is_generated: boolean;
  charges: PaymentPlanCharge[];
  penalty_enabled: boolean;
  penalty_override: boolean | null;
}

export interface PaymentPlanPaymentHistory {
  allocation_id: number;
  invoice_id: number;
  installment_id?: number;
  installment_number?: number;
  payment_id: number;
  payment_number: string | null;
  amount: number;
  payment_date: string | null;
  recorded_at: string | null;
  creator_id: number | null;
  creator_name: string | null;
}

export interface PaymentPlanInvoiceRelationship {
  id: number
  reference: string
  status: PaymentPlan['status']
  financed_total: number
  invoice_generation_mode: PaymentPlan['invoice_generation_mode']
  original_invoice: Pick<PaymentPlan['original_invoice'], 'id' | 'invoice_number'>
  actions: Pick<PaymentPlan['actions'], 'view' | 'edit'>
  installment_progress: PaymentPlan['installment_progress']
  installments: Array<Pick<PaymentPlanInstallment, 'id' | 'invoice_id' | 'invoice_reference'>>
}

export interface PaymentPlanListParams {
  status?: string;
  customer_id?: number;
  search?: string;
  from_date?: string;
  to_date?: string;
  orderByField?: string;
  orderBy?: string;
  page?: number;
  limit?: number | 'all';
}

export interface CreatePaymentPlanData {
  original_invoice_id: number;
  reference?: string;
  original_amount?: number;
  down_payment_amount: number;
  interest_type: 'none' | 'percentage' | 'fixed';
  interest_rate: number;
  interest_amount?: number;
  schedule_type: 'automatic' | 'manual';
  installment_count: number;
  frequency?: PaymentPlanFrequency;
  frequency_interval_days?: number;
  first_due_date?: string;
  invoice_generation_mode?: 'child' | 'independent';
  installments?: Array<{
    due_date: string;
    amount: number;
  }>;
}

export interface PaymentPlanProgress {
  financial: {
    paid: number;
    outstanding: number;
    total: number;
    percentage: number;
  };
  schedule: {
    paid: number;
    total: number;
    percentage: number;
  };
  installments: PaymentPlanInstallment[];
}

export interface InstallmentGenerationResult {
  installment_id?: number;
  installment_number?: number;
  invoice?: {
    id: number;
    invoice_number: string;
    total: number;
    due_amount: number;
  };
  error?: string;
}
