import { CalculationResult, ShareholderYieldModelData, ShareholderYieldModelInput, ShareholderYieldModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class ShareholderYield extends Calculator {
  readonly raw_data: ShareholderYieldModelData[]

  readonly price: number;

  static name: string = 'Shareholder Yield'
  static key: string = 'yield'
  static type: string = 'qualitative'
  static order: number = 111

  constructor(data: FundamentalData[], config: { price: number }) {
    super(data, { name: 'Shareholder Yield', key: 'yield', type: 'qualitative' })

    this.price = config.price

    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const input = this.calculate_input()
    const score = this.calculate_score(input)

    return {
      raw: this.raw_data,
      evaluation: {},
      input,
      types: {
        period: 'whole',
        yield: 'percentage'
      },
      score,
    }
  }

  private calculate_score(inputs: ShareholderYieldModelInput[]): ShareholderYieldModelScore[] {
    return inputs.map((i: ShareholderYieldModelInput) => {
      return {
        period: i.period,
        yield: i.buyback_yield + i.dividend_yield
      }
    })
  }

  private calculate_input(): ShareholderYieldModelInput[] {
    return this.raw_data.map((r: ShareholderYieldModelData, index: number) => {
      const prev_change = this.decide_prev_change(index, r, "outstanding_shares")
      const buyback_yield = this.safeDiv(prev_change, r.outstanding_shares)

      return {
        period: r.period,
        dividend_yield: r.dividend_yield,
        buyback_yield,
      }
    })
  }

  private decide_prev_change(index: number, d: ShareholderYieldModelData, item: string): number {
    if (index === 0) return 0.0

    const prev = this.raw_data[index]
    if (!prev) return 0.0

    const key = item as keyof ShareholderYieldModelData

    return prev[key] - d[key]
  }

  private prepare_raw_data(): ShareholderYieldModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      const dividend_yield = this.safeDiv(f.cashflow.dividend_per_share(f.balance_sheet.outstanding_shares), this.price)

      return {
        period: this.parsePeriod(f.period),
        dividend_yield,
        outstanding_shares: f.balance_sheet.outstanding_shares
      } as ShareholderYieldModelData
    })
  }
}
