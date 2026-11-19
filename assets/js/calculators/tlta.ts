import { CalculationResult, TLTAModelData, TLTAModelInput, TLTAModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class LiabilitiesAssets extends Calculator {
  readonly raw_data: TLTAModelData[]

  readonly safe_threshold: number = 0.10
  readonly warning_threshold: number = 0.25

  static name: string = 'Total Liabilities / Total Assets'
  static key: string = 'tlta'
  static type: string = 'qualitative'
  static order: number = 123

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Total Liabilities / Total Assets', key: 'tlta', type: 'qualitative' })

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
        period: 'whole'
      }
    }
  }

  private calculate_score(inputs: TLTAModelInput[]): TLTAModelScore[] {
    return inputs.map((i: TLTAModelInput) => {
      const score = this.safeDiv(i.total_liabilities, i.total_assets)

      return {
        score,
        period: i.period,
      }
    })
  }

  private calculate_input(): TLTAModelInput[] {
    return this.raw_data
  }

  private prepare_raw_data(): TLTAModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        total_liabilities: f.balance_sheet.total_liabilities,
        total_assets: f.balance_sheet.total_assets,
      }
    })
  }
}
