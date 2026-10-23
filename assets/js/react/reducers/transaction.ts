import { DetailedTransactionData, TransactionData, TransactionStateData } from "../../interface";

export type TransactionAction =
  | { type: 'pending', payload: TransactionData[] }
  | { type: 'executed', payload: TransactionData[] }
  | { type: 'ongoing', payload: TransactionData[] }
  | { type: 'queue', payload: TransactionData[] }
  | { type: 'detailed', payload: any }
  | { type: 'total_transaction', payload: number }

export default function transactionReducer(state: TransactionStateData, action: TransactionAction) {
  switch (action.type) {
    case 'pending':
      return { ...state, pending: action.payload }
    case 'executed':
      return { ...state, executed: action.payload }
    case 'ongoing':
      return { ...state, ongoing: action.payload }
    case 'queue':
      return { ...state, queue: action.payload }
    case 'detailed':
      return { ...state, detailed: action.payload }
    case 'total_transaction':
      return { ...state, total_transaction: action.payload }
    default:
      return state
  }
}
