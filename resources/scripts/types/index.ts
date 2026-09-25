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
  };
  original_amount: number;
  down_payment_amount: number;
  financed_amount: number;
  interest_type: 'none' | 'percentage' | 'fixed';
  interest_rate: number;
  interest_amount: number;
  financed_total: number;
  schedule_type: 'automatic' | 'manual';
  invoice_generation_mode: 'child' | 'independent';
  installment_count: number;
  frequency: string | null;
  first_due_date: string | null;
  last_due_date: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  can_confirm: boolean;
  can_edit_financials: boolean;
  can_cancel: boolean;
  can_generate_invoice: boolean;
  actions: {
    view: boolean;
    edit: boolean;
    confirm: boolean;
    cancel: boolean;
    generate_invoice: boolean;
    record_payment: boolean;
    view_history: boolean;
  };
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
  total: number
  due_amount: number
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

export interface PaymentPlanInstallment {
  id: number;
  installment_number: number;
  due_date: string;
  amount: number;
  invoice_id: number | null;
  invoice_number: string | null;
  invoice_reference: string | null;
  financial_status: 'scheduled' | 'unpaid' | 'partially_paid' | 'paid';
  paid_amount: number;
  outstanding_amount: number;
  is_overdue: boolean;
  is_generated: boolean;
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
  frequency?: string;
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
