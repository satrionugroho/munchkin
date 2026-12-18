import { StateCreator } from "zustand";
import { AssetData, AvailableCalculation, CalculationData, CorporateActionData, FundamentalColumns, KeyVal } from "../interface";
import { BalanceSheet, Cashflow, FundamentalData, IncomeStatement } from "../models";

import availableCalculations from "../calculators";

export interface AssetSliceState {
  ticker: string;
  price: number;
  keystats: Record<string, number>;
  fundamentals: FundamentalData[];
  asset: AssetData | unknown;
  columns: FundamentalColumns | unknown;
  general_data: KeyVal[];
  corporate_actions: CorporateActionData[];
  calculations: CalculationData | unknown;
  addFundamentals: (fundamentals: FundamentalData[]) => void;
  addColumns: (columns: FundamentalColumns) => void;
  addGeneralData: (data: KeyVal[]) => void;
  addAsset: (asset: AssetData, ticker: string) => void;
  addCorporateActions: (actions: CorporateActionData[]) => void;
  addPrice: (p: number, t: string) => void;
  addKeystats: (k: Record<string, number> | unknown, t: string) => void;
}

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

function calculate(fundamentals: FundamentalData[]): CalculationData {
  return availableCalculations.reduce((acc: CalculationData, a: AvailableCalculation) => {
    if (a.module) {
      const d = new a.module(fundamentals, {})
      const r = d.calculate()
      acc[a.key as keyof CalculationData] = {
        raw: d,
        result: r,
        params: {}
      }

      return acc
    }

    return acc
  }, {} as CalculationData)
}

export const createAssetSlice: StateCreator<AssetSliceState, [], [], AssetSliceState> = (set: Function) => ({
  ticker: '',
  price: 0,
  keystats: {},
  fundamentals: [],
  asset: undefined,
  columns: [],
  general_data: [],
  corporate_actions: [],
  calculations: undefined,
  addFundamentals: (fs: FundamentalData[]) => set((state: AssetSliceState) => {
    const fun = parseFundamental(fs)

    return {
      ...state,
      fundamentals: fun,
      calculations: calculate(fun)
    }
  }),
  addColumns: (c: FundamentalColumns) => set((state: AssetSliceState) => ({ ...state, columns: c })),
  addGeneralData: (d: KeyVal[]) => set((state: AssetSliceState) => ({ ...state, general_data: d })),
  addCorporateActions: (d: CorporateActionData[]) => set((state: AssetSliceState) => ({ ...state, corporate_actions: d })),
  addAsset: (a: AssetData, ticker: string) => set((state: AssetSliceState) => {
    if (state.ticker === ticker.toUpperCase()) return {
      ...state,
      asset: a
    }

    return {
      ...state,
      ticker: ticker.toUpperCase(),
      asset: a,
      fundamentals: [],
      general_data: [],
      corporate_actions: [],
      keystats: {},
      price: 0,
      calculations: []
    }
  }),
  addPrice: (price: number, ticker: string) => set((state: AssetSliceState) => {
    if (state.ticker === ticker.toUpperCase()) return {
      ...state,
      price,
    }

    return state
  }),
  addKeystats: (keystats: Record<string, number> | unknown, ticker: string) => set((state: AssetSliceState) => {
    if (state.ticker === ticker.toUpperCase() && keystats) return {
      ...state,
      keystats,
    }

    return state
  })

})
