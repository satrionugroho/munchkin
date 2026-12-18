import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { CalculationResult, NNWCModelConfig, NNWCModelData, NNWCModelInput, NNWCModelScore } from "../interface";

export default class NetWorkingCapital extends Calculator {
  readonly outstanding_shares: number
  readonly receivable_discount: number
  readonly inventory_discount: number

  readonly raw_data: NNWCModelData[]

  static name: string = 'Net Working Capital'
  static key: string = 'nnwc'
  static type: string = 'valuation'
  static order: number = 9

  constructor(data: FundamentalData[], config: NNWCModelConfig) {
    super(data, { name: 'Net Working Capital', key: 'nnwc', type: 'valuation' })

    this.outstanding_shares = config.outstanding_shares
    this.receivable_discount = config.receivable_discount
    this.inventory_discount = config.inventory_discount
    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const input = this.calculate_input()
    const score = this.calculate_score(input)
    const evaluation = this.evaluation(score)

    return {
      raw: this.raw_data,
      input,
      score,
      evaluation,
      types: {
        nnwc: 'currency',
        fair_value: 'currency',
        period: 'whole'
      }
    }
  }

  private evaluation(scores: NNWCModelScore[]) {
    const ltm = scores.find(s => s.period === Number.MAX_SAFE_INTEGER)
    if (!ltm) return {
      fair_value: 0.0
    }

    return {
      fair_value: ltm.fair_value
    }
  }

  private calculate_score(input: NNWCModelInput[]): NNWCModelScore[] {
    return input.map((i: NNWCModelInput) => {
      const nnwc = this.sum([i.cash_and_marketable, i.receivable, -i.total_liabilities, i.inventory])
      return {
        period: i.period,
        nnwc,
        fair_value: this.safeDiv(nnwc, i.outstanding_shares)
      } as NNWCModelScore
    })
  }

  private calculate_input(): NNWCModelInput[] {
    return this.raw_data.map((d: NNWCModelData) => {
      return {
        cash_and_marketable: d.cash_sti - d.restricted_cash,
        receivable: d.total_receivables * this.receivable_discount,
        inventory: d.inventory * this.inventory_discount,
        total_liabilities: d.total_liabilities,
        outstanding_shares: d.outstanding_shares,
        period: d.period,
      } as NNWCModelInput
    })
  }

  private prepare_raw_data(): NNWCModelData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      return {
        cash_sti: f.balance_sheet.cash_sti(),
        restricted_cash: 0,
        total_receivables: f.balance_sheet.total_receivable(),
        inventory: f.balance_sheet.inventories,
        total_liabilities: f.balance_sheet.total_liabilities,
        period: this.parsePeriod(f.period),
        outstanding_shares: f.balance_sheet.outstanding_shares
      } as NNWCModelData
    })
  }
}
