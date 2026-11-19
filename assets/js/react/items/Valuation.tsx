import React, { useEffect, useState } from 'react'

import { ValuationProps, ValuationComponentProps, CalculationSchema, TabItemProps } from "../../interface";
import availableCalculations, { EVEBITDA as EVEBITDAModel, NetWorkingCapital as NNWCModel, NetCurrentAssetValue as NCAVModel, AcquirerMultiple, BenjaminGrahamModel, DiscountedCashflowModel, DividendDiscountedModel, EarningPowerValueModel, PriceEarningGrowthModel } from '../../calculators';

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
import NetWorkingCapitalLayout from './calculations/NetWorking';
import NetAssetLayout from './calculations/NetAsset';
import ValuationOverview from './calculations/ValuationOverview';
import { FundamentalData } from '../../models';

function ValuationComponent({ active, result, translation, dispatch, fundamental, price }: ValuationComponentProps) {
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

  if (active === 'nnwc' && result.nnwc) return (
    <NetWorkingCapitalLayout calculation={result.nnwc as CalculationSchema<NNWCModel>} translation={translation} dispatch={dispatch} />
  )

  if (active === 'ncav' && result.ncav) return (
    <NetAssetLayout calculation={result.ncav as CalculationSchema<NCAVModel>} translation={translation} dispatch={dispatch} />
  )

  return (
    <ValuationOverview price={price} calculation={result} translation={translation} dispatch={dispatch} id="valuation-overview" fundamental={fundamental} />
  )
}

export default function ValuationItem({ calculation, translation, dispatch, fundamental, price }: ValuationProps) {
  const [active, setActive] = useState<string>("summary")
  const [enabled, setEnabled] = useState<string>("all")
  const [items, setItems] = useState<TabItemProps[]>([])

  useEffect(() => {
    if (items.length === 0) {
      const summaryTab = {
        name: getTranslation(translation.general, 'summary_abbr'),
        id: 'summary',
        background: 'bg-blue-900',
        color: 'primary',
      }
      const tI: TabItemProps[] = availableCalculations.filter(a => a.type === 'valuation').map(c => {
        const background = c.type === 'valuation' ? 'bg-blue-900' : c.type === 'qualitative' ? 'bg-rose-900' : 'bg-neutral-800'
        return {
          name: getTranslation(translation.general, `${c.key}_abbr`),
          id: c.key,
          color: 'primary',
          background,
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
        <ValuationComponent active={active} result={calculation} price={price} translation={translation} dispatch={dispatch} fundamental={fundamental as FundamentalData[]} />
      </div>
    </Tab>
  )
}
