import React, { useEffect, useState } from 'react'

import { CalculationSchema, TabItemProps, CalculationData } from "../../interface";
import availableCalculations, { EVEBITDA as EVEBITDAModel, NetWorkingCapital as NNWCModel, NetCurrentAssetValue as NCAVModel, AcquirerMultiple, BenjaminGrahamModel, DiscountedCashflowModel, DividendDiscountedModel, EarningPowerValueModel, PriceEarningGrowthModel } from '../../calculators';

import DiscountedCashflow from '../calculations/DiscountedCashflow';
import DividendDiscounted from '../calculations/DividendDiscounted';
import EarningPower from '../calculations/EarningPower';
import PriceEarning from '../calculations/PriceEarning';
import BenjaminGrahamLayout from '../calculations/BenjaminGraham';
import AcquirerLayout from '../calculations/Aquirer';
import EVEBITDALayout from '../calculations/EVEBITDA';
import NetWorkingCapitalLayout from '../calculations/NetWorking';
import NetAssetLayout from '../calculations/NetAsset';
import ValuationOverview from '../calculations/ValuationOverview';
import { getTranslation } from '../../utils';
import Loading from '../../components/Loading';
import Tab from '../../components/Tab';
import { useBoundStore } from '../../stores';

function ValuationComponent({ active }: { active: string }) {
  const result = useBoundStore((state) => state.calculations as CalculationData)
  const translation = useBoundStore((state) => state.language)
  const fundamental = useBoundStore((state) => state.fundamentals)

  if (!result) return (
    <Loading />
  )

  if (active === 'dcf' && result.dcf)
    return (
      <DiscountedCashflow calculation={result.dcf as CalculationSchema<DiscountedCashflowModel>} translation={translation} />
    )

  if (active === 'ddm' && result.ddm) return (
    <DividendDiscounted calculation={result.ddm as CalculationSchema<DividendDiscountedModel>} translation={translation} />
  )

  if (active === 'epv' && result.epv) return (
    <EarningPower calculation={result.epv as CalculationSchema<EarningPowerValueModel>} translation={translation} />
  )

  if (active === 'peg' && result.peg) return (
    <PriceEarning calculation={result.peg as CalculationSchema<PriceEarningGrowthModel>} translation={translation} />
  )

  if (active === 'bgf' && result.bgf) return (
    <BenjaminGrahamLayout calculation={result.bgf as CalculationSchema<BenjaminGrahamModel>} translation={translation} />
  )

  if (active === 'am' && result.bgf) return (
    <AcquirerLayout calculation={result.am as CalculationSchema<AcquirerMultiple>} translation={translation} />
  )

  if (active === 'evebitda' && result.evebitda) return (
    <EVEBITDALayout calculation={result.evebitda as CalculationSchema<EVEBITDAModel>} translation={translation} />
  )

  if (active === 'nnwc' && result.nnwc) return (
    <NetWorkingCapitalLayout calculation={result.nnwc as CalculationSchema<NNWCModel>} translation={translation} />
  )

  if (active === 'ncav' && result.ncav) return (
    <NetAssetLayout calculation={result.ncav as CalculationSchema<NCAVModel>} translation={translation} />
  )

  return (
    <ValuationOverview calculation={result} translation={translation} id="valuation-overview" fundamental={fundamental} />
  )
}

export default function Valuation() {
  const [active, setActive] = useState<string>("summary")
  const [enabled, setEnabled] = useState<string>("all")
  const [items, setItems] = useState<TabItemProps[]>([])

  const translation = useBoundStore((state) => state.language)

  useEffect(() => {
    if (items.length === 0) {
      const summaryTab = {
        name: getTranslation(translation.general, 'summary_abbr'),
        id: 'summary',
        color: 'heroic',
      }

      const tI: TabItemProps[] = availableCalculations.filter(a => a.type === 'valuation').map(c => {
        return {
          name: getTranslation(translation.general, `${c.key}_abbr`),
          id: c.key,
          color: 'heroic',
        }
      })
      setItems([summaryTab, ...tI])
    }

  }, [enabled, translation])

  const handleClick = (id: string) => {
    setActive(id)
  }

  if (items.length === 0) return (
    <Loading />
  )

  return (
    <Tab id="valuation-container" active={active} onClick={handleClick} type="lift" items={items}>
      <div className='bg-base-200 px-3 py-4'>
        <ValuationComponent active={active} />
      </div>
    </Tab>
  )
}
