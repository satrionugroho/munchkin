import { BalanceSheet, Cashflow, FundamentalData, IncomeStatement } from "../../models"
import { AssetData, CorporateActionData, FundamentalColumns, KeyVal, ValuationData } from "../../interface"

export type ValuationAction =
  | { type: 'FUNDAMENTAL', payload: FundamentalData[] }
  | { type: 'FUNDAMENTAL_COLUMN', payload: FundamentalColumns }
  | { type: 'GENERAL_DATA', payload: Array<KeyVal> }
  | { type: 'ASSET', payload: AssetData }
  | { type: 'CORPORATE_ACTION', payload: Array<CorporateActionData> }

function parseFundamental(payload: FundamentalData[]): FundamentalData[] {
  return payload.map((p: FundamentalData) => {
    const balance_sheet = new BalanceSheet(p.balance_sheet)
    const income_statement = new IncomeStatement(p.income_statement)
    const cashflow = new Cashflow(p.cashflow)

    return {
      ...p,
      balance_sheet,
      income_statement,
      cashflow,
    }
  })
}

export function dataReducer(state: ValuationData, action: ValuationAction): ValuationData {
  switch (action.type) {
    case 'FUNDAMENTAL':
      const fundamental = parseFundamental(action.payload)
      return { ...state, fundamental }
    case 'FUNDAMENTAL_COLUMN':
      return { ...state, columns: action.payload }
    case 'GENERAL_DATA':
      return { ...state, general_data: action.payload }
    case 'ASSET':
      return { ...state, asset: action.payload }
    case 'CORPORATE_ACTION':
      return { ...state, corporate_action: action.payload }
    default:
      return state
  }
}
