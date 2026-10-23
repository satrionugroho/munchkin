import CalculatedItemClass from "./calculated_items";
import BalanceSheet from "./balance_sheet";
import Cashflow from "./cashflow";
import IncomeStatement from "./income_statement";

export interface FundamentalData {
  balance_sheet: BalanceSheet;
  income_statement: IncomeStatement;
  cashflow: Cashflow;
  general?: Record<string, string | number>;
  id: string;
  period: string;
  ticker: string;
}

export { BalanceSheet, Cashflow, IncomeStatement, CalculatedItemClass }
