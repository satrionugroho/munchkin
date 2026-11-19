import { CalculationResult, PiotroskyModelScore, UnholyTrinityModelData, UnholyTrinityModelInput, UnholyTrinityModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";
import Piotrosky from "./piotrosky";

export default class UnholyTrinity extends Calculator {
  readonly raw_data: UnholyTrinityModelData[];

  static name: string = 'Unholy Trinity'
  static key: string = 'unholy'
  static type: string = 'qualitative'
  static order: number = 119

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Unholy Trinity', key: 'unholy', type: 'qualitative' })

    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const input = this.calculate_input()
    const score = this.calculate_score(input)

    return {
      raw: this.raw_data,
      input,
      score,
      evaluation: {},
      types: {
        period: 'whole',
        score: 'number',
        ok: 'boolean'
      }
    }
  }

  private calculate_score(inputs: UnholyTrinityModelInput[]): UnholyTrinityModelScore[] {
    return inputs.map((i: UnholyTrinityModelInput) => {
      const score = [i.total_asset, i.f_score, i.price_to_sales].filter(Boolean).length
      return {
        score,
        period: i.period,
        ok: score < 3
      } as UnholyTrinityModelScore
    })
  }

  private calculate_input(): UnholyTrinityModelInput[] {
    return this.raw_data.map((d: UnholyTrinityModelData, index: number) => {
      if (index === 0) return {
        period: d.period,
        price_to_sales: false,
        f_score: false,
        total_asset: false,
      }

      const prev = this.raw_data[index - 1] as UnholyTrinityModelData
      const total_asset = (this.safeDiv(d.total_assets, prev.total_assets) - 1) > 0.1

      return {
        period: d.period,
        price_to_sales: (d.market_capital / d.sales) > 1,
        f_score: d.f_score < 3,
        total_asset,
      }
    })
  }

  private prepare_raw_data(): UnholyTrinityModelData[] {
    const piotrosky = new Piotrosky(this.fundamentals)
    const result: CalculationResult = piotrosky.calculate()
    const scores = result.score as PiotroskyModelScore[]

    return this.fundamentals.map((f: FundamentalData) => {
      const period = this.parsePeriod(f.period)
      const score = scores.find((s: PiotroskyModelScore) => s.period === period)

      return {
        period,
        market_capital: f.balance_sheet.market_capital,
        sales: f.income_statement.revenue,
        f_score: score?.score || 0.0,
        total_assets: f.balance_sheet.total_assets,
      }
    })
  }
}
