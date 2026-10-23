export type CashflowType = "operating_cashflow" | "free_cashflow" | "cashflow_to_firm"

export interface CashflowData {
  name: string;
  net_income: number;
  stock_based_expense: number;
  operating_expense: number;
  depreciation_and_amortization: number;
  net_cash_operating: number;
  investing_purchases: number;
  business_acquisition: number;
  fixed_assets: number;
  capex: number;
  other_investing_activities: number;
  net_cash_investing: number;
  issuance_stocks: number;
  dividends_paid: number;
  repurchase_stocks: number;
  other_financing_activities: number;
  net_cash_financing: number;
  exchange_rate: number;
  change_in_cash: number;
  cash_in_beginning_period: number;
  cash_in_end_period: number;
}

export default class Cashflow {
  readonly name: string;
  readonly net_income: number;
  readonly stock_based_expense: number;
  readonly operating_expense: number;
  readonly depreciation_and_amortization: number;
  readonly net_cash_operating: number;
  readonly investing_purchases: number;
  readonly business_acquisition: number;
  readonly fixed_assets: number;
  readonly capex: number;
  readonly other_investing_activities: number;
  readonly net_cash_investing: number;
  readonly issuance_stocks: number;
  readonly dividends_paid: number;
  readonly repurchase_stocks: number;
  readonly other_financing_activities: number;
  readonly net_cash_financing: number;
  readonly exchange_rate: number;
  readonly change_in_cash: number;
  readonly cash_in_beginning_period: number;
  readonly cash_in_end_period: number;

  constructor(data: CashflowData) {
    this.name = data.name
    this.net_income = data.net_income
    this.stock_based_expense = data.stock_based_expense
    this.operating_expense = data.operating_expense
    this.depreciation_and_amortization = data.depreciation_and_amortization
    this.net_cash_operating = data.net_cash_operating
    this.investing_purchases = data.investing_purchases
    this.business_acquisition = data.business_acquisition
    this.fixed_assets = data.fixed_assets
    this.capex = data.capex
    this.other_investing_activities = data.other_investing_activities
    this.net_cash_investing = data.net_cash_investing
    this.issuance_stocks = data.issuance_stocks
    this.dividends_paid = data.dividends_paid
    this.repurchase_stocks = data.repurchase_stocks
    this.other_financing_activities = data.other_financing_activities
    this.net_cash_financing = data.net_cash_financing
    this.exchange_rate = data.exchange_rate
    this.change_in_cash = data.change_in_cash
    this.cash_in_beginning_period = data.cash_in_beginning_period
    this.cash_in_end_period = data.cash_in_end_period
  }

  public free_cashflow(): number {
    return this.net_cash_operating + this.capex
  }

  public cashflow_to_firm(ebit: number): number {
    return ebit + this.depreciation_and_amortization + this.change_in_cash - this.capex
  }

  public dividend_per_share(shares: number) {
    if (shares === 0) return 0.0

    return this.dividends_paid / shares
  }
}
