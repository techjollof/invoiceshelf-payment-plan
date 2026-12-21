import type {
  EntityContext,
  EntityRecord,
  EntityListRowContext,
  EntityFormContext,
} from '@invoiceshelf/modules/frontend'
import type { InvoiceCurrency } from './types'

export type InvoiceEntityContext = EntityContext & { entity: 'invoice' }
export type InvoiceListRowContext = EntityListRowContext & { entity: 'invoice' }
export type InvoiceFormContext = EntityFormContext & { entity: 'invoice' }

export function invoiceFromEntityRecord(record: EntityRecord | null) {
  if (!record) return null

  return {
    id: record.id,
    invoice_number: record.number ?? '',
    total: record.total ?? 0,
    due_amount: record.due_amount ?? 0,
    paid_status: record.paid_status ?? '',
    type: record.type ?? '',
    related_invoice_id: record.related_invoice_id,
  }
}

export function invoiceCurrencyFromCode(currencyCode: string | null): InvoiceCurrency | null {
  if (!currencyCode) return null

  try {
    const formatter = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
    })
    const parts = formatter.formatToParts(12345.6)
    const part = (type: Intl.NumberFormatPartTypes) =>
      parts.find((value) => value.type === type)?.value

    return {
      precision: formatter.resolvedOptions().maximumFractionDigits ?? 2,
      symbol: part('currency') ?? currencyCode,
      thousand_separator: part('group') ?? ',',
      decimal_separator: part('decimal') ?? '.',
    }
  } catch {
    return null
  }
}
