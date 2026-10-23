import { KeyVal, LanguageTranslationSchema } from "../../interface";

export type LanguageDataAction =
  | { type: 'GENERAL', payload: KeyVal[] }
  | { type: 'CATEGORIZE', payload: KeyVal[] }

export function languageReducer(state: LanguageTranslationSchema, action: LanguageDataAction): LanguageTranslationSchema {
  switch (action.type) {
    case 'GENERAL':
      const data = [...state.general, ...action.payload]
      const unique = [...new Map(data.map(item => [item.key, item])).values()]
      return { ...state, general: unique }
    case 'CATEGORIZE':
      return { ...state, categorize: action.payload }
    default:
      return state
  }
}
