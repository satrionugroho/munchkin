import { safeDiv as sDiv } from "../utils";
import { FundamentalData } from "../models";

export type CalculatorType =
  | "valuation"
  | "qualitative"
  | "na"

export default class Calculator {
  readonly fundamentals: FundamentalData[]
  readonly name: string;
  readonly key: string;
  readonly type: CalculatorType;

  constructor(data: FundamentalData[], config: Record<string, string | number>) {
    this.fundamentals = data.filter(a => a.period.includes('FY') || a.period === 'LTM').sort((a, b) => {
      const periodA = this.parsePeriod(a.period)
      const periodB = this.parsePeriod(b.period)

      return periodA - periodB
    })

    this.name = config.name as string || "unamed"
    this.key = config.key as string || "unkeyed"
    this.type = config.type as CalculatorType || "na"
  }

  public calculate() { }

  set_default(_config: any) { }

  public recalculate(config: any) {
    this.set_default(config)
    return this.calculate()
  }



  public parsePeriod(period: string, sw: number = 1): number {
    if (period.toLowerCase() === 'ltm' && sw == 1) return Number.MAX_SAFE_INTEGER
    if (period.toLowerCase() === 'ltm' && sw == 0) return Number.MIN_SAFE_INTEGER

    const numberString = period.replace(/\D/g, '')
    return parseInt(numberString)
  }

  getLTM(): FundamentalData | undefined {
    const ltm = this.fundamentals.find(f => f.period.includes('LTM'))
    if (ltm) return ltm
    return undefined
  }

  safeDiv(a: number, b: number): number {
    return sDiv(a, b)
  }

  avg(nums: number[]): number {
    const l = nums.length
    const t = this.sum(nums)

    return t / l
  }

  sum(nums: number[]): number {
    return nums.reduce((acc: number, val: number) => {
      return acc + val
    }, 0)
  }
}
