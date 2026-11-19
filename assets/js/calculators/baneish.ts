import { BeneishModelConfig, BeneishModelData, BeneishModelInput, BeneishModelScore, CalculationResult } from "../interface";
import { BalanceSheet, FundamentalData } from "../models";
import Calculator from "./calculator";

export default class Beneish extends Calculator {
  readonly raw_data: BeneishModelData[]

  readonly possible_state: number = -2.22
  readonly strong_state: number = -1.78
  readonly max_state: number = -4.84

  static name: string = 'Beneish M-Score'
  static key: string = 'beneish'
  static type: string = 'qualitative'
  static order: number = 112

  readonly receivable_index: number
  readonly gross_margin_index: number
  readonly asset_quality_index: number
  readonly sales_growth_index: number
  readonly depreciation_index: number
  readonly sales_ga_index: number
  readonly leverage_index: number
  readonly total_accurals_index: number

  constructor(data: FundamentalData[], config: BeneishModelConfig) {
    super(data, { name: 'Beneish M-Score', key: 'beneish', type: 'qualitative' })

    this.receivable_index = config.receivable_index || 0.92
    this.gross_margin_index = config.receivable_index || 0.528
    this.asset_quality_index = config.asset_quality_index || 0.404
    this.sales_growth_index = config.sales_growth_index || 0.892
    this.sales_ga_index = config.sales_ga_index || -0.172
    this.depreciation_index = config.depreciation_index || 0.115
    this.leverage_index = config.leverage_index || -0.327
    this.total_accurals_index = config.total_accurals_index || 4.679

    this.raw_data = this.prepare_raw_data()


  }

  override calculate(): CalculationResult {
    const input = this.calculate_input()
    const score = this.calculate_score(input)

    return {
      raw: this.raw_data,
      score,
      evaluation: {},
      input,
      types: {
        period: 'whole',
        score: 'number',
        possible_manipulation: 'string',
        string_manipulation: 'string'
      }
    }
  }

  private calculate_score(inputs: BeneishModelInput[]): BeneishModelScore[] {
    return inputs.map((i: BeneishModelInput) => {
      const sum = this.sum([i.day_sales_receivables, i.gross_margin, i.asset_quality, i.sales_growth, i.depreciation, i.sales_ga, i.leverage, i.total_accruals])
      const score = this.max_state + sum
      return {
        period: i.period,
        score,
        possible_manipulation: score > this.possible_state,
        strong_manipulation: score > this.strong_state,
      } as BeneishModelScore
    })
  }

  private default_model_return(period: number): BeneishModelInput {
    return {
      period,
      day_sales_receivables: 0.0,
      gross_margin: 0.0,
      asset_quality: 0.0,
      sales_growth: 0.0,
      depreciation: 0.0,
      sales_ga: 0.0,
      leverage: 0.0,
      total_accruals: 0.0
    }
  }

  private calculate_input(): BeneishModelInput[] {
    return this.raw_data.map((d: BeneishModelData, index: number) => {
      if (index === 1) return this.default_model_return(d.period)

      const prev = this.raw_data[index - 1]
      if (!prev) return this.default_model_return(d.period)

      const day_sales_receivables = (d.receivable_days / (prev.receivable_days * this.receivable_index)) || 0.0
      const gross_margin = (prev.gross_margin / (d.gross_margin * this.gross_margin_index)) || 0.0
      const asset_quality = this.calculate_asset_quality(d, prev)
      const sales_growth = (d.sales / (prev.sales * this.sales_growth_index)) || 0.0
      const depreciation = this.calculate_depreciation(d, prev)
      const sales_ga = (d.sga_expenses / (prev.sga_expenses * this.sales_ga_index)) || 0.0
      const leverage = (d.leverage / (prev.leverage * this.leverage_index)) || 0.0
      const total_accruals = this.safeDiv(d.change_in_working_capital, d.total_assets) * this.total_accurals_index

      return {
        period: d.period,
        day_sales_receivables,
        gross_margin,
        asset_quality,
        sales_growth,
        depreciation,
        sales_ga,
        leverage,
        total_accruals
      } as BeneishModelInput
    })
  }

  private calculate_depreciation(current: BeneishModelData, prev: BeneishModelData): number {
    const cur = this.safeDiv(current.depreciation_and_amortization, current.net_ppe)
    const pre = this.safeDiv(prev.depreciation_and_amortization, prev.net_ppe)
    const tem = this.safeDiv(pre, cur)

    return tem * this.depreciation_index
  }

  private calculate_asset_quality(current: BeneishModelData, prev: BeneishModelData): number {
    const nca = current.non_current_asset - current.net_ppe
    const pnca = prev.non_current_asset - prev.net_ppe

    const temp1 = this.safeDiv(nca, current.total_assets)
    const temp2 = this.safeDiv(pnca, prev.total_assets)
    const temp3 = this.safeDiv(temp1, temp2)

    return temp3 * this.asset_quality_index
  }

  private change_in_working_capital(index: number, d: BalanceSheet): number {
    if (index === 0) return 0.0

    const prev = this.fundamentals[index]
    if (!prev) return 0.0

    const prevBS = prev.balance_sheet
    return prevBS.working_capital() - d.working_capital()
  }


  private prepare_raw_data(): BeneishModelData[] {
    return this.fundamentals.map((f: FundamentalData, index: number) => {
      const change_in_working_capital = this.change_in_working_capital(index, f.balance_sheet)

      return {
        period: this.parsePeriod(f.period),
        sales: f.income_statement.revenue,
        net_receivables: f.balance_sheet.short_term_investment,
        cogs: f.income_statement.cogs,
        gross_margin: f.income_statement.gross_margin(),
        total_assets: f.balance_sheet.total_assets,
        current_asset: f.balance_sheet.current_asset(),
        non_current_asset: f.balance_sheet.non_current_asset(),
        net_ppe: f.balance_sheet.property_plant_equipment,
        depreciation_and_amortization: f.income_statement.depreciation_and_amortization,
        sga_expenses: f.income_statement.general_administrative,
        leverage: this.safeDiv(f.balance_sheet.debt(), f.balance_sheet.total_assets),
        change_in_working_capital,
      } as BeneishModelData
    })
  }
}
