import { CalculationResult, MagicFormulaModelData, MagicFormulaModelInput, MagicFormulaModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class MagicFormula extends Calculator {
  readonly raw_data: MagicFormulaModelData[]

  readonly safe_threshold: number = 0.10
  readonly warning_threshold: number = 0.25

  static name: string = 'Magic Formula'
  static key: string = 'magic_formula'
  static type: string = 'qualitative'
  static order: number = 126

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Magic Formula', key: 'sloan', type: 'qualitative' })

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
        earning_yield: 'number',
        return_on_capital: 'number'
      }
    }
  }

  private calculate_score(inputs: MagicFormulaModelInput[]): MagicFormulaModelScore[] {
    return inputs
  }

  private calculate_input(): MagicFormulaModelInput[] {
    return this.raw_data.map((d: MagicFormulaModelData) => {
      return {
        period: d.period,
        earning_yield: this.safeDiv(d.ebit, d.enterprise_value),
        return_on_capital: this.safeDiv(d.ebit, d.working_capital + d.net_fixed_asset)
      }
    })
  }

  private prepare_raw_data(): MagicFormulaModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        ebit: f.income_statement.ebit(),
        enterprise_value: f.balance_sheet.enterprise_value(),
        net_fixed_asset: f.balance_sheet.property_plant_equipment,
        working_capital: f.balance_sheet.working_capital(),
      }
    })
  }
}
