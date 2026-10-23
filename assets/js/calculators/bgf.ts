import Calculator from "./calculator";
import { FundamentalData } from "../models";
import { mean, median } from "./utils";
import { BenjaminGrahamModelConfig, BenjaminGrahamModelData, BenjaminGrahamModelInput, BenjaminGrahamModelScore, CalculationResult, RollingData } from "../interface";

export default class BenjaminGrahamModel extends Calculator {
  readonly growth_rate: number;
  readonly stock_growth: number;
  readonly growth_multiplier: number;
  readonly minimum_rate_return: number;
  readonly corporate_bond_rate: number;
  readonly period: number;

  static name: string = 'Benjamin Graham Model'
  static key: string = 'bgf'
  static type: string = 'valuation'
  static order: number = 6

  public selected_period: number;

  private raw_data: BenjaminGrahamModelData[]

  constructor(data: FundamentalData[], config: BenjaminGrahamModelConfig) {
    super(data, { name: 'Benjamin Graham Model', key: 'bgf', type: 'valuation' })

    this.growth_rate = config.growth_rate || 0.16
    this.stock_growth = config.stock_growth || 7
    this.growth_multiplier = config.growth_multiplier || 1
    this.minimum_rate_return = config.minimum_rate_return || 4.4
    this.corporate_bond_rate = config.corporate_bond_rate || 2.4
    this.selected_period = 0

    this.raw_data = this.prepare_raw_data()
    if (this.raw_data.length > 10) {
      this.period = 10
    } else {
      this.period = this.raw_data.length
    }
  }

  public calculate(): CalculationResult {
    const input: BenjaminGrahamModelInput[] = this.raw_data.map(f => {
      if (f.outstanding_shares > 0) {
        return {
          diluted_eps: f.net_income / f.outstanding_shares,
          period: f.period,
        }
      }

      return {
        diluted_eps: 0.0,
        period: f.period,
      }
    })
    const rolling: RollingData[] = this.calculate_rolling_period(input)
    const score = this.calculate_score(input)
    const evaluation = this.evaluation(score)

    return {
      raw: this.raw_data,
      input,
      rolling,
      score,
      types: {
        diluted_eps: 'multiplier',
        stock_growth: 'multiplier',
        yield_adj: 'multiplier',
        total_pe: 'multiplier',
        fair_value: 'currency',
        growth_pe: 'multiplier',
        period: 'whole',
        epd: 'multiplier',
      },
      evaluation,
    }
  }

  private evaluation(score: BenjaminGrahamModelScore[]) {
    const growth_pe = this.growth_multiplier * this.growth_rate * 100
    const yield_adj = this.minimum_rate_return / this.corporate_bond_rate
    const diluted_eps = (score.length === 0 || score.length < this.selected_period) ? 0.0 : score[this.selected_period].eps

    return {
      diluted_eps,
      stock_growth: this.stock_growth,
      growth_pe,
      yield_adj,
      total_pe: growth_pe + this.stock_growth,
      fair_value: yield_adj * (growth_pe + this.stock_growth) * diluted_eps
    }
  }

  private calculate_score(input: BenjaminGrahamModelInput[]): BenjaminGrahamModelScore[] {
    const length: number = this.period
    const year: number = (new Date()).getFullYear()
    const lastInput: BenjaminGrahamModelInput = input.sort((a, b) => b.period - a.period)[0]

    return Array.from({ length }, (_, i) => i + year).reduce((acc, y) => {
      const lastEps = acc[0]
      if (lastEps) {
        const eps = lastEps.eps * (1 + this.growth_rate)
        return [{
          period: y,
          eps: eps
        }, ...acc]
      }

      return [{
        period: y,
        eps: 0.0
      }, ...acc]

    }, [{ period: year - 1, eps: lastInput.diluted_eps }])
      .sort((a, b) => a.period - b.period)

  }

  private calculate_rolling_period(inputs: BenjaminGrahamModelInput[]) {
    const data = inputs.filter(i => i.period < Number.MAX_SAFE_INTEGER)
    const length = data.length

    return Array.from({ length }, (_, i) => i + 1)
      .map((p: number) => {
        const rolling: number[] = Array.from({ length: length - p }, (_, i) => {
          const current = data[p]
          const divisor = data[i]
          if (!current || !divisor) return 0.0

          const power = 1 / p

          if (divisor.diluted_eps > 0) {
            const temp = Math.pow(current.diluted_eps / divisor.diluted_eps, power)
            return temp - 1
          } else {
            return 0.0
          }

        })

        const getMean = mean(rolling)
        const getMedian = median(rolling)

        return {
          data: rolling,
          name: `${p}Y Rolling`,
          mean: getMean,
          median: getMedian,
        }
      }).slice(0, -1)

  }

  private prepare_raw_data(): BenjaminGrahamModelData[] {
    return this.fundamentals.map(f => {
      return {
        period: this.parsePeriod(f.period),
        net_income: f.income_statement.net_income,
        outstanding_shares: f.balance_sheet.outstanding_shares,
        market_capital: f.balance_sheet.market_capital,
        current_share_price: 1,
        diluted_shares: f.balance_sheet.outstanding_shares
      } as BenjaminGrahamModelData
    })
  }
}
