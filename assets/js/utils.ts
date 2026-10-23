export interface CurrencyOptions {
  currency?: string;
  display?: string
  currencyDisplay?: keyof Intl.NumberFormatOptionsCurrencyDisplayRegistry;
  currencySign?: "standard" | "accounting";
  unitDisplay?: "short" | "long" | "narrow"
  compactDisplay?: "short" | "long"
  notation?: "standard" | "scientific" | "engineering" | "compact"
  lang?: string;
}

export interface PercentageOptions {
  lang?: string;
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
}

const parseCurrencyOptions = (options: CurrencyOptions): Intl.NumberFormatOptions => {
  const currencyDisplay = options.currencyDisplay || "symbol"
  const currency = options.currency || "IDR"
  const currencySign = options.currencySign || "standard"
  const unitDisplay = options.unitDisplay
  const compactDisplay = options.compactDisplay
  const notation = options.notation

  return {
    style: "currency",
    notation,
    currency,
    currencySign,
    currencyDisplay,
    compactDisplay,
    unitDisplay
  }
}

export const currencyFormatter = (num: number, options: CurrencyOptions = {}) => {
  const currency = options.currency || 'IDR'
  const lang = options.lang || 'en-US'

  if (!num || Number.isNaN(num)) return `${currency} 0`

  const opts = parseCurrencyOptions(options)


  if (!Number.isFinite(num)) return 'N/A'
  if (num > 10_000_000_000) {
    const y = new Intl.NumberFormat(lang, { ...opts, notation: "compact" })
    return y.format(num).toUpperCase()
  }

  const f = new Intl.NumberFormat(lang, opts)
  return f.format(num).toUpperCase()
}

export const percentageFormatter = (num: number, options: PercentageOptions) => {
  const lang = options.lang || 'en-US'
  const maximumFractionDigits = options.maximumFractionDigits || 2
  const minimumFractionDigits = options.minimumFractionDigits

  return new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits, minimumFractionDigits }).format(num)
}

export const numberFormatter = (num: number, options: PercentageOptions) => {
  const lang = options.lang || 'en-US'
  const maximumFractionDigits = options.maximumFractionDigits || 2
  const minimumFractionDigits = options.minimumFractionDigits

  if (Number.isNaN(num)) return '0'
  if (!Number.isFinite(num)) return 'N/A'

  return new Intl.NumberFormat(lang, { maximumFractionDigits, minimumFractionDigits }).format(num)
}

export const valuePresentation = (val: number | string, presentation: string, expected: string): string => {
  if (expected === 'whole') {
    if (Number.isNaN(val)) return '-'
    return `${val}`
  } else if (expected === 'currency') {
    if (presentation === 'full') return currencyFormatter(val as number, {})
    if (presentation === 'whole') return numberFormatter(val as number, {})
    return currencyFormatter(val as number, { notation: 'compact' })
  } else if (expected === 'percentage') {
    return percentageFormatter(val as number, {})
  } else if (typeof val === 'number') {
    return numberFormatter(val, {})
  } else {
    return `${val}`
  }
}

export const getData = (data: any, key: string, type: string, expected: string): string => {
  const val = data[key as keyof typeof data]

  if (Object.keys(data).includes(key)) {
    if (key === 'period') {
      if (val === Number.MAX_SAFE_INTEGER) return 'LTM'
      if (val === Number.MIN_SAFE_INTEGER) return 'LTM'
    }
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE'
    if (typeof val === 'number') {
      if (Number.isFinite(val)) return valuePresentation(val, type, expected)
      if (Number.isNaN(val)) return '-'
      return 'N/A'
    }
    if (typeof val === 'string') return val
    return '-'
  }

  return 'N/A'
}
