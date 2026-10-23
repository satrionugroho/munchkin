import { TickerSymbols } from "react-ts-tradingview-widgets"
import { PortfolioItemModelSchema, PortfolioModelSchema, PortfolioStatsModelSchema } from "../../interface"

export type PortfolioAction =
  | { type: 'PUT', payload: PortfolioModelSchema }
  | { type: 'STAT', payload: PortfolioStatsModelSchema }
  | { type: 'ASSET', payload: PortfolioItemModelSchema[] }
  | { type: 'SYMBOL', payload: TickerSymbols }

export function porfolioReducer(state: PortfolioModelSchema, action: PortfolioAction): PortfolioModelSchema {
  switch (action.type) {
    case 'PUT':
      return action.payload
    case 'STAT':
      return { ...state, stats: action.payload }
    case 'ASSET':
      return { ...state, assets: action.payload }
    case 'SYMBOL':
      return { ...state, symbols: action.payload }
    default:
      return state
  }
}
