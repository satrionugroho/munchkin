import React, { useEffect, useState } from 'react'

import { ValuationProps, ValuationComponentProps, CalculationSchema, TabItemProps } from "../../interface";
import availableCalculations, { EVEBITDA as EVEBITDAModel, AcquirerMultiple, BenjaminGrahamModel, DiscountedCashflowModel, DividendDiscountedModel, EarningPowerValueModel, PriceEarningGrowthModel } from '../../calculators';

import Tab from '../components/Tab';
import DiscountedCashflow from './calculations/DiscountedCashflow';
import DividendDiscounted from './calculations/DividendDiscounted';
import EarningPower from './calculations/EarningPower';
import PriceEarning from './calculations/PriceEarning';
import Loading from '../components/Loading';
import { getTranslation } from '../reducers/utils';
import BenjaminGrahamLayout from './calculations/BenjaminGraham';
import AcquirerLayout from './calculations/Aquirer';
import EVEBITDALayout from './calculations/EVEBITDA';

function ValuationComponent({ active, result, translation, dispatch }: ValuationComponentProps) {
  useEffect(() => {
    console.log('changed!', { result })
  }, [result])


  if (active === 'dcf' && result.dcf)
    return (
      <DiscountedCashflow calculation={result.dcf as CalculationSchema<DiscountedCashflowModel>} translation={translation} dispatch={dispatch} />
    )

  if (active === 'ddm' && result.ddm) return (
    <DividendDiscounted calculation={result.ddm as CalculationSchema<DividendDiscountedModel>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'epv' && result.epv) return (
    <EarningPower calculation={result.epv as CalculationSchema<EarningPowerValueModel>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'peg' && result.peg) return (
    <PriceEarning calculation={result.peg as CalculationSchema<PriceEarningGrowthModel>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'bgf' && result.bgf) return (
    <BenjaminGrahamLayout calculation={result.bgf as CalculationSchema<BenjaminGrahamModel>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'am' && result.bgf) return (
    <AcquirerLayout calculation={result.am as CalculationSchema<AcquirerMultiple>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'evebitda' && result.evebitda) return (
    <EVEBITDALayout calculation={result.evebitda as CalculationSchema<EVEBITDAModel>} translation={translation} dispatch={dispatch} />
  )

  return (
    <div>On Progress</div>
  )
}

export default function ValuationItem({ calculation, translation, dispatch }: ValuationProps) {
  const [active, setActive] = useState<string>("summary")
  const [enabled, setEnabled] = useState<string>("all")
  const [items, setItems] = useState<TabItemProps[]>([])

  useEffect(() => {
    if (items.length === 0) {
      const tI: TabItemProps[] = availableCalculations.filter(a => a.type === 'valuation').map(c => {
        const background = c.type === 'valuation' ? 'bg-blue-900' : c.type === 'qualitative' ? 'bg-rose-900' : 'bg-neutral-800'
        return {
          name: getTranslation(translation.general, `${c.key}_abbr`),
          id: c.key,
          color: 'primary',
          background,
        }
      })
      setItems(tI)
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
        <ValuationComponent active={active} result={calculation} translation={translation} dispatch={dispatch} />
      </div>
    </Tab>
  )
}
