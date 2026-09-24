import type { InvoiceCurrency } from '../types'

export function formatPaymentPlanMoney(
  amount: number,
  currency?: InvoiceCurrency | null,
): string {
  const precision = currency?.precision ?? 2
  const symbol = currency?.symbol ?? '$'
  const separator = currency?.thousand_separator ?? ','
  const decimal = currency?.decimal_separator ?? '.'
  const value = (amount / 100).toFixed(precision).split('.')
  const integer = value[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)

  return `${symbol} ${integer}${precision ? decimal + (value[1] ?? '') : ''}`
}
