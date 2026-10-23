import { AvailableCalculation } from "../interface";

import Calculator from "./calculator";

import AcquirerMultiple from "./acquirer";
import Altman from "./altman";
import Beneish from "./baneish";
import BenjaminGrahamModel from "./bgf";
import BSAccrual from "./bs_accrual";
import CFAccrual from "./cf_accrual";
import DiscountedCashflowModel from "./dcf";
import DividendDiscountedModel from "./ddm";
import Dupont from "./dupont";
import EarningPowerValueModel from "./epv";
import EVEBITDA from "./evebitda";
import MagicFormula from "./magic_formula";
import NetCurrentAssetValue from "./ncav";
import NetWorkingCapital from "./nnwc";
import PriceEarningGrowthModel from "./peg";
import Piotrosky from "./piotrosky";
import ShareholderYield from "./shareholder_yield";
import SloanRatio from "./sloan";
import LiabilitiesAssets from "./tlta";
import UnholyTrinity from "./unholy";

export {
  Calculator,
  AcquirerMultiple,
  Beneish,
  BenjaminGrahamModel,
  DividendDiscountedModel,
  DiscountedCashflowModel,
  EarningPowerValueModel,
  PriceEarningGrowthModel,
  EVEBITDA,
  NetCurrentAssetValue,
  NetWorkingCapital,
  Piotrosky,
  ShareholderYield,
  Altman,
  BSAccrual,
  CFAccrual,
  Dupont,
  MagicFormula,
  SloanRatio,
  LiabilitiesAssets,
  UnholyTrinity
}

const availableModule = [
  AcquirerMultiple,
  Beneish,
  BenjaminGrahamModel,
  DividendDiscountedModel,
  DiscountedCashflowModel,
  EarningPowerValueModel,
  PriceEarningGrowthModel,
  EVEBITDA,
  NetCurrentAssetValue,
  NetWorkingCapital,
  Piotrosky,
  ShareholderYield,
  Altman,
  BSAccrual,
  CFAccrual,
  Dupont,
  MagicFormula,
  SloanRatio,
  LiabilitiesAssets,
  UnholyTrinity
]

const availableCalculations: AvailableCalculation[] = availableModule.sort((a, b) => a.order - b.order).map(m => {
  return {
    key: m.key,
    module: m,
    type: m.type
  }
})

export default availableCalculations
