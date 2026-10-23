import CalculatedItemClass from "./calculated_items";

export interface BalanceSheetData {
  name: string;
  cash_equivalent: number;
  short_term_investment: number;
  account_receivable: number;
  inventories: number;
  other_current_assets: number;
  total_current_assets: number;
  depreciation_and_amortization: number;
  property_plant_equipment: number;
  intangible_assets: number;
  deferred_tax_assets: number;
  long_term_investment: number;
  long_term_receivables: number;
  other_non_current_assets: number;
  total_assets: number;
  account_payable: number;
  short_term_debt: number;
  taxes_payable: number;
  other_current_liabilities: number;
  total_current_liabilities: number;
  provisions: number;
  long_term_debt: number;
  deferred_tax_liabilities: number;
  other_long_term_debt: number;
  total_liabilities: number;
  shareholders_equity_in_company: number;
  non_controlling_interest: number;
  total_equity: number;
  total_liabilities_and_equity: number;
  outstanding_shares: number;
  market_capital: number;
}

export default class BalanceSheet extends CalculatedItemClass {
  readonly name: string;
  readonly cash_equivalent: number;
  readonly short_term_investment: number;
  readonly account_receivable: number;
  readonly inventories: number;
  readonly other_current_assets: number;
  readonly total_current_assets: number;
  readonly depreciation_and_amortization: number;
  readonly property_plant_equipment: number;
  readonly intangible_assets: number;
  readonly deferred_tax_assets: number;
  readonly long_term_investment: number;
  readonly long_term_receivables: number;
  readonly other_non_current_assets: number;
  readonly total_assets: number;
  readonly account_payable: number;
  readonly short_term_debt: number;
  readonly taxes_payable: number;
  readonly other_current_liabilities: number;
  readonly total_current_liabilities: number;
  readonly provisions: number;
  readonly long_term_debt: number;
  readonly deferred_tax_liabilities: number;
  readonly other_long_term_debt: number;
  readonly total_liabilities: number;
  readonly shareholders_equity_in_company: number;
  readonly non_controlling_interest: number;
  readonly total_equity: number;
  readonly total_liabilities_and_equity: number;
  readonly outstanding_shares: number;
  readonly market_capital: number;

  constructor(data: BalanceSheetData) {
    super()

    this.name = data.name
    this.cash_equivalent = data.cash_equivalent
    this.short_term_investment = data.short_term_investment
    this.account_receivable = data.account_receivable
    this.inventories = data.inventories
    this.other_current_assets = data.other_current_assets
    this.total_current_assets = data.total_current_assets
    this.depreciation_and_amortization = data.depreciation_and_amortization
    this.property_plant_equipment = data.property_plant_equipment
    this.intangible_assets = data.intangible_assets
    this.deferred_tax_assets = data.deferred_tax_assets
    this.long_term_investment = data.long_term_investment
    this.long_term_receivables = data.long_term_receivables
    this.other_non_current_assets = data.other_non_current_assets
    this.total_assets = data.total_assets
    this.account_payable = data.account_payable
    this.short_term_debt = data.short_term_debt
    this.taxes_payable = data.taxes_payable
    this.other_current_liabilities = data.other_current_liabilities
    this.total_current_liabilities = data.total_current_liabilities
    this.provisions = data.provisions
    this.long_term_debt = data.long_term_debt
    this.deferred_tax_liabilities = data.deferred_tax_liabilities
    this.other_long_term_debt = data.other_long_term_debt
    this.total_liabilities = data.total_liabilities
    this.shareholders_equity_in_company = data.shareholders_equity_in_company
    this.non_controlling_interest = data.non_controlling_interest
    this.total_equity = data.total_equity
    this.total_liabilities_and_equity = data.total_liabilities_and_equity
    this.outstanding_shares = data.outstanding_shares
    this.market_capital = data.market_capital
  }

  public enterprise_value(): number {
    return (this.debt() + this.market_capital + this.non_controlling_interest) -
      this.cash_sti()
  }

  public debt(): number {
    return this.short_term_debt + this.long_term_debt
  }

  public cash_sti(): number {
    return this.short_term_investment + this.cash_equivalent
  }

  public total_receivable(): number {
    return this.account_receivable + this.long_term_receivables
  }

  public current_asset(): number {
    return this.total_current_assets
  }

  public non_current_asset(): number {
    return this.other_non_current_assets
  }

  public current_liabilities(): number {
    return this.total_current_liabilities
  }

  public non_current_liabilities(): number {
    return this.long_term_debt + this.other_long_term_debt + this.taxes_payable
  }

  public invested_capital(): number {
    return this.debt() + this.shareholders_equity_in_company
  }

  public working_capital(): number {
    return (this.current_asset() - this.cash_sti()) - (this.current_liabilities() - this.short_term_debt)
  }

  public net_debt(): number {
    return this.debt() - this.cash_sti()
  }

  public current_ratio(): number {
    if (this.current_liabilities() > 0) return this.current_asset() / this.current_liabilities()

    return 0.0
  }

  public quick_ratio(): number {
    if (this.current_liabilities() > 0) return (this.cash_sti() + this.short_term_investment) / this.current_liabilities()
    return 0.0
  }
}
