import { CalculationResult, CFAccrualModelData, CFAccrualModelInput, CFAccrualModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class CFAccrual extends Calculator {
  readonly raw_data: CFAccrualModelData[]

  readonly safe_threshold: number = 0.10
  readonly warning_threshold: number = 0.25

  static name: string = 'Cashflow Accrual'
  static key: string = 'cf_accrual'
  static type: string = 'qualitative'
  static order: number = 121

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Cashflow Accrual', key: 'bs_accrual', type: 'qualitative' })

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

  private calculate_score(inputs: CFAccrualModelInput[]): CFAccrualModelScore[] {
    return inputs.map((i: CFAccrualModelInput, index: number) => {
      if (index === 0) return {
        score: 0.0,
        period: i.period,
        condition: "safe"
      }

      const prev = inputs[index - 1] as CFAccrualModelInput
      const avg = this.avg([prev.net_operating_asset, i.net_operating_asset])
      const score = this.safeDiv(i.net_income - i.cashflow, avg)
      const abs = Math.abs(score)

      return {
        score,
        condition: abs < this.safe_threshold ? 'safe' : abs < this.warning_threshold ? 'warning' : 'danger',
        period: i.period,
      }
    })
  }

  private calculate_input(): CFAccrualModelInput[] {
    return this.raw_data.map((d: CFAccrualModelData) => {
      return {
        period: d.period,
        net_operating_asset: (d.total_assets - d.cash) - (d.total_liabilities - d.total_debt),
        cashflow: d.operating + d.investing,
        net_income: d.net_income
      }
    })
  }

  private prepare_raw_data(): CFAccrualModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        total_assets: f.balance_sheet.total_assets,
        cash: f.balance_sheet.cash_equivalent,
        total_liabilities: f.balance_sheet.total_liabilities,
        total_debt: f.balance_sheet.debt(),
        net_income: f.income_statement.net_income,
        operating: f.cashflow.net_cash_operating,
        investing: f.cashflow.net_cash_investing,
      }
    })
  }
}
