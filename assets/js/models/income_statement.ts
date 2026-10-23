export type EBITType = "normal" | "alternative" | "net_income"

export type EBITDAType = "normal" | "alternative" | "net_income" | "operating"

export interface IncomeStatementData {
  name: string;
  revenue: number;
  cogs: number;
  gross_profit: number;
  sales_marketing: number;
  research_development: number;
  general_administrative: number;
  depreciation_and_amortization: number;
  other_operating_income: number;
  other_operating_expense: number;
  operating_income: number;
  non_operating_income: number;
  non_operating_expense: number;
  income_before_tax: number;
  income_tax_expense: number;
  other_comprehensive_income: number;
  net_income: number;
  non_controlling_interest: number;
  net_income_to_shareholders: number;
  basic_eps: number;
  basic_discontinued_eps: number;
  diluted_eps: number;
  diluted_discontinued_eps: number;
}

export default class IncomeStatement {
  readonly name: string;
  readonly revenue: number;
  readonly cogs: number;
  readonly gross_profit: number;
  readonly sales_marketing: number;
  readonly research_development: number;
  readonly general_administrative: number;
  readonly depreciation_and_amortization: number;
  readonly other_operating_income: number;
  readonly other_operating_expense: number;
  readonly operating_income: number;
  readonly non_operating_income: number;
  readonly non_operating_expense: number;
  readonly income_before_tax: number;
  readonly income_tax_expense: number;
  readonly other_comprehensive_income: number;
  readonly net_income: number;
  readonly non_controlling_interest: number;
  readonly net_income_to_shareholders: number;
  readonly basic_eps: number;
  readonly basic_discontinued_eps: number;
  readonly diluted_eps: number;
  readonly diluted_discontinued_eps: number;

  constructor(data: IncomeStatementData) {
    this.name = data.name
    this.revenue = data.revenue
    this.cogs = data.cogs
    this.gross_profit = data.gross_profit
    this.sales_marketing = data.sales_marketing
    this.research_development = data.research_development
    this.general_administrative = data.general_administrative
    this.depreciation_and_amortization = data.depreciation_and_amortization
    this.other_operating_income = data.other_operating_income
    this.other_operating_expense = data.other_operating_expense
    this.operating_income = data.operating_income
    this.non_operating_income = data.non_operating_income
    this.non_operating_expense = data.non_operating_expense
    this.income_before_tax = data.income_before_tax
    this.income_tax_expense = data.income_tax_expense
    this.other_comprehensive_income = data.other_comprehensive_income
    this.net_income = data.net_income
    this.non_controlling_interest = data.non_controlling_interest
    this.net_income_to_shareholders = data.net_income_to_shareholders
    this.basic_eps = data.basic_eps
    this.basic_discontinued_eps = data.basic_discontinued_eps
    this.diluted_eps = data.diluted_eps
    this.diluted_discontinued_eps = data.diluted_discontinued_eps
  }

  public ebit(type: EBITType = 'normal'): number {
    if (type === "alternative") {
      return this.gross_profit - this.other_operating_expense - this.non_operating_expense
    } else if (type === "net_income") {
      return this.net_income + this.income_tax_expense
    } else {
      return this.revenue - this.cogs - this.other_operating_expense - this.non_operating_expense
    }
  }

  public ebitda(type: EBITDAType = 'normal'): number {
    if (type === 'operating') {
      return this.operating_income + this.depreciation_and_amortization
    } else {
      return this.ebit(type) + this.depreciation_and_amortization
    }
  }

  public dividend_payout_ratio(dps: number): number {
    const eps = this.earning_per_share()
    if (eps > 0) return dps / eps
    return 0.0
  }

  public earning_per_share(): number {
    if (this.basic_eps && this.basic_eps > 0) return this.basic_eps
    if (this.basic_discontinued_eps && this.basic_discontinued_eps > 0) return this.basic_discontinued_eps
    if (this.diluted_eps && this.diluted_eps > 0) return this.diluted_eps
    if (this.diluted_discontinued_eps && this.diluted_discontinued_eps > 0) return this.diluted_discontinued_eps
    return 0.0
  }

  public retention_rate(dps: number): number {
    const dpr = this.dividend_payout_ratio(dps)

    if (dpr > 0) return 1 - dpr
    return 0.0
  }

  public sustainable_growth_rate(dps: number): number {
    const dpr = this.dividend_payout_ratio(dps)

    if (dpr > 0) return 1 / dpr
    return 0.0
  }

  public return_of_asset(total_asset: number): number {
    if (total_asset > 0) return this.net_income_to_shareholders / total_asset

    return 0.0
  }

  public return_of_equity(equity_value: number): number {
    if (equity_value > 0) return this.net_income_to_shareholders / equity_value

    return 0.0
  }

  public tax_rate(): number {
    if (this.income_before_tax > 0) return this.income_tax_expense / this.income_before_tax
    return 0.0
  }

  public nopat(): number {
    const mul = 1 - this.tax_rate()
    return this.operating_income * mul
  }

  public return_of_invested_capital(capital: number): number {
    if (capital > 0) return this.nopat() / capital

    return 0.0
  }

  public gross_margin(): number {
    if (this.revenue > 0) return this.gross_profit / this.revenue

    return 0.0
  }

  public asset_turnover(asset: number): number {
    if (asset > 0) return this.revenue / asset

    return 0.0
  }
}
