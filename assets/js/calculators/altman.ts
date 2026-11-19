import { AltmanModelData, AltmanModelInput, AltmanModelScore, CalculationResult } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class Altman extends Calculator {
  readonly raw_data: AltmanModelData[];

  readonly high_bankrupt_threshold: number = 1.8
  readonly likely_bankrupt_threshold: number = 2.7

  static name: string = 'Altman Z-Score'
  static key: string = 'altman'
  static type: string = 'qualitative'
  static order: number = 115

  readonly wcta: number;
  readonly reta: number;
  readonly ebit: number;
  readonly mvtl: number;
  readonly sata: number;

  constructor(data: FundamentalData[]) {
    super(data, { name: 'Altman Z-Score', key: 'altman', type: 'qualitative' })

    this.raw_data = this.prepare_raw_data()

    this.wcta = 1.2
    this.reta = 1.4
    this.ebit = 3.3
    this.mvtl = 0.6
    this.sata = 1.0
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
        high_bankrupt: 'boolean',
        likely_bankrupt: 'boolean'
      }
    }
  }

  private calculate_score(inputs: AltmanModelInput[]): AltmanModelScore[] {
    return inputs.map((i: AltmanModelInput) => {
      const score = this.sum([i.working_total_asset, i.restircted_earning_total_asset, i.ebit_total_asset, i.mv_total_liabilities, i.sales_total_asset])
      return {
        score,
        period: i.period,
        high_bankrupt: score <= this.high_bankrupt_threshold && score != 0.0,
        likely_bankrupt: score <= this.likely_bankrupt_threshold && score != 0.0
      } as AltmanModelScore
    })
  }

  private calculate_input(): AltmanModelInput[] {
    return this.raw_data.map((d: AltmanModelData) => {
      return {
        period: d.period,
        working_total_asset: this.safeDiv(d.working_capital, d.total_assets) * this.wcta,
        restircted_earning_total_asset: this.safeDiv(d.restricted_earning, d.total_assets) * this.reta,
        ebit_total_asset: this.safeDiv(d.ebit, d.total_assets) * this.ebit,
        mv_total_liabilities: this.safeDiv(d.market_capital, d.total_liabilities),
        sales_total_asset: this.safeDiv(d.revenue, d.total_assets)
      }
    })
  }

  private prepare_raw_data(): AltmanModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        period: this.parsePeriod(f.period),
        total_current_asset: f.balance_sheet.current_asset(),
        restricted_cash: 0,
        total_current_liabilities: f.balance_sheet.total_current_liabilities,
        working_capital: f.balance_sheet.working_capital(),
        total_liabilities: f.balance_sheet.total_liabilities,
        total_assets: f.balance_sheet.total_assets,
        restricted_earning: 0,
        ebit: f.income_statement.ebit(),
        market_capital: f.balance_sheet.market_capital,
        revenue: f.income_statement.revenue
      }
    })
  }
}
