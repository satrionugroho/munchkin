import { PriceModelSchema } from "../../interface";

export type PriceAction =
  | { type: 'PUT', payload: PriceModelSchema }
  | { type: 'UPDATE', payload: number }
  | {
    type: 'KEYSTAT', payload: {
      last_year_high: number;
      last_year_low: number;
      average_three_month: number;
      outstanding_shares: number;
      market_capital: number;
    }
  }

export function priceReducer(state: PriceModelSchema, action: PriceAction): PriceModelSchema {
  switch (action.type) {
    case 'PUT':
      return action.payload
    case 'UPDATE':
      return { ...state, price: action.payload }
    case 'KEYSTAT':
      const { payload } = action
      return { ...state, ...payload }
    default:
      return state
  }
}
