import { useEffect, useReducer, useState } from "react";
import { CalculationSchema, LanguageTranslationSchema, ValuationProps } from "../../interface";
import availableCalculations, { Calculator } from "../../calculators";
import { FundamentalData } from "../../models";
import { currencyFormatter, getTranslation, mean, median, multiplierFormatter, percentageFormatter, safeDiv } from "../../utils";
import { useBoundStore } from "../../stores";

interface ValuationOverviewData {
  evs: Record<string, number>;
  povere: Record<string, number>;
  pfcf: Record<string, number>;
  pbv: Record<string, number>;
  ev_ebit: Record<string, number>;
  ev_ebitda: Record<string, number>;
}

type OverviewDataAction =
  | { type: 'EVS', payload: Record<string, number> }
  | { type: 'POVERE', payload: Record<string, number> }
  | { type: 'PFCF', payload: Record<string, number> }
  | { type: 'PBV', payload: Record<string, number> }
  | { type: 'EV_EBIT', payload: Record<string, number> }
  | { type: 'EV_EBITDA', payload: Record<string, number> }

function getCalculation(fundamental: FundamentalData[], year: number, id: string): number {
  if (fundamental.length === 0) return 0

  const cy = `${year}FY`.toUpperCase()
  const fun = fundamental.find(f => f.period === cy)

  if (!fun) return 0

  switch (id) {
    case 'evs':
      return safeDiv(fun.balance_sheet.enterprise_value(), fun.income_statement.revenue)
    case 'povere':
      return safeDiv(fun.balance_sheet.market_capital, fun.income_statement.net_income)
    case 'pfcf':
      return safeDiv(fun.balance_sheet.market_capital, fun.cashflow.free_cashflow())
    case 'pbv':
      return safeDiv(fun.balance_sheet.market_capital, fun.income_statement.net_income)
    case 'ev_ebit':
      return safeDiv(fun.balance_sheet.enterprise_value(), fun.income_statement.ebit())
    case 'ev_ebitda':
      return safeDiv(fun.balance_sheet.enterprise_value(), fun.income_statement.ebitda())
    default:
      return 0
  }
}

function OverviewItem({ title, translation, id, data }: { title: string, translation: LanguageTranslationSchema, id: string, data: Record<string, number> }) {
  const re = /\d+/

  return (
    <div className="border border-primary px-2 py-2">
      <h1 className="text-lg font-bold">
        {title}
        <span className="ml-2 text-base before:content-['('] after:content-[')']">{getTranslation(translation.general, "avg_5y")}</span>
      </h1>

      <div className="w-full px-4 py-5">
        {Object.entries(data).filter(([key, _value]) => re.test(key)).map(([key, value]) => (
          <div className="flex w-full justify-between py-2" key={`${id}_${key}`}>
            <div className="capitalize">{`${key} FY`}</div>
            <div>{multiplierFormatter(value, {})}</div>
          </div>
        ))}
      </div>

      <div className="w-full px-4 py-4">
        <div className="flex w-full justify-between py-2" key={`${id}_mean`}>
          <div className="capitalize">Mean</div>
          <div>{multiplierFormatter(data.mean, {})}</div>
        </div>

        <div className="flex w-full justify-between py-2" key={`${id}_median`}>
          <div className="capitalize">Median</div>
          <div>{multiplierFormatter(data.median, {})}</div>
        </div>
      </div>

    </div>
  )
}

function simpleReducer(state: ValuationOverviewData, action: OverviewDataAction) {
  switch (action.type) {
    case "EVS":
      return { ...state, evs: action.payload }
    case "POVERE":
      return { ...state, povere: action.payload }
    case "PFCF":
      return { ...state, pfcf: action.payload }
    case "PBV":
      return { ...state, pbv: action.payload }
    case "EV_EBIT":
      return { ...state, ev_ebit: action.payload }
    case "EV_EBITDA":
      return { ...state, ev_ebitda: action.payload }
    default:
      return state
  }
}

const defaultState: ValuationOverviewData = {
  evs: {},
  povere: {},
  pfcf: {},
  pbv: {},
  ev_ebit: {},
  ev_ebitda: {},
}

function PercentageBadge({ value }: { value: number }) {
  if (value < 0) return (
    <div className="ml-4 text-error">({percentageFormatter(value, {})})</div>
  )

  return (
    <div className="ml-4 text-success">({percentageFormatter(value, {})})</div>
  )
}

function EvaluationValuationPresentation({ evaluation, type, price }: { evaluation: Record<string, number | any>, type: string, price: number }) {
  if (type === 'dcf' || type === 'ddm' || type === 'bgf' || type === 'nnwc' || type === 'ncav') return (
    <div className="font-bold flex">
      <div>{currencyFormatter(evaluation.fair_value, { forceCompact: false })} </div>
      <PercentageBadge value={evaluation.fair_value / price - 1} />
    </div>
  )

  if (type === 'epv') return (
    <div className="w-2/3 flex">
      <div key="epv_asset" className="flex">
        <div className="mr-2 font-bold">Asset</div>
        <div>{currencyFormatter(evaluation.asset)}</div>
        <PercentageBadge value={evaluation.asset / price - 1} />
      </div>
      <div key="epv_income" className="flex ml-6">
        <div className="mr-2 font-bold">Income</div>
        <div>{currencyFormatter(evaluation.income)}</div>
        <PercentageBadge value={evaluation.income / price - 1} />
      </div>
    </div>
  )

  if (type === 'peg') return (
    <div className="w-2/3 flex">
      <div key={`${type}_mean`} className="flex">
        <div className="mr-2 font-bold">Mean</div>
        <div>{currencyFormatter(evaluation.mean)}</div>
        <PercentageBadge value={evaluation.mean / price - 1} />
      </div>
      <div key={`${type}_median`} className="flex ml-6">
        <div className="mr-2 font-bold">Median</div>
        <div>{currencyFormatter(evaluation.median)}</div>
        <PercentageBadge value={evaluation.median / price - 1} />
      </div>
    </div>
  )

  if (type === 'am' || type === 'evebitda') return (
    <div className="w-2/3 flex">
      <div key={`${type}_mean`} className="flex">
        <div className="mr-2 font-bold">Mean</div>
        <div>{currencyFormatter(evaluation.mean?.fair_value)}</div>
        <PercentageBadge value={evaluation.mean?.fair_value / price - 1} />
      </div>
      <div key={`${type}_median`} className="flex ml-6">
        <div className="mr-2 font-bold">Median</div>
        <div>{currencyFormatter(evaluation.median?.fair_value)}</div>
        <PercentageBadge value={evaluation.median?.fair_value / price - 1} />
      </div>
    </div>
  )

  return (
    <div>0</div>
  )
}

export default function ValuationOverview({ calculation, translation, fundamental }: ValuationProps) {
  const [valuations, setValuations] = useState<CalculationSchema<Calculator>[]>([])
  const [simpleCalc, dispatch] = useReducer(simpleReducer, defaultState)
  const valuationItems = ["evs", "povere", "pfcf", "pbv", "ev_ebit", "ev_ebitda"]

  const yearLength = 5

  const currentPrice = useBoundStore((state) => state.price)

  useEffect(() => {
    const items = availableCalculations.filter(a => a.type === 'valuation').map(c => {
      if (Object.keys(calculation).includes(c.key)) return calculation[c.key as keyof typeof calculation] as CalculationSchema<Calculator>
      return undefined
    }).filter(c => c) as CalculationSchema<Calculator>[]

    setValuations(items)
    const cy = (new Date()).getFullYear() - 1
    valuationItems.map(it => {
      const r = Array.from({ length: yearLength }, (_, i) => i).reduce((acc: Record<string, number>, value: number) => {
        const key = (cy - value).toString()
        const num = getCalculation(fundamental as FundamentalData[], cy - value, it)
        acc[key] = num
        return acc
      }, {} as Record<string, number>)
      const v = Object.values(r)
      const rm = median(v)
      const me = mean(v)
      dispatch({ type: it.toUpperCase() as keyof typeof ValuationOverview, payload: { ...r, median: rm, mean: me } })
    })

  }, [])

  return (
    <div className="w-full">
      <div className="w-full border border-primary">
        <div className="mt-2">
          <h1>Valuation Summary</h1>
        </div>

        <div className="flex w-full px-3 py-2 items-center" key={`valuation_sum_price`}>
          <div className="text-lg font-bold w-1/3">{getTranslation(translation.general, "price")}</div>
          <div className="font-bold">{currencyFormatter(currentPrice, { forceCompact: false })}</div>
        </div>

        {valuations.map(({ raw, result }) => (
          <div className="flex w-full px-3 py-2 items-center" key={`valuation_sum_${raw.key}`}>
            <div className="text-lg font-bold w-1/3">{raw.name}</div>
            <EvaluationValuationPresentation evaluation={result.evaluation} type={raw.key} key={`valuation_data_${raw.key}`} price={currentPrice} />
          </div>
        ))}

      </div>
      <div className="w-full grid grid-cols-2 gap-4 mt-4">
        {valuationItems.map((it) => (
          <OverviewItem data={simpleCalc[it as keyof typeof defaultState] as any} title={getTranslation(translation.general, it)} key={it} id={it} translation={translation} />
        ))}
      </div>
    </div>
  )
}
