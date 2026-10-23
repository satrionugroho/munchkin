import { CashflowType } from "../models/cashflow";
import { CalculationResult, DiscountedCashflowConfig, DiscountedCashflowData, DiscountedCashflowModelInput, DiscountedCashflowModelScore, RollingPeriodData } from "../interface";
import { mean, median, net_present_value } from "./utils";
import { FundamentalData } from "../models";
import Calculator from "./calculator";

export default class DiscountedCashflowModel extends Calculator {
  cashflow_type: CashflowType | undefined;
  growth_rate: number | undefined;
  decay_rate: number | undefined;
  sustainable_growth_rate: number | undefined;
  cost_of_equity: number | undefined;

  static name: string = 'Discounted Cashflow'
  static key: string = 'dcf'
  static type: string = 'valuation'
  static order: number = 1

  private raw_data: DiscountedCashflowData[];
  private period: number | undefined;

  constructor(data: FundamentalData[], config: DiscountedCashflowConfig) {
    super(data, { name: 'Discounted Cashflow', key: 'dcf', type: 'valuation' })

    this.raw_data = this.prepare_raw_data()
    this.set_default(config)

    this.validate()
  }

  override calculate(): CalculationResult {
    const input: DiscountedCashflowModelInput[] = this.calculate_model_input()
    const rollingData: RollingPeriodData[] = this.calculate_rolling_period(input)
    const modelScore: DiscountedCashflowModelScore[] = this.calculate_model_score(input)
    const evaluation = this.calculate_evaluation(modelScore)

    return {
      input,
      raw: this.raw_data,
      rolling: rollingData,
      score: modelScore,
      period: this.period,
      types: {
        period: 'whole',
        growth: 'percentage',
        cashflow: 'currency',
        fair_value: 'currency',
        sum_pv: 'currency',
        terminal_value: 'currency',
        enterprise_value: 'currency',
        debt: 'currency',
        cash_sti: 'currency',
        equity_value: 'currency',
        minority_interest: 'currency',
        outstanding_shares: 'whole',
      },
      evaluation,
    }
  }

  override set_default(config: DiscountedCashflowConfig) {
    this.growth_rate = config.growth_rate || 0.05
    this.decay_rate = config.decay_rate || 0.2
    this.sustainable_growth_rate = config.sustainable_growth_rate || 0.0
    this.cashflow_type = config.cashflow_type as CashflowType || "free_cashflow"
    this.cost_of_equity = config.cost_of_equity || 0.06

    if (this.raw_data.length > 10) {
      this.period = 10
    } else {
      this.period = this.raw_data.length
    }
  }

  private calculate_model_input(): DiscountedCashflowModelInput[] {
    return this.raw_data.filter(d => d.period.toUpperCase() !== 'LTM').map((d: DiscountedCashflowData) => {
      const type = this.cashflow_type as CashflowType

      return {
        period: this.parsePeriod(d.period),
        cashflow: d[type as keyof typeof d]
      } as DiscountedCashflowModelInput
    })
  }

  private prepare_raw_data(): DiscountedCashflowData[] {
    return this.fundamentals.map((d: FundamentalData) => {
      const ebit = d.income_statement.ebit()

      return {
        ebit,
        period: d.period,
        cash_taxes_paid: d.balance_sheet.deferred_tax_liabilities,
        depreciation_and_amortization: d.balance_sheet.depreciation_and_amortization,
        change_in_working_capital: d.cashflow.change_in_cash,
        capex: d.cashflow.capex,
        market_capital: d.balance_sheet.market_capital,
        enterprise_value: d.balance_sheet.enterprise_value(),
        debt: d.balance_sheet.debt(),
        cash_sti: d.balance_sheet.cash_sti(),
        non_controlling_interest: d.balance_sheet.non_controlling_interest,
        outstanding_shares: d.balance_sheet.outstanding_shares || 1,
        tax_rate: 0.0,
        operating_cashflow: d.cashflow.net_cash_operating,
        free_cashflow: d.cashflow.free_cashflow(),
        cashflow_to_firm: d.cashflow.cashflow_to_firm(ebit)
      }
    })
  }


  private calculate_rolling_period(inputs: DiscountedCashflowModelInput[]): RollingPeriodData[] {
    const data = inputs.map(d => d.cashflow)

    const period = this?.period || 10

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

  private calculate_model_score(inputs: DiscountedCashflowModelInput[]): DiscountedCashflowModelScore[] {
    const period = this?.period || 10
    const half: number = Math.floor(period / 2)
    const currentYear: number = (new Date).getFullYear()
    const prevCashflows: DiscountedCashflowModelScore[] = inputs.map((d: DiscountedCashflowModelInput, index: number) => {
      return {
        period: d.period,
        cashflow: d.cashflow,
        growth: this.calculate_growth_score(d, index, inputs)
      }
    })

    return Array.from({ length: period }, (_, i) => i).reduce((acc: DiscountedCashflowModelScore[], curr: number) => {
      const lastCf = acc[0].cashflow
      const growthMultiplier = this.projected_growth_rate(curr, half)
      return [{
        period: currentYear + curr,
        growth: growthMultiplier,
        cashflow: lastCf * growthMultiplier
      }, ...acc]
    }, prevCashflows.slice(-1))
      .concat(prevCashflows)
      .sort((a, b) => a.period - b.period)


  }

  private calculate_growth_score(data: DiscountedCashflowModelInput, index: number, allData: DiscountedCashflowModelInput[]): number {
    if (index === 0) return 0.0

    const prev = allData[index - 1]

    const currData = data.cashflow
    const prevData = prev.cashflow

    return (prevData !== 0.0) ? (currData / prevData) : 0.0
  }

  private projected_growth_rate(index: number, half: number) {
    const decay_rate = this?.decay_rate || 0.2
    const growth_rate = this?.growth_rate || 0.05

    if (half >= index) {
      return Math.pow(1 - decay_rate, index + 1 - half) * growth_rate
    }

    return growth_rate
  }

  private calculate_evaluation(scores: DiscountedCashflowModelScore[]) {
    const cost_of_equity = this?.cost_of_equity || 0.06
    const sustainable_growth_rate = this?.sustainable_growth_rate || 0.0
    const period = this?.period || 10

    const ltm: FundamentalData = this.fundamentals.filter((d) => d.period.toLowerCase() === 'ltm')[0]
    const outstanding_shares = ltm.balance_sheet.outstanding_shares || 1
    const last_cf: DiscountedCashflowModelScore = scores.slice(-1)[0]
    const currentYear: number = (new Date).getFullYear()
    const projected = scores.filter((s) => s.period >= currentYear)
    const sum_pv: number = net_present_value(projected.map(s => s.cashflow), cost_of_equity)
    const terminal_value: number = last_cf.cashflow * (1 + sustainable_growth_rate) / (cost_of_equity - sustainable_growth_rate) / Math.pow(1 + cost_of_equity, period)

    const enterprise_value = sum_pv + terminal_value
    const debt = ltm.balance_sheet.debt()
    const cash_sti = ltm.balance_sheet.cash_sti()
    const nci = ltm.balance_sheet.non_controlling_interest * -1
    const equity_value = [enterprise_value, debt, cash_sti, nci].reduce((acc, curr) => acc + curr, 0)
    const fair_value = equity_value / outstanding_shares

    return {
      fair_value,
      sum_pv,
      terminal_value,
      enterprise_value,
      debt,
      cash_sti,
      equity_value,
      minority_interest: nci,
      outstanding_shares,
    }
  }

  private validate(): void {
    if (this.sustainable_growth_rate && this.growth_rate && this.sustainable_growth_rate >= this.growth_rate && this.growth_rate > 0) {
      throw new Error(`Growth rate (${this.growth_rate}) must be greater than terminal growth rate (${this.sustainable_growth_rate})`)
    }

    if (this.sustainable_growth_rate && this.sustainable_growth_rate <= -1) {
      throw new Error("Discount rate must be greater than -100%")
    }
  }
}
