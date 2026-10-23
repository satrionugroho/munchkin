import { CalculationData, CalculationSchema, } from "../../interface";
import { AcquirerMultiple, Altman, Beneish, BenjaminGrahamModel, BSAccrual, CFAccrual, DiscountedCashflowModel, DividendDiscountedModel, Dupont, EarningPowerValueModel, EVEBITDA, MagicFormula, NetCurrentAssetValue, NetWorkingCapital, Piotrosky, PriceEarningGrowthModel, ShareholderYield, SloanRatio, UnholyTrinity } from "../../calculators";

export type CalculationAction =
  | { type: 'DCF', payload: CalculationSchema<DiscountedCashflowModel> }
  | { type: 'DDM', payload: CalculationSchema<DividendDiscountedModel> }
  | { type: 'EPV', payload: CalculationSchema<EarningPowerValueModel> }
  | { type: 'PEG', payload: CalculationSchema<PriceEarningGrowthModel> }
  | { type: 'BGF', payload: CalculationSchema<BenjaminGrahamModel> }
  | { type: 'AM', payload: CalculationSchema<AcquirerMultiple> }
  | { type: 'EVEBITDA', payload: CalculationSchema<EVEBITDA> }
  | { type: 'NNWC', payload: CalculationSchema<NetWorkingCapital> }
  | { type: 'NCAV', payload: CalculationSchema<NetCurrentAssetValue> }
  | { type: 'PIOTROSKY', payload: CalculationSchema<Piotrosky> }
  | { type: 'YIELD', payload: CalculationSchema<ShareholderYield> }
  | { type: 'BENEISH', payload: CalculationSchema<Beneish> }
  | { type: 'ALTMAN', payload: CalculationSchema<Altman> }
  | { type: 'DUPONT', payload: CalculationSchema<Dupont> }
  | { type: 'UNHOLY', payload: CalculationSchema<UnholyTrinity> }
  | { type: 'BS_ACCRUAL', payload: CalculationSchema<BSAccrual> }
  | { type: 'CF_ACCRUAL', payload: CalculationSchema<CFAccrual> }
  | { type: 'SLOAN', payload: CalculationSchema<SloanRatio> }
  | { type: 'TLTA', payload: CalculationSchema<any> }
  | { type: 'MAGIC_FORMULA', payload: CalculationSchema<MagicFormula> }

export default function calculationReducer(state: CalculationData, action: CalculationAction) {
  switch (action.type) {
    case 'DCF':
      return { ...state, dcf: action.payload }
    case 'DDM':
      return { ...state, ddm: action.payload }
    case 'EPV':
      return { ...state, epv: action.payload }
    case 'PEG':
      return { ...state, peg: action.payload }
    case 'BGF':
      return { ...state, bgf: action.payload }
    case 'AM':
      return { ...state, am: action.payload }
    case 'EVEBITDA':
      return { ...state, evebitda: action.payload }
    case 'NNWC':
      return { ...state, nnwc: action.payload }
    case 'NCAV':
      return { ...state, ncav: action.payload }
    case 'PIOTROSKY':
      return { ...state, piotrosky: action.payload }
    case 'YIELD':
      return { ...state, yield: action.payload }
    case 'BENEISH':
      return { ...state, beneish: action.payload }
    case 'ALTMAN':
      return { ...state, altman: action.payload }
    case 'DUPONT':
      return { ...state, dupont: action.payload }
    case 'UNHOLY':
      return { ...state, unholy: action.payload }
    case 'BS_ACCRUAL':
      return { ...state, bs_accrual: action.payload }
    case 'CF_ACCRUAL':
      return { ...state, cf_accrual: action.payload }
    case 'SLOAN':
      return { ...state, sloan: action.payload }
    case 'TLTA':
      return { ...state, tlta: action.payload }
    case 'MAGIC_FORMULA':
      return { ...state, magic_formula: action.payload }
    default:
      return state
  }
}
