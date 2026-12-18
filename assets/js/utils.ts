import { KeyVal, NormalizedLabel } from "./interface";
import { closest } from 'fastest-levenshtein'

export interface CurrencyOptions {
  currency?: string;
  display?: string
  currencyDisplay?: keyof Intl.NumberFormatOptionsCurrencyDisplayRegistry;
  currencySign?: "standard" | "accounting";
  unitDisplay?: "short" | "long" | "narrow"
  compactDisplay?: "short" | "long"
  notation?: "standard" | "scientific" | "engineering" | "compact"
  forceCompact?: boolean;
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

function shouldParseNumber(num: number | string): [number, boolean] {
  if (typeof num === 'string') {
    const strNum = Number.parseInt(num)
    return [strNum, !Number.isNaN(strNum)]
  } else if (typeof num === 'number') {
    return [num, !Number.isNaN(num)]
  } else {
    return [0, false]
  }
}

export const currencyFormatter = (maybeNum: number | string, options: CurrencyOptions = {}) => {
  const currency = options.currency || 'IDR'
  const lang = options.lang || 'en-US'
  const forceCompact = !!options.forceCompact

  const opts = parseCurrencyOptions(options)
  const [num, isNum] = shouldParseNumber(maybeNum)
  if (!isNum) return `${currency} 0`


  if (!Number.isFinite(num)) return 'N/A'
  if (num > 10_000_000_000 && forceCompact) {
    const y = new Intl.NumberFormat(lang, { ...opts, notation: "compact" })
    return y.format(num).toUpperCase()
  }

  const f = new Intl.NumberFormat(lang, opts)
  return f.format(num).toUpperCase()
}

export const percentageFormatter = (shouldNum: number | string, options: PercentageOptions) => {
  const lang = options.lang || 'en-US'
  const maximumFractionDigits = options.maximumFractionDigits || 2
  const minimumFractionDigits = options.minimumFractionDigits
  const [num, isNum] = shouldParseNumber(shouldNum)

  if (!isNum) return '-'

  return new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits, minimumFractionDigits }).format(num)
}

export const multiplierFormatter = (num: number, options: PercentageOptions) => {
  const lang = options.lang || 'en-US'
  const maximumFractionDigits = options.maximumFractionDigits || 2
  const minimumFractionDigits = options.minimumFractionDigits
  const str = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits, minimumFractionDigits }).format(num)

  return `${str} x`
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
  if (!data) return 'N/A'

  if (Object.keys(data).includes(key)) {
    const val = data[key as keyof typeof data]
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
  } else {
    console.log({ type, key })
  }

  return 'N/A'
}

export function safeDiv(a: number, b: number): number {
  if (b === 0) return 0.0
  if (a && b) return a / b
  return 0.0
}

export function sum(arr: number[]): number {
  return arr.reduce((acc: number, val: number) => acc + val, 0)
}

export function average(arr: number[]): number {
  if (arr.length === 0) return 0

  return sum(arr) / arr.length
}

export function median(arr: number[]): number {
  const len = arr.length
  if (arr.length === 0) return 0

  const sorted = [...arr].sort((a, b) => a - b)
  const mid = Math.floor(len / 2)
  return len % 2 !== 0 ? sorted[mid] : average([sorted[mid - 1], sorted[mid + 1]])
}

export function mean(arr: number[]): number {
  return average(arr)
}

export function net_present_value(arr: number[], discount: number): number {
  return arr.reduce((acc: number, curr: number, index: number) => {
    const period = index + 1
    return acc + (curr / Math.pow(1 + discount, period))
  }, 0)
}

export function getTranslation(translations: NormalizedLabel[] | KeyVal[], key: string): string {
  const data = translations.find(t => t.id === key)
  if (data && data.name) return data.name

  const d = data as KeyVal
  if (d && d.label) return d.label

  const k = (translations as KeyVal[]).find(t => t.key === key)
  if (k) {
    if (k.name) return k.name
    return k.label as string
  }

  return '-'
}

export function useActiveSidebar(): void {
  const drawer = document.getElementById('drawer')
  if (!drawer) return

  const links = Array.from(drawer.querySelectorAll('a'), el => el)
  const linkHrefs = links.map(l => l.pathname)
  const curr = document.location.pathname

  const match = closest(curr, linkHrefs)

  const link = links.find(l => l.pathname === match)
  if (link) {
    link.classList.add('bg-primary')
    link.setAttribute('aria-current', 'page')
  }
}
