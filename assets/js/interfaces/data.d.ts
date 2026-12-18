import { TickerSymbols } from "react-ts-tradingview-widgets";
import { Calculator, DiscountedCashflowModel } from "../calculators";
import { FundamentalData } from "../models";
import { KeyVal, NormalizedLabel } from "./general";
import { Channel, Socket } from "phoenix";

export interface TranslationDetailedData {
  id: string;
  label: string;
  description?: string;
  info?: string;
}

export interface FundamentalColumns {
  balance_sheet: Array<KeyVal>;
  income_statement: Array<KeyVal>;
  cashflow: Array<KeyVal>;
}

export interface AssetData {
  id: number;
  name: string;
  address: string;
  email: string;
  industry: string;
  subindustry?: string;
  sector: string;
  subsector?: string;
  website?: string;
  type_id?: KeyVal;
}

export interface AnalyzeTranslationData {
  general_data: Array<KeyVal>;
  main_tab: Array<NormalizedLabel>;
  statements: Array<NormalizedLabel>;
  valuation: Array<NormalizedLabel>;
  statement_items: KeyVal[];
  columns: FundamentalColumns;
}

export interface ValuationData {
  fundamental: Array<FundamentalData>;
  asset: AssetData | undefined;
  columns: FundamentalColumns | undefined;
  general_data: Array<KeyVal>;
  corporate_action: Array<CorporateActionData>
}

export interface CorporateActionData {
  action: null | string;
  become_quantity: string | number;
  id: number;
  date: string;
  quantity: string | number;
  ticker: string;
}

export interface DiscountedCashflowData {
  period: string;
  ebit: number;
  cash_taxes_paid: number;
  depreciation_and_amortization: number;
  change_in_working_capital: number;
  capex: number;
  market_capital: number;
  enterprise_value: number;
  debt: number;
  cash_sti: number;
  non_controlling_interest: number;
  tax_rate: number;
  outstanding_shares: number;
  operating_cashflow: number;
  free_cashflow: number;
  cashflow_to_firm: number;
}

export interface DiscountedCashflowModelInput {
  cashflow: number;
  period: number;
}

export interface DiscountedCashflowConfig {
  growth_rate?: number;
  decay_rate?: number;
  sustainable_growth_rate?: number;
  cashflow_type?: string;
  cost_of_equity?: number;
}

export interface DiscountedCashflowModelScore {
  cashflow: number;
  period: number;
  growth: number;
}

export interface CalculationResult {
  raw: any;
  rolling?: any;
  input?: any;
  score: any;
  period?: any;
  types: Record<string, string>;
  evaluation: any;
}

interface CalculationSchema<T> {
  raw: T;
  result: CalculationResult;
  params: any;
}

export interface CalculationData {
  dcf: CalculationSchema<DiscountedCashflowModel> | unknown;
  ddm: CalculationSchema<Calculator> | unknown;
  epv: CalculationSchema<Calculator> | unknown;
  peg: CalculationSchema<Calculator> | unknown;
  bgf: CalculationSchema<Calculator> | unknown;
  am: CalculationSchema<Calculator> | unknown;
  evebitda: CalculationSchema<Calculator> | unknown;
  nnwc: CalculationSchema<Calculator> | unknown;
  ncav: CalculationSchema<Calculator> | unknown;
  piotrosky: CalculationSchema<Calculator> | unknown;
  yield: CalculationSchema<Calculator> | unknown;
  beneish: CalculationSchema<Calculator> | unknown;
  altman: CalculationSchema<Calculator> | unknown;
  dupont: CalculationSchema<Calculator> | unknown;
  unholy: CalculationSchema<Calculator> | unknown;
  bs_accrual: CalculationSchema<Calculator> | unknown;
  cf_accrual: CalculationSchema<Calculator> | unknown;
  sloan: CalculationSchema<Calculator> | unknown;
  tlta: CalculationSchema<Calculator> | unknown;
  magic_formula: CalculationSchema<Calculator> | unknown;
}

type CalculatorConstructor = new (...args: any[]) => Calculator

export interface AvailableCalculation {
  key: string;
  module?: CalculatorConstructor;
  type: string;
}

export interface DividendDiscountedModelConfig {
  period: number;
  growth_rate: number;
  decay_rate: number;
  sustainable_growth_rate: number;
  cost_of_equity: number;
}

export interface DividendDiscountedModelInput {
  dps: number;
  period: number;
}

export interface DividendDiscountedModelData extends DividendDiscountedModelInput {
  retention_rate: number;
  market_capital: number;
  outstanding_shares: number;
}


export interface RollingPeriodData {
  data: number[];
  name: string;
  mean: number;
  median: number;
}

export interface EarningPowerValueConfig {
  period: number;
  price: number;
  outstanding_shares: number;
  capex_maintenance: number;
  cost_of_equity: number;
  cash_of_operation: number;
  average_depreciation_and_amortization: number;
  average_general_administration: number;
  average_research_and_development: number;
  goodwill_reproduction_value: number;
  research_development_value: number;
  non_interest_value: number;
}

export interface EarningPowerValueData {
  period: number;
  ebit: number;
  off_charges: number;
  sga: number;
  rnd: number;
  depreciation_and_amortization: number;
  capex: number;
  cash: number;
  sti: number;
  total_assets: number;
  goodwill: number;
  tax_rate: number;
  total_sales: number;
  marketing_expenses: number;
  marketing_expenses_of_sales: number;
  interest_liabilities: number;
  non_interest_liabilities: number;
  outstanding_shares: number;
  market_capital: number;
}

export interface EarningPowerModelInput {
  period: number;
  normalized_income: {
    tax_rate: number;
    ebit: number;
    off_charges: number;
    sga: number;
    rnd: number;
    depreciation_and_amortization: number;
    total: number;
  } | unknown,
  unadjusted_epv: {
    value: number;
    capex_maintenance: number;
  },
  adjusted_epv: {
    value: number;
    cash_in_excess: number;
    interest_bearing: number
  },
  reproduction_value: {
    total_assets: number;
    goodwill: number;
    marketing_expenses: number;
    rnd: number;
    non_interest_liabilities: number;
    cash_in_excess: number;
    total: number;
  }
}

export interface EarningPowerModelScore {
  reproduction_value: number;
  epv: number;
  moat: boolean;
  period: string;
}

export interface PriceModelSchema {
  price: number;
  last_year_high: number;
  last_year_low: number;
  average_three_month: number;
  outstanding_shares: number;
  market_capital: number;
  ticker: string;
}

export interface PriceEarningGrowthConfig {
  outstanding_shares: number;
  historical_growth: number;
}

export interface PriceEarningGrowthData {
  period: number;
  market_capital: number;
  net_income: number;
  outstanding_shares: number;
}

export interface PriceEarningGrowthInput {
  period: number;
  net_income: number;
  market_capital: number;
}

export interface RollingData {
  data: number[];
  name: string;
  mean: number;
  median: number;
}

export interface BenjaminGrahamModelConfig {
  growth_rate: number;
  stock_growth: number;
  growth_multiplier: number;
  minimum_rate_return: number;
  corporate_bond_rate: number;
  period: number;
}

export interface BenjaminGrahamModelInput {
  period: number;
  diluted_eps: number;
}

export interface BenjaminGrahamModelData {
  period: number;
  net_income: number;
  diluted_shares: number;
  outstanding_shares: number;
  market_capital: number;
  current_share_price: number;
}

export interface BenjaminGrahamModelScore {
  period: number;
  eps: number;
}

export interface TransactionData {
  id: string | number;
}

export interface DetailedTransactionData {
  executed: number;
  queue: number;
  ongoing: number;
  pending: number;
}

export interface TransactionStateData {
  pending: TransactionData[] | unknown;
  queue: TransactionData[] | unknown;
  executed: TransactionData[] | unknown;
  ongoing: TransactionData[] | unknown;
  detailed?: {
    total_detailed: DetailedTransactionData;
    total_transaction: number;
    paginated?: boolean
  };
  total_transaction: number;
}

export interface StateOption {
  readonly value: string;
  readonly label: string;
}

export interface ColourOptions extends StateOption {
  readonly color: string;
  readonly isFixed?: boolean;
  readonly isDisabled?: boolean;
}

export type SelectOptions = StateOption[] | ColourOptions[]

export interface PortfolioStatsModelSchema {
  realization: number;
  total_invested: number;
  unrealized_pnl: number;
}

export interface PortfolioItemModelSchema {
  id: number;
  asset_name: string;
  average_price: number;
  current_value: number;
  estimated_pnl: number;
  quantity: number;
  value: number;
}

export interface PortfolioModelSchema {
  stats: PortfolioStatsModelSchema | undefined;
  assets: PortfolioItemModelSchema[];
  symbols: TickerSymbols;
}

export interface LanguageTranslationSchema {
  general: KeyVal[];
  categorize: KeyVal[];
}

export interface AcquirerMultipleConfig {
  outstanding_shares: number;
}

export interface AcquirerMultipleModelScore {
  ev_ebit: number;
  period: number
}

export interface AcquirerMultipleModelData extends AcquirerMultipleModelScore {
  enterprise_value: number;
  debt: number;
  operating_income: number;
  cash_sti: number;
  preferred_stock: number;
  minority_interest: number;
  market_capital: number;
  diluted_shares: number;
}

export interface EVEBITDAModelConfig extends AcquirerMultipleConfig { }

export interface EVEBITDAModelScore {
  ev_ebitda: number;
  period: number;
}

export interface EVEBITDAModelInput extends EVEBITDAModelScore { }

export interface EVEBITDAModelData {
  period: number;
  enterprise_value: number;
  ebitda: number;
  debt: number;
  cash_sti: number;
  minority_interest: number;
  diluted_shares: number;
  market_capital: number;
}

export interface NNWCModelConfig extends AcquirerMultipleConfig {
  receivable_discount: number;
  inventory_discount: number;
}

export interface NNWCModelData {
  period: number;
  cash_sti: number;
  restricted_cash: number;
  total_receivables: number;
  inventory: number;
  total_liabilities: number;
  outstanding_shares: number;
}

export interface NNWCModelInput {
  cash_and_marketable: number;
  receivable: number;
  inventory: number;
  period: number;
  total_liabilities: number;
  outstanding_shares: number;
}

export interface NNWCModelScore {
  period: number;
  nnwc: number;
  fair_value: number;
}

export interface NCAVModelConfig extends AcquirerMultipleConfig { }

export interface NCAVModelData {
  period: number;
  current_asset: number;
  total_liabilities: number;
  outstanding_shares: number;
}

export interface NCAVModelScore {
  period: number;
  ncav: number;
  fair_value: number;
}

export interface PiotroskyModelData {
  roa: number;
  operating_cashflow: number;
  total_assets: number;
  accruals: number;
  long_term_debt: number;
  leverage: number;
  current_ratio: number;
  outstanding_shares: number;
  sales: number;
  cogs: number;
  gross_margin: number;
  asset_turnover: number;
  period: number;
}

export interface PiotroskyModelInput {
  period: number;
  profitability: {
    positive_roa: boolean;
    positive_ocf: boolean;
    positive_change_roa: boolean;
    accruals: boolean;
  },
  leverage_liquidity: {
    reduction: boolean;
    increase_current_ratio: boolean;
    new_shares: boolean;
  },
  operating_efficiency: {
    positive_gross_margin: boolean;
    positive_asset_change: boolean;
  }
}

export interface PiotroskyModelScore {
  period: number;
  score: number;
}

export interface ShareholderYieldModelData {
  dividend_yield: number;
  period: number;
  outstanding_shares: number;
}

export interface ShareholderYieldModelInput {
  dividend_yield: number;
  buyback_yield: number;
  period: number;
}

export interface ShareholderYieldModelScore {
  yield: number;
  period: number;
}

export interface BeneishModelConfig {
  receivable_index: number;
  gross_margin_index: number;
  asset_quality_index: number;
  sales_growth_index: number;
  depreciation_index: number;
  sales_ga_index: number;
  leverage_index: number;
  total_accurals_index: number;
}

export interface BeneishModelData {
  sales: number;
  period: number;
  net_receivables: number;
  receivable_days: number;
  cogs: number;
  gross_margin: number;
  total_assets: number;
  current_asset: number;
  non_current_asset: number;
  net_ppe: number;
  depreciation_and_amortization: number;
  sga_expenses: number;
  leverage: number;
  change_in_working_capital: number;
}

export interface BeneishModelInput {
  day_sales_receivables: number;
  period: number;
  gross_margin: number;
  asset_quality: number;
  sales_growth: number;
  depreciation: number;
  sales_ga: number;
  leverage: number;
  total_accruals: number;
}

export interface BeneishModelScore {
  period: number;
  score: number;
  possible_manipulation: boolean;
  strong_manipulation: boolean;
}

export interface AltmanModelData {
  period: number;
  total_current_asset: number;
  restricted_cash: number;
  total_current_liabilities: number;
  working_capital: number;
  total_liabilities: number;
  total_assets: number;
  restricted_earning: number;
  ebit: number;
  market_capital: number;
  revenue: number;
}

export interface AltmanModelInput {
  working_total_asset: number;
  restircted_earning_total_asset: number;
  ebit_total_asset: number;
  mv_total_liabilities: number;
  sales_total_asset: number;
  period: number;
}

export interface AltmanModelScore {
  period: number;
  score: number;
  likely_bankrupt: boolean;
  high_bankrupt: boolean;
}

export interface DupontModelData {
  period: number;
  net_income: number;
  revenue: number;
  total_assets: number;
  shareholders_equity: number;
}

export interface DupontModelInput {
  period: number;
  net_profit: number;
  asset_turnover: number;
  equity_multiplier: number;
}

export interface DupontModelScore {
  period: number;
  score: number;
}

export interface UnholyTrinityModelData {
  period: number;
  market_capital: number;
  sales: number;
  f_score: number;
  total_assets: number;
}

export interface UnholyTrinityModelInput {
  period: number;
  price_to_sales: boolean;
  f_score: boolean;
  total_asset: boolean;
}

export interface UnholyTrinityModelScore {
  period: number;
  ok: boolean;
  score: number;
}

export interface BSAccrualModelData {
  total_assets: number;
  cash: number;
  total_liabilities: number;
  total_debt: number;
  period: number;
}

export interface BSAccrualModelInput {
  net_operating_asset: number;
  period: number;
}

export interface BSAccrualModelScore {
  period: number;
  score: number;
  condition: "safe" | "warning" | "danger"
}

export interface CFAccrualModelScore extends BSAccrualModelScore { }

export interface CFAccrualModelInput extends BSAccrualModelInput {
  net_income: number;
  cashflow: number;
}

export interface CFAccrualModelData {
  period: number;
  net_income: number;
  operating: number;
  investing: number;
  total_assets: number;
  cash: number;
  total_liabilities: number;
  total_debt: number;
}

export interface SloanRatioModelScore extends BSAccrualModelScore { }

export interface SloanRatioModelData {
  period: number;
  net_income: number;
  operating: number;
  investing: number;
  total_assets: number;
}

export interface SloanRatioModelInput {
  period: number;
  cashflow: number;
  total_assets: number;
}

export interface TLTAModelData {
  period: number;
  total_liabilities: number;
  total_assets: number;
}

export interface TLTAModelInput extends TLTAModelData { }

export interface TLTAModelScore {
  period: number;
  score: number;
}

export interface MagicFormulaModelData {
  period: number;
  ebit: number;
  enterprise_value: number;
  net_fixed_asset: number;
  working_capital: number;
}

export interface MagicFormulaModelInput {
  earning_yield: number;
  return_on_capital: number;
  period: number;
}

export interface MagicFormulaModelScore extends MagicFormulaModelInput { }

export interface WebSocketConnectionData {
  languages: Channel;
  asset: Channel;
  search: Channel;
  user: Channel;
}

export interface AdminWebSocketConnectionData {
  languages: Channel;
  admin: Channel;
}

export interface NotificationData {
  title: string;
  body: string;
  type?: string;
}

export interface PortfolioPageData {
  portfolio: PortfolioItemModelSchema[];
  stats: PortfolioStatsModelSchema;
  symbols: TickerSymbols;
}

export interface UserProductData {
  currency: string;
  description: string;
  features: string[];
  is_free: string;
  name: string;
  subtitle: string;
  tier: number;
}
