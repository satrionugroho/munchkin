import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { CalculationResult, NCAVModelData, NCAVModelScore, NNWCModelConfig } from "../interface";

export default class NetCurrentAssetValue extends Calculator {
  readonly outstanding_shares: number

  readonly raw_data: NCAVModelData[]

  static name: string = 'Net Current Asset Value'
  static key: string = 'ncav'
  static type: string = 'valuation'
  static order: number = 10

  constructor(data: FundamentalData[], config: NNWCModelConfig) {
    super(data, { name: 'Net Current Asset Value', key: 'ncav', type: 'valuation' })

    this.outstanding_shares = config.outstanding_shares
    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const score = this.calculate_score()
    const evaluation = this.evaluation(score)

    return {
      raw: this.raw_data,
      input: this.raw_data,
      score,
      evaluation,
      types: {
        ncav: 'currency',
        fair_value: 'currency',
        period: 'whole'
      }
    }
  }

  private evaluation(scores: NCAVModelScore[]) {
    const ltm = scores.find(s => s.period === Number.MAX_SAFE_INTEGER)
    if (!ltm) return {
      fair_value: 0.0
    }

    return {
      fair_value: ltm.fair_value
    }
  }

  private calculate_score(): NCAVModelScore[] {
    return this.raw_data.map((i: NCAVModelData) => {
      const ncav = i.current_asset - i.total_liabilities

      return {
        period: i.period,
        ncav,
        fair_value: this.safeDiv(ncav, i.outstanding_shares)
      } as NCAVModelScore
    })
  }

  private prepare_raw_data(): NCAVModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        current_asset: f.balance_sheet.current_asset(),
        total_liabilities: f.balance_sheet.total_liabilities,
        period: this.parsePeriod(f.period),
        outstanding_shares: f.balance_sheet.outstanding_shares
      } as NCAVModelData
    })
  }
}
