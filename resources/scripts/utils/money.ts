import type { InvoiceCurrency } from '../types'

export function paymentPlanCurrencyPrecision(
  currency?: InvoiceCurrency | null,
): number {
  return Math.max(0, Math.trunc(currency?.precision ?? 2))
}

export function paymentPlanMinorUnitFactor(
  currency?: InvoiceCurrency | null,
): number {
  return 10 ** paymentPlanCurrencyPrecision(currency)
}

export function toPaymentPlanMinorUnits(
  amount: string | number,
  currency?: InvoiceCurrency | null,
): number {
  const value = Number(String(amount || 0).replace(/,/g, ''))

  return Number.isFinite(value)
    ? Math.round(value * paymentPlanMinorUnitFactor(currency))
    : 0
}

export function fromPaymentPlanMinorUnits(
  amount: number,
  currency?: InvoiceCurrency | null,
): string {
  return (amount / paymentPlanMinorUnitFactor(currency))
    .toFixed(paymentPlanCurrencyPrecision(currency))
}

export function paymentPlanAmountStep(
  currency?: InvoiceCurrency | null,
): string {
  const precision = paymentPlanCurrencyPrecision(currency)

  return precision === 0 ? '1' : `0.${'0'.repeat(precision - 1)}1`
}

export function formatPaymentPlanMoney(
  amount: number,
  currency?: InvoiceCurrency | null,
): string {
  const precision = paymentPlanCurrencyPrecision(currency)
  const symbol = currency?.symbol ?? '$'
  const separator = currency?.thousand_separator ?? ','
  const decimal = currency?.decimal_separator ?? '.'
  const value = fromPaymentPlanMinorUnits(amount, currency).split('.')
  const integer = value[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)

  return `${symbol} ${integer}${precision ? decimal + (value[1] ?? '') : ''}`
}
