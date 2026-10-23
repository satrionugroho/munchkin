import { CalculationResult, DividendDiscountedModelConfig, DividendDiscountedModelData, DividendDiscountedModelInput, RollingPeriodData } from "../interface";
import { FundamentalData } from "../models";
import Calculator from "./calculator";
import { mean, median, net_present_value } from "./utils";

interface ProjectedCashflowData {
  period: number;
  cashflow: number;
  growth: number;
}

export default class DividendDiscountedModel extends Calculator {
  period: number | undefined;
  growth_rate: number | undefined;
  decay_rate: number | undefined;
  cost_of_equity: number | undefined;
  sustainable_growth_rate: number | undefined;

  readonly default_cost_of_equity: number = 0.06
  readonly default_growth_rate: number = 0.05
  readonly default_decay_rate: number = 0.2
  readonly default_sustainable_growth_rate: number = 0.0
  readonly default_period: number = 10

  static name: string = 'Dividend Discounted Model'
  static key: string = 'ddm'
  static type: string = 'valuation'
  static order: number = 2

  private raw_data: DividendDiscountedModelData[];

  constructor(data: FundamentalData[], config: DividendDiscountedModelConfig) {
    super(data, { name: 'Dividend Discounted Model', key: 'ddm', type: 'valuation' })
    this.raw_data = this.prepare_raw_data()
    this.set_default(config)
  }

  override calculate(): CalculationResult {
    const input = this.calculate_input()
    const rollingData: RollingPeriodData[] = this.calculate_rolling_period(input)
    const modelScore = this.calculate_model_score(input)
    const evaluation = this.calculate_evaluation(modelScore)

    return {
      input,
      raw: this.raw_data,
      rolling: rollingData,
      score: modelScore,
      period: this.period,
      types: {
        fair_value: 'currency',
        sum_pv: 'currency',
        terminal_value: 'currency',
        dps: 'currency',
        period: 'whole',
        growth: 'percentage',
        cashflow: 'currency'
      },
      evaluation
    }
  }

  override set_default(config: DividendDiscountedModelConfig) {
    this.growth_rate = config.growth_rate || this.default_growth_rate
    this.decay_rate = config.decay_rate || this.default_decay_rate
    this.cost_of_equity = config.cost_of_equity || this.default_cost_of_equity
    this.sustainable_growth_rate = config.sustainable_growth_rate || this.default_sustainable_growth_rate

    if (this.raw_data.length > this.default_period && config.period > this.default_period) {
      this.period = this.default_period
    } else if (this.raw_data.length < config.period && config.period) {
      this.period = this.raw_data.length
    } else if (this.raw_data.length > this.default_period) {
      this.period = this.default_period
    } else {
      this.period = config.period
    }
  }

  private calculate_evaluation(scores: ProjectedCashflowData[]) {
    const cost_of_equity = this?.cost_of_equity || this.default_cost_of_equity
    const sustainable_growth_rate = this?.sustainable_growth_rate || this.default_sustainable_growth_rate
    const period = this?.period || this.default_period

    const currentYear: number = (new Date).getFullYear()
    const selectedData = scores.filter((d) => d.period >= currentYear)
    const lastData = selectedData.slice(-1)[0]

    const sum_pv = net_present_value(selectedData.map(s => s.cashflow), cost_of_equity)
    const terminal_value = lastData.cashflow * (1 + sustainable_growth_rate) / (cost_of_equity - sustainable_growth_rate) / Math.pow(1 + cost_of_equity, period)
    const fair_value = sum_pv + terminal_value

    return {
      fair_value,
      sum_pv,
      terminal_value
    }
  }

  private calculate_input(): DividendDiscountedModelInput[] {
    return this.raw_data.filter(d => d.period !== Number.MAX_SAFE_INTEGER).map((d: DividendDiscountedModelData) => {
      return {
        dps: d.dps,
        period: d.period,
      }
    })
  }

  private calculate_model_score(inputs: DividendDiscountedModelInput[]) {
    const period = this?.period || this.default_period
    const half = Math.floor(period / 2)
    const currentYear: number = (new Date).getFullYear()
    const prevData: ProjectedCashflowData[] = inputs.map((d: DividendDiscountedModelInput, index: number) => {
      return {
        period: d.period,
        cashflow: d.dps,
        growth: this.calculate_growth(d, index, inputs)
      }
    })

    return Array.from({ length: period }, (_, i) => i).reduce((acc: ProjectedCashflowData[], curr: number) => {
      const lastCf = acc[0].cashflow
      const growthMultiplier = this.projected_growth_rate(curr, half)
      return [{
        period: currentYear + curr,
        growth: growthMultiplier,
        cashflow: lastCf * growthMultiplier
      }, ...acc]
    }, prevData.slice(-1))
      .concat(prevData)
      .sort((a, b) => a.period - b.period)
  }

  private projected_growth_rate(index: number, half: number) {
    const decay_rate = this?.decay_rate || this.default_decay_rate
    const growth_rate = this?.growth_rate || this.default_growth_rate

    if (half >= index) {
      return Math.pow(1 - decay_rate, index + 1 - half) * growth_rate
    }

    return growth_rate
  }

  private calculate_rolling_period(inputs: DividendDiscountedModelInput[]): RollingPeriodData[] {
    const period = this?.period || this.default_period
    const data = inputs.map((d) => d.dps)

    return Array.from({ length: period }, (_, i) => i + 1)
      .map((p: number) => {
        const roll: number[] = Array.from({ length: period - p }, (_, i) => {
          const current = data[p]
          const divisor = data[i]
          const power = 1 / p

          if (divisor > 0) {
            const temp = Math.pow(current / divisor, power)
            return temp - 1
          } else {
            return 0.0
          }
        })
        const getMean = mean(roll)
        const getMedian = median(roll)

        return {
          data: roll,
          name: `${p}Y Rolling`,
          mean: getMean,
          median: getMedian,
        }
      })
  }

  private calculate_growth(data: DividendDiscountedModelInput, index: number, raw: DividendDiscountedModelInput[]) {
    if (index === 0) return 0.0

    const prev = raw[index - 1]
    const currData = data.dps
    const prevData = prev.dps

    return (prevData !== 0.0) ? (currData / prevData) : 0.0
  }

  private prepare_raw_data(): DividendDiscountedModelData[] {
    return this.fundamentals.map((d: FundamentalData) => {
      const dps = d.cashflow.dividend_per_share(d.balance_sheet.outstanding_shares)
      return {
        dps,
        period: this.parsePeriod(d.period),
        outstanding_shares: d.balance_sheet.outstanding_shares,
        market_capital: d.balance_sheet.market_capital,
        retention_rate: d.income_statement.retention_rate(dps)
      }
    })
  }
}
