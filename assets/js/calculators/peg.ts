import { CalculationResult, PriceEarningGrowthConfig, PriceEarningGrowthData, PriceEarningGrowthInput, RollingData } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { mean, median } from "./utils";

export default class PriceEarningGrowthModel extends Calculator {
  private raw_data: PriceEarningGrowthData[];

  outstanding_shares: number | undefined;
  historical_growth: number | undefined;

  readonly default_outstanding_shares: number = 1;
  readonly defeault_historical_growth: number = 1

  static name: string = 'Price Earning Growth'
  static key: string = 'peg'
  static type: string = 'valuation'
  static order: number = 5

  constructor(data: FundamentalData[], config: PriceEarningGrowthConfig) {
    super(data, { name: 'Price Earning Growth', key: 'peg', type: 'valuation' })

    this.raw_data = this.prepare_raw_data()
    this.set_default(config)
  }

  override set_default(config: PriceEarningGrowthConfig) {
    this.outstanding_shares = config.outstanding_shares
    this.historical_growth = config.historical_growth || this.default_outstanding_shares
  }

  override calculate(): CalculationResult {
    const input: PriceEarningGrowthInput[] = this.prepare_model_input()
    const rolling = this.calculate_rolling_data(input)
    const score = this.calculate_model_score(input, rolling)
    const pegMean = mean(score.map(s => s.peg_value))
    const pegMedian = median(score.map(s => s.peg_value))

    return {
      raw: this.raw_data,
      input,
      rolling,
      score,
      types: {
        pe_value: 'multiplier',
        peg_value: 'multiplier',
        median: 'multiplier',
        mean: 'multiplier',
        period: 'whole',
        net_income: 'currency',
        market_capital: 'currency',
        rolling_value: 'percentage'
      },
      evaluation: {
        median: pegMedian,
        mean: pegMean,
      }
    }
  }

  private calculate_rolling_data(inputs: PriceEarningGrowthInput[]): RollingData[] {
    const data = inputs.filter(i => i.period < Number.MAX_SAFE_INTEGER)
    const length = data.length

    return Array.from({ length }, (_, i) => i + 1)
      .map((p: number) => {
        const rolling: number[] = Array.from({ length: length - p }, (_, i) => {
          const current = data[p]
          const divisor = data[i]
          if (!current || !divisor) return 0.0

          const power = 1 / p

          if (divisor.net_income > 0) {
            const temp = Math.pow(current.net_income / divisor.net_income, power)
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

  private calculate_model_score(inputs: PriceEarningGrowthInput[], rolling: RollingData[]) {
    const historical_growth = this?.historical_growth || this.defeault_historical_growth
    const pe = inputs.map((i: PriceEarningGrowthInput) => this.safeDiv(i.market_capital, i.net_income))
    const divisors = rolling[historical_growth - 1].data
    const div = Array.from({ length: pe.length }, (_, i) => divisors.at(i) || 0)
    const peg = pe.map((num: number, index: number) => {
      const d = div[index] * 100
      return d > 0 ? this.safeDiv(num, d) : 0.0
    })

    return inputs.map((i, index) => {
      return {
        period: i.period,
        pe_value: pe[index],
        peg_value: peg[index]
      }
    })
  }

  private prepare_model_input(): PriceEarningGrowthInput[] {
    return this.raw_data.map((r: PriceEarningGrowthData) => {
      return {
        period: r.period,
        net_income: r.net_income,
        market_capital: r.market_capital,
      } as PriceEarningGrowthInput
    })
  }

  private prepare_raw_data(): PriceEarningGrowthData[] {
    return this.fundamentals.map(f => {
      return {
        period: this.parsePeriod(f.period),
        market_capital: f.balance_sheet.market_capital,
        net_income: f.income_statement.net_income,
        outstanding_shares: f.balance_sheet.outstanding_shares
      } as PriceEarningGrowthData
    })
  }
}
