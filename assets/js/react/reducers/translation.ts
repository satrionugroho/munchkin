import { AnalyzeTranslationData, FundamentalColumns, KeyVal, TabItemProps } from "../../interface"

export type TranslationAction =
  | { type: 'MAIN_TAB', payload: Array<TabItemProps> }
  | { type: 'VALUATION_TAB', payload: Array<TabItemProps> }
  | { type: 'STATEMENT_TAB', payload: Array<TabItemProps> }
  | { type: 'GENERAL_DATA', payload: Array<KeyVal> }
  | { type: 'FUNDAMENTAL_COLUMN', payload: FundamentalColumns }
  | { type: 'STATEMENT_ITEM', payload: KeyVal[] }

export function translationReducer(state: AnalyzeTranslationData, action: TranslationAction): AnalyzeTranslationData {
  switch (action.type) {
    case 'MAIN_TAB':
      return { ...state, main_tab: action.payload }
    case 'VALUATION_TAB':
      return { ...state, valuation: action.payload }
    case 'STATEMENT_TAB':
      return { ...state, statements: action.payload }
    case 'GENERAL_DATA':
      return { ...state, general_data: action.payload }
    case 'FUNDAMENTAL_COLUMN':
      return { ...state, columns: action.payload }
    case 'STATEMENT_ITEM':
      return { ...state, statement_items: action.payload }
    default:
      return state
  }
}
