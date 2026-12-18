import { useEffect, useState } from "react"

import availableCalculations, { Altman, Beneish, BSAccrual, CFAccrual, Dupont, LiabilitiesAssets, MagicFormula, Piotrosky, ShareholderYield, SloanRatio, UnholyTrinity } from "../../calculators"
import { CalculationData, CalculationSchema, QualityComponentProps, QualityLayoutProps, TabItemProps } from "../../interface"
import PiotroskyLayout from "../calculations/Piotrosky"
import ShareholderLayout from "../calculations/Shareholder"
import BeneishLayout from "../calculations/Beneish"
import AltmanLayout from "../calculations/Altman"
import DupontLayout from "../calculations/Dupont"
import UnholyLayout from "../calculations/Unholy"
import BSAccrualLayout from "../calculations/BalanceSheetAccrual"
import CFAccrualLayout from "../calculations/CashflowAccrual"
import SloanLayout from "../calculations/Sloan"
import TLTALayout from "../calculations/TLTA"
import MagicFormulaLayout from "../calculations/MagicFormula"
import QualityOverview from "../calculations/QualityOverview"
import { getTranslation } from "../../utils"
import Loading from "../../components/Loading"
import Tab from "../../components/Tab"
import { useBoundStore } from "../../stores"

function QualityComponent({ active, result, translation }: QualityComponentProps) {
  if (active === 'piotrosky' && result.piotrosky) return (
    <PiotroskyLayout calculation={result.piotrosky as CalculationSchema<Piotrosky>} translation={translation} />
  )

  if (active === 'yield' && result.yield) return (
    <ShareholderLayout calculation={result.yield as CalculationSchema<ShareholderYield>} translation={translation} />
  )

  if (active === 'beneish' && result.beneish) return (
    <BeneishLayout calculation={result.beneish as CalculationSchema<Beneish>} translation={translation} />
  )

  if (active === 'altman' && result.altman) return (
    <AltmanLayout calculation={result.altman as CalculationSchema<Altman>} translation={translation} />
  )

  if (active === 'dupont' && result.dupont) return (
    <DupontLayout calculation={result.dupont as CalculationSchema<Dupont>} translation={translation} />
  )

  if (active === 'unholy' && result.unholy) return (
    <UnholyLayout calculation={result.unholy as CalculationSchema<UnholyTrinity>} translation={translation} />
  )

  if (active === 'bs_accrual' && result.bs_accrual) return (
    <BSAccrualLayout calculation={result.bs_accrual as CalculationSchema<BSAccrual>} translation={translation} />
  )

  if (active === 'cf_accrual' && result.cf_accrual) return (
    <CFAccrualLayout calculation={result.cf_accrual as CalculationSchema<CFAccrual>} translation={translation} />
  )

  if (active === 'sloan' && result.sloan) return (
    <SloanLayout calculation={result.sloan as CalculationSchema<SloanRatio>} translation={translation} />
  )

  if (active === 'tlta' && result.tlta) return (
    <TLTALayout calculation={result.tlta as CalculationSchema<LiabilitiesAssets>} translation={translation} />
  )

  if (active === 'magic_formula' && result.magic_formula) return (
    <MagicFormulaLayout calculation={result.magic_formula as CalculationSchema<MagicFormula>} translation={translation} />
  )

  if (active === 'summary') return (
    <QualityOverview calculation={result} translation={translation} />
  )

  return (
    <div>{active}</div>
  )
}

export default function QualityLayout() {
  const [active, setActive] = useState<string>("summary")
  const [items, setItems] = useState<TabItemProps[]>([])
  const translation = useBoundStore((state) => state.language)
  const calculation = useBoundStore((state) => state.calculations as CalculationData)

  useEffect(() => {
    if (items.length === 0) {
      const summaryTab = {
        name: getTranslation(translation.general, 'summary_abbr'),
        id: 'summary',
        background: 'bg-rose-900',
        color: 'error',
      }
      const tI: TabItemProps[] = availableCalculations.filter(a => a.type === 'qualitative').map(c => {
        const background = c.type === 'valuation' ? 'bg-blue-900' : c.type === 'qualitative' ? 'bg-rose-900' : 'bg-neutral-800'
        return {
          name: getTranslation(translation.general, `${c.key}_abbr`),
          id: c.key,
          color: 'error',
          background: 'bg-rose-900',
        }
      })
      setItems([summaryTab, ...tI])
    }

  }, [translation])

  const handleClick = (id: string) => {
    setActive(id)
  }

  if (items.length === 0) return (
    <Loading />
  )

  return (
    <Tab id="quality-container" active={active} onClick={handleClick} type="lift" items={items}>
      <div className='bg-base-200 px-3 py-4'>
        <QualityComponent active={active} result={calculation} translation={translation} />
      </div>
    </Tab>
  )
}

