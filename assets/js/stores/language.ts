import { StateCreator } from "zustand";
import { KeyVal, LanguageTranslationSchema } from "../interface";

export interface LanguageSliceState {
  language: LanguageTranslationSchema;
  addGeneralLanguage: (language: KeyVal[]) => void;
  addCategorizeLanguage: (language: KeyVal[]) => void
}

export const createLanguageSlice: StateCreator<LanguageSliceState, [], [], LanguageSliceState> = (set: Function) => ({
  language: {
    general: [],
    categorize: []
  },
  addGeneralLanguage: (lang: KeyVal[]) => set((state: LanguageSliceState) => ({ ...state, language: { ...state.language, general: lang } })),
  addCategorizeLanguage: (lang: KeyVal[]) => set((state: LanguageSliceState) => ({ ...state, language: { ...state.language, categorize: lang } })),
})
