import { CalculationResult, SloanRatioModelData, SloanRatioModelInput, SloanRatioModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class SloanRatio extends Calculator {
  readonly raw_data: SloanRatioModelData[]

  readonly safe_threshold: number = 0.10
  readonly warning_threshold: number = 0.25

  static name: string = 'Sloan Ratio'
  static key: string = 'sloan'
  static type: string = 'qualitative'
  static order: number = 122

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Sloan Ratio', key: 'sloan', type: 'qualitative' })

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
        confition: 'string',
        period: 'whole',
        score: 'number'
      }
    }
  }

  private calculate_score(inputs: SloanRatioModelInput[]): SloanRatioModelScore[] {
    return inputs.map((i: SloanRatioModelInput) => {
      const score = this.safeDiv(i.cashflow, i.total_assets)
      const abs = Math.abs(score)

      return {
        score,
        condition: abs < this.safe_threshold ? 'safe' : abs < this.warning_threshold ? 'warning' : 'danger',
        period: i.period,
      }
    })
  }

  private calculate_input(): SloanRatioModelInput[] {
    return this.raw_data.map((d: SloanRatioModelData) => {
      return {
        period: d.period,
        cashflow: d.net_income - d.operating - d.investing,
        total_assets: d.total_assets
      }
    })
  }

  private prepare_raw_data(): SloanRatioModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        net_income: f.income_statement.net_income,
        operating: f.cashflow.net_cash_operating,
        investing: f.cashflow.net_cash_investing,
        total_assets: f.balance_sheet.total_assets
      }
    })
  }
}
