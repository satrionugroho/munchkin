import { CalculationResult, DupontModelData, DupontModelInput, DupontModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class Dupont extends Calculator {
  readonly raw_data: DupontModelData[];

  static name: string = 'Dupont Analysis'
  static key: string = 'dupont'
  static type: string = 'qualitative'
  static order: number = 116

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Dupont Analysis', key: 'dupont', type: 'qualitative' })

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
        score: 'number',
        period: 'whole',
      }
    }
  }

  private calculate_score(inputs: DupontModelInput[]): DupontModelScore[] {
    return inputs.map((i: DupontModelInput) => {
      const score = i.equity_multiplier * i.asset_turnover * i.net_profit
      return {
        score,
        period: i.period,
      } as DupontModelScore
    })
  }

  private calculate_input(): DupontModelInput[] {
    return this.raw_data.map((d: DupontModelData, index: number) => {
      if (index === 0) return {
        period: d.period,
        net_profit: 0,
        asset_turnover: 0,
        equity_multiplier: 0
      }

      const prev = this.raw_data[index - 1]
      const avg_asset = this.avg([d.total_assets, prev.total_assets])
      const avg_sharehold = this.avg([d.shareholders_equity, prev.shareholders_equity])

      return {
        period: d.period,
        net_profit: this.safeDiv(d.net_income, d.revenue),
        asset_turnover: this.safeDiv(d.revenue, avg_asset),
        equity_multiplier: this.safeDiv(avg_asset, avg_sharehold)
      }
    })
  }

  private prepare_raw_data(): DupontModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        net_income: f.income_statement.net_income,
        revenue: f.income_statement.revenue,
        total_assets: f.balance_sheet.total_assets,
        shareholders_equity: f.balance_sheet.shareholders_equity_in_company
      }
    })
  }
}
