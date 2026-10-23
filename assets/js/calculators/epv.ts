import { FundamentalData } from "../models";
import { CalculationResult, EarningPowerModelInput, EarningPowerValueConfig, EarningPowerValueData } from "../interface";

import Calculator from "./calculator";
import { mean } from "./utils";

export default class EarningPowerValueModel extends Calculator {
  private raw_data: EarningPowerValueData[];
  outstanding_shares: number | undefined;
  capex_maintenance: number | undefined;
  cost_of_equity: number | undefined;
  cash_of_operation: number | undefined;
  average_depreciation_and_amortization: number | undefined;
  average_general_administration: number | undefined;
  average_research_and_development: number | undefined;
  goodwill_reproduction_value: number | undefined;
  research_development_value: number | undefined;
  non_interest_value: number | undefined;

  private default_outstanding_shares: number = 1;
  private default_capex_maintenance: number = 0.25;
  private default_cost_of_equity: number = 0.02;
  private default_cash_of_operation: number = 0.06;
  private default_average_depreciation_and_amortization: number = 0.25;
  private default_average_general_administration: number = 0.25;
  private default_average_research_and_development: number = 0.25;
  private default_goodwill_reproduction_value: number = 0.0;
  private default_research_development_value: number = 0.0;
  private default_non_interest_value: number = 1.0;

  static name: string = 'Earning Power Value'
  static key: string = 'epv'
  static type: string = 'valuation'
  static order: number = 4

  constructor(data: FundamentalData[], config: EarningPowerValueConfig) {
    super(data, { name: 'Earning Power Value', key: 'epv', type: 'valuation' })

    this.raw_data = this.prepare_raw_data()
    this.set_default(config)
  }

  override calculate(): CalculationResult {
    const outstanding_shares = this?.outstanding_shares || this.default_outstanding_shares
    const input: EarningPowerModelInput[] = this.prepare_model_input()
    const score = this.calculate_model_score(input)
    const last = score.slice(-1)[0]

    return {
      raw: this.raw_data,
      input,
      score,
      types: {
        asset: 'currency',
        income: 'currency',
        period: 'whole',
        normalized_income: 'currency',
        adjusted_epv: 'currency',
        unadjusted_epv: 'currency',
        reproduction_value: 'currency',
        difference: 'normal',
        epv: 'currency',
        moat: 'boolean',
      },
      evaluation: {
        asset: last.reproduction_value / outstanding_shares,
        income: last.epv / outstanding_shares
      }
    }
  }

  override set_default(config: EarningPowerValueConfig) {
    this.outstanding_shares = config.outstanding_shares || this.default_outstanding_shares
    this.capex_maintenance = config.capex_maintenance || this.default_capex_maintenance
    this.cash_of_operation = config.cash_of_operation || this.default_cash_of_operation
    this.cost_of_equity = config.cost_of_equity || this.default_cost_of_equity
    this.average_depreciation_and_amortization = config.average_depreciation_and_amortization || this.default_average_depreciation_and_amortization
    this.average_general_administration = config.average_general_administration || this.default_average_general_administration
    this.average_research_and_development = config.average_research_and_development || this.default_average_research_and_development
    this.goodwill_reproduction_value = config.goodwill_reproduction_value || this.default_goodwill_reproduction_value
    this.research_development_value = config.research_development_value || this.default_research_development_value
    this.non_interest_value = config.non_interest_value || this.default_non_interest_value
  }

  private prepare_model_input(): EarningPowerModelInput[] {
    const capex_maintenance = this?.capex_maintenance || this.default_capex_maintenance
    const cost_of_equity = this?.cost_of_equity || this.default_cost_of_equity
    const cash_of_operation = this?.cash_of_operation || this.default_cash_of_operation
    const goodwill_reproduction_value = this?.goodwill_reproduction_value || this.default_goodwill_reproduction_value

    return this.raw_data.map((r: EarningPowerValueData, index: number) => {
      if (index >= 2) {
        const normalized_income = this.calculate_normalized_income(r)
        const capex_adjusted = capex_maintenance * r.capex
        const unadjusted_epv = (capex_adjusted + normalized_income.total) / cost_of_equity
        const cash_in_excess = (r.cash + r.sti - r.total_sales) * cash_of_operation
        const adjusted_epv = [unadjusted_epv, cash_in_excess, r.interest_liabilities].reduce((acc, curr) => acc + curr, 0)
        const reproduction_value = this.calculate_reproduction_value([r, this.raw_data[index - 1], this.raw_data[index - 2]])

        return {
          period: r.period,
          normalized_income,
          unadjusted_epv: { value: unadjusted_epv, capex_maintenance: capex_maintenance },
          adjusted_epv: { cash_in_excess, interest_bearing: r.interest_liabilities, value: adjusted_epv },
          reproduction_value,
        }
      } else {
        return {
          period: r.period,
          unadjusted_epv: { value: 0, capex_maintenance: 0 },
          adjusted_epv: { value: 0, cash_in_excess: 0, interest_bearing: 0 },
          normalized_income: {},
          reproduction_value: {
            total_assets: r.total_assets,
            goodwill: r.goodwill * goodwill_reproduction_value * -1,
            marketing_expenses: 0.0,
            rnd: 0.0,
            non_interest_liabilities: 0.0,
            cash_in_excess: 0.0,
            total: 0.0
          },
        }
      }
    })
  }

  private calculate_normalized_income(data: EarningPowerValueData) {
    const average_general_administration = this?.average_general_administration || this.default_average_general_administration
    const average_research_and_development = this?.average_research_and_development || this.default_average_research_and_development
    const average_depreciation_and_amortization = this?.average_depreciation_and_amortization || this.default_average_depreciation_and_amortization

    const tax_rate = data.tax_rate ? -data.tax_rate : 0
    const temp = {
      tax_rate,
      ebit: data.ebit,
      off_charges: data.off_charges,
      sga: data.sga * average_general_administration,
      rnd: data.rnd * average_research_and_development,
      depreciation_and_amortization: data.depreciation_and_amortization * average_depreciation_and_amortization,
    }

    const total = Object.values(temp).reduce((acc, current) => acc + current, 0)

    return {
      ...temp,
      total
    }
  }

  private calculate_reproduction_value(data: EarningPowerValueData[]) {
    const non_interest_value = this?.non_interest_value || this.default_non_interest_value
    const research_development_value = this?.research_development_value || this.default_research_development_value
    const cash_of_operation = this?.cash_of_operation || this.default_cash_of_operation
    const goodwill_reproduction_value = this?.goodwill_reproduction_value || this.default_goodwill_reproduction_value

    const current = data[0]
    const average_sales = mean(data.map(d => d.marketing_expenses_of_sales))
    const rnd_data = data.reduce((acc: number, curr: EarningPowerValueData) => acc + curr.rnd, 0) * research_development_value
    const non_interest_liabilities = current.non_interest_liabilities * non_interest_value
    const cash_in_excess = current.cash + current.sti - (cash_of_operation * current.total_sales)

    const temp = {
      total_assets: current.total_assets,
      goodwill: current.goodwill * goodwill_reproduction_value * -1,
      marketing_expenses: current.total_sales * average_sales,
      rnd: rnd_data,
      non_interest_liabilities,
      cash_in_excess,
    }

    const total = Object.values(temp).reduce((acc, curr) => acc + curr, 0)

    return {
      ...temp,
      total
    }
  }

  private calculate_model_score(input: EarningPowerModelInput[]) {
    return input.map((i: EarningPowerModelInput) => {
      const epv = i.adjusted_epv.value
      const reproduction_value = i.reproduction_value?.total
      const difference = epv - reproduction_value

      return {
        period: i.period,
        epv,
        reproduction_value,
        difference: Math.abs(epv - reproduction_value),
        moat: difference > 0,
      }
    })
  }

  private prepare_raw_data(): EarningPowerValueData[] {
    return this.fundamentals.map((f: FundamentalData) => {
      const ebit = f.income_statement.ebit()
      const marketing_expenses_of_sales = f.income_statement.income_tax_expense / f.income_statement.revenue

      return {
        ebit,
        marketing_expenses: f.income_statement.income_tax_expense,
        marketing_expenses_of_sales,
        off_charges: 0,
        sga: f.income_statement.general_administrative,
        rnd: f.income_statement.research_development,
        depreciation_and_amortization: f.income_statement.depreciation_and_amortization,
        capex: f.cashflow.capex,
        cash: f.balance_sheet.cash_equivalent,
        sti: f.balance_sheet.short_term_investment,
        total_assets: f.balance_sheet.total_assets,
        goodwill: f.balance_sheet.intangible_assets,
        tax_rate: f.balance_sheet.deferred_tax_assets,
        total_sales: f.income_statement.revenue,
        interest_liabilities: 0,
        non_interest_liabilities: 0,
        outstanding_shares: f.balance_sheet.outstanding_shares,
        market_capital: f.balance_sheet.market_capital,
        period: this.parsePeriod(f.period)
      }
    })
  }
}
