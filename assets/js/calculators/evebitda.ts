import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { CalculationResult, EVEBITDAModelConfig, EVEBITDAModelData, EVEBITDAModelInput, EVEBITDAModelScore } from "../interface";
import { mean, median } from "./utils";

export default class EVEBITDA extends Calculator {
  readonly outstanding_shares: number;

  private raw_data: EVEBITDAModelData[];

  static name: string = 'EV/EBITDA'
  static key: string = 'evebitda'
  static type: string = 'valuation'
  static order: number = 8

  constructor(data: FundamentalData[], config: EVEBITDAModelConfig) {
    super(data, { name: 'EV/EBITDA', key: 'evebitda', type: 'valuation' })

    this.outstanding_shares = config.outstanding_shares || 1
    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const input = this.calculate_model_input()
    const score = this.calculate_model_score(input)
    const evaluation = this.calculate_evaluation(score)

    return {
      score,
      evaluation,
      input,
      types: {
        ev_ebitda: 'currency',
        ebit: 'currency',
        debt: 'currency',
        minority_interest: 'currency',
        cash_sti: 'currency',
        equity_value: 'currency',
        outstanding_shares: 'whole',
        fair_value: 'currency',
        enterprise_value: 'currency',
        period: 'whole'
      },
      raw: this.raw_data,
    }
  }

  private calculate_evaluation(score: EVEBITDAModelScore[]) {
    const amMedian = median(score.map(s => s.ev_ebitda))
    const amMean = mean(score.map(s => s.ev_ebitda))
    const ltm = this.getLTM()

    if (!ltm || this.outstanding_shares === 0) return {
      median: {},
      mean: {}
    }

    const ltmEBIT = ltm.income_statement.ebitda()
    const ltmDebt = ltm.balance_sheet.debt()
    const ltmCSTI = ltm.balance_sheet.cash_sti()
    const ltmMiIn = ltm.balance_sheet.non_controlling_interest

    const evMedian = ltmEBIT * amMedian
    const evMean = ltmEBIT * amMean

    const evMed = this.sum([evMedian, ltmDebt, ltmCSTI, ltmMiIn])
    const evMea = this.sum([evMean, ltmDebt, ltmCSTI, ltmMiIn])

    return {
      median: {
        ev_ebitda: amMedian,
        ebitda: ltmEBIT,
        enterprise_value: evMedian,
        debt: ltmDebt,
        cash_sti: ltmCSTI,
        minority_interest: ltmMiIn,
        equity_value: evMed,
        outstanding_shares: this.outstanding_shares,
        fair_value: evMed / this.outstanding_shares,
      },
      mean: {
        ev_ebitda: amMean,
        ebitda: ltmEBIT,
        enterprise_value: evMean,
        debt: ltmDebt,
        cash_sti: ltmCSTI,
        minority_interest: ltmMiIn,
        equity_value: evMea,
        outstanding_shares: this.outstanding_shares,
        fair_value: evMea / this.outstanding_shares,
      }
    }
  }

  private calculate_model_input(): EVEBITDAModelInput[] {
    return this.raw_data.map((d: EVEBITDAModelData) => {
      const ev_ebitda = this.calculate_ev_ebitda(d)
      return {
        ev_ebitda,
        period: d.period
      }
    })
  }

  private calculate_model_score(inputs: EVEBITDAModelInput[]): EVEBITDAModelScore[] {
    return inputs
  }

  private calculate_ev_ebitda(d: EVEBITDAModelData): number {
    if (d.ebitda != 0) return d.enterprise_value / d.ebitda

    return 0.0
  }

  private prepare_raw_data(): EVEBITDAModelData[] {
    return this.fundamentals.map((d: FundamentalData) => {
      return {
        ebitda: d.income_statement.ebitda(),
        enterprise_value: d.balance_sheet.enterprise_value(),
        period: this.parsePeriod(d.period),
        debt: d.balance_sheet.debt(),
        cash_sti: d.balance_sheet.cash_sti(),
        minority_interest: d.balance_sheet.non_controlling_interest,
        market_capital: d.balance_sheet.market_capital,
        diluted_shares: d.balance_sheet.outstanding_shares
      } as EVEBITDAModelData
    })
  }
}
