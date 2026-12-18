import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { AcquirerMultipleConfig, AcquirerMultipleModelData, AcquirerMultipleModelScore, CalculationResult } from "../interface";
import { mean, median } from "./utils";

export default class AcquirerMultiple extends Calculator {
  readonly outstanding_shares: number;

  static name: string = 'Acquirer Multiple'
  static key: string = 'am'
  static type: string = 'valuation'
  static order: number = 7

  private raw_data: AcquirerMultipleModelData[];

  constructor(data: FundamentalData[], config: AcquirerMultipleConfig) {
    super(data, { name: 'Acquirer Multiple', key: 'am', type: 'valuation' })

    this.outstanding_shares = config.outstanding_shares || 1
    this.raw_data = this.prepare_raw_data()
  }

  override calculate(): CalculationResult {
    const input = this.calculate_model_input()
    const score = this.calculate_model_score()
    const evaluation = this.calculate_evaluation(score)

    return {
      score,
      input,
      evaluation,
      types: {
        ev_ebit: 'currency',
        ebit: 'currency',
        enterprise_value: 'currency',
        debt: 'currency',
        cash_sti: 'currency',
        minority_interest: 'currency',
        equity_value: 'currency',
        outstanding_shares: 'whole',
        period: 'whole',
        fair_value: 'currency',
      },
      raw: this.raw_data,
    }
  }

  private calculate_evaluation(score: AcquirerMultipleModelScore[]) {
    const amMedian = median(score.map(s => s.ev_ebit))
    const amMean = mean(score.map(s => s.ev_ebit))
    const ltm = this.getLTM()

    if (!ltm || this.outstanding_shares === 0) return {
      median: {},
      mean: {}
    }

    const ltmEBIT = ltm.income_statement.ebit()
    const ltmDebt = ltm.balance_sheet.debt()
    const ltmCSTI = ltm.balance_sheet.cash_sti()
    const ltmMiIn = ltm.balance_sheet.non_controlling_interest

    const evMedian = ltmEBIT * amMedian
    const evMean = ltmEBIT * amMean

    const evMed = this.sum([evMedian, ltmDebt, ltmCSTI, ltmMiIn])
    const evMea = this.sum([evMean, ltmDebt, ltmCSTI, ltmMiIn])

    return {
      median: {
        ev_ebit: amMedian,
        ebit: ltmEBIT,
        enterprise_value: evMedian,
        debt: ltmDebt,
        cash_sti: ltmCSTI,
        minority_interest: ltmMiIn,
        equity_value: evMed,
        outstanding_shares: this.outstanding_shares,
        fair_value: evMed / this.outstanding_shares,
      },
      mean: {
        ev_ebit: amMean,
        ebit: ltmEBIT,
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

  private calculate_model_score(): AcquirerMultipleModelScore[] {
    return this.raw_data.map((d: AcquirerMultipleModelData) => {
      return {
        ev_ebit: d.ev_ebit,
        period: d.period
      }
    })
  }

  private calculate_model_input(): AcquirerMultipleModelScore[] {
    return this.raw_data.map((d: AcquirerMultipleModelData) => {
      return {
        ev_ebit: d.ev_ebit,
        period: d.period
      }
    })
  }

  private prepare_raw_data(): AcquirerMultipleModelData[] {
    return this.fundamentals.map((d: FundamentalData) => {
      const enterprise_value = d.balance_sheet.enterprise_value()
      const operating_income = d.income_statement.operating_income

      const ev_ebit = enterprise_value / operating_income

      return {
        period: this.parsePeriod(d.period),
        ev_ebit,
        enterprise_value,
        operating_income,
        debt: d.balance_sheet.debt(),
        cash_sti: d.balance_sheet.cash_sti(),
        preferred_stock: d.balance_sheet.provisions,
        minority_interest: d.balance_sheet.non_controlling_interest,
        market_capital: d.balance_sheet.market_capital,
        diluted_shares: d.balance_sheet.outstanding_shares
      } as AcquirerMultipleModelData
    })
  }
}
