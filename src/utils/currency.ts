export type CurrencyCode = 'INR' | 'USD' | 'EUR'

const RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
}

const SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
}

export function formatPrice(amountInINR: number, currency: CurrencyCode = 'INR'): string {
  const converted = Math.round(amountInINR * RATES[currency])
  if (currency === 'INR') {
    return `${SYMBOLS.INR}${converted.toLocaleString('en-IN')}`
  }
  return `${SYMBOLS[currency]}${converted.toLocaleString('en-US')}`
}
