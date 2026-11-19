import { CalculationResult, PiotroskyModelData, PiotroskyModelInput, PiotroskyModelScore } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class Piotrosky extends Calculator {
  readonly raw_data: PiotroskyModelData[]

  static name: string = 'Piotrosky F-Score'
  static key: string = 'piotrosky'
  static type: string = 'qualitative'
  static order: number = 110

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Piotrosky F-Score', key: 'piotrosky', type: 'qualitative' })

    this.raw_data = this.calculate_raw_data()
  }

  override calculate(): CalculationResult {
    const input: PiotroskyModelInput[] = this.calculate_input()
    const score = this.calculate_score(input)

    return {
      raw: this.raw_data,
      input,
      score,
      types: {
        period: 'whole',
        score: 'number',
      },
      evaluation: undefined
    }
  }

  private calculate_score(inputs: PiotroskyModelInput[]): PiotroskyModelScore[] {
    return inputs.map((i: PiotroskyModelInput) => {
      const score = [Object.values(i.operating_efficiency), Object.values(i.leverage_liquidity), Object.values(i.profitability)].flat().filter(Boolean).length

      return {
        period: i.period,
        score,
      }
    })
  }

  private calculate_input(): PiotroskyModelInput[] {
    return this.raw_data.map((d: PiotroskyModelData, index: number) => {
      const positive_change_roa = this.decide_prev_change(index, d, 'roa')
      const profitability = {
        positive_roa: d.roa > 0,
        positive_ocf: d.operating_cashflow > 0,
        positive_change_roa,
        accruals: d.roa > d.accruals
      }

      const leverage_liquidity = {
        reduction: this.decide_prev_change(index, d, 'leverage'),
        increase_current_ratio: this.decide_prev_change(index, d, 'current_ratio'),
        new_shares: this.decide_prev_change(index, d, 'outstanding_shares')
      }

      const operating_efficiency = {
        positive_gross_margin: this.decide_prev_change(index, d, 'gross_margin'),
        positive_asset_change: this.decide_prev_change(index, d, 'asset_turnover')
      }

      return {
        period: d.period,
        profitability,
        leverage_liquidity,
        operating_efficiency
      } as PiotroskyModelInput
    })
  }

  private decide_prev_change(index: number, d: PiotroskyModelData, item: string): boolean {
    if (index === 0) return true

    const prev = this.raw_data[index]
    if (!prev) return true

    const key = item as keyof PiotroskyModelData

    return prev[key] < d[key]
  }

  private calculate_raw_data(): PiotroskyModelData[] {
    return this.fundamentals.map((f: FundamentalData, index: number) => {
      const operating_cashflow = f.cashflow.net_cash_operating
      const total_assets = f.balance_sheet.total_assets
      const prev_asset = index === 0 ? 0 : this.fundamentals[index - 1].balance_sheet.total_assets
      const average_asset = this.avg([prev_asset, total_assets])

      return {
        period: this.parsePeriod(f.period),
        roa: f.income_statement.return_of_asset(f.balance_sheet.total_assets),
        operating_cashflow,
        total_assets,
        accruals: this.safeDiv(operating_cashflow, total_assets),
        long_term_debt: f.balance_sheet.long_term_debt,
        leverage: this.safeDiv(f.balance_sheet.long_term_debt, total_assets),
        current_ratio: f.balance_sheet.current_ratio(),
        outstanding_shares: f.balance_sheet.outstanding_shares,
        sales: f.income_statement.revenue,
        cogs: f.income_statement.cogs,
        gross_margin: f.income_statement.gross_margin(),
        asset_turnover: f.income_statement.asset_turnover(average_asset)
      } as PiotroskyModelData
    })

  }
}
