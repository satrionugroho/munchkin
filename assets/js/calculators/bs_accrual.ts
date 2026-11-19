import { BSAccrualModelData, BSAccrualModelInput, BSAccrualModelScore, CalculationResult, } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class BSAccrual extends Calculator {
  readonly raw_data: BSAccrualModelData[]

  readonly safe_threshold: number = 0.10
  readonly warning_threshold: number = 0.25

  static name: string = 'Balance Sheet Accrual'
  static key: string = 'bs_accrual'
  static type: string = 'qualitative'
  static order: number = 120

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Balance Sheet Accrual', key: 'bs_accrual', type: 'qualitative' })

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
        condition: 'string'
      }
    }
  }

  private calculate_score(inputs: BSAccrualModelInput[]): BSAccrualModelScore[] {
    return inputs.map((i: BSAccrualModelInput, index: number) => {
      if (index === 0) return {
        score: 0.0,
        period: i.period,
        condition: "safe"
      }

      const prev = inputs[index - 1] as BSAccrualModelInput
      const avg = this.avg([prev.net_operating_asset, i.net_operating_asset])
      const score = this.safeDiv(i.net_operating_asset - prev.net_operating_asset, avg)
      const abs = Math.abs(score)

      return {
        score,
        condition: abs < this.safe_threshold ? 'safe' : abs < this.warning_threshold ? 'warning' : 'danger',
        period: i.period,
      }
    })
  }

  private calculate_input(): BSAccrualModelInput[] {
    return this.raw_data.map((d: BSAccrualModelData) => {
      return {
        period: d.period,
        net_operating_asset: (d.total_assets - d.cash) - (d.total_liabilities - d.total_debt)
      }
    })
  }

  private prepare_raw_data(): BSAccrualModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        total_assets: f.balance_sheet.total_assets,
        cash: f.balance_sheet.cash_equivalent,
        total_liabilities: f.balance_sheet.total_liabilities,
        total_debt: f.balance_sheet.debt()
      }
    })
  }
}
