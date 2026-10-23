import { useEffect, useState } from "react";
import { ListItemProps, OverviewProps, OverviewStatementTableProps, PriceModelSchema } from "../../interface";
import List from "../components/List";
import { getTranslation } from "../reducers/utils";
import { FundamentalData } from "../../models";
import numeral from "numeral";

const getSpecificData = (data: Record<string, any>, key: string): string => {
  if (Object.keys(data).includes(key)) return data[key]

  const proto = Object.getPrototypeOf(data)[key]
  if (typeof proto === 'function') {
    const res = data[key]()
    return res
  }
  return '-'
}

const getCAGR = (fundamentals: FundamentalData[], type: string, column: string, period: number): string => {
  const data = fundamentals.filter(f => f.period !== 'LTM').sort((a, b) => a.period.localeCompare(b.period))
  if (data.length < period) return '0.0 %'
  if (!['cashflow', 'income_statement', 'balance_sheet'].includes(type)) return '0.0 %'


  const ending = data.at(-1)
  if (!ending) return '0.0 %'

  const begin = data[data.length - period]
  const beginStatement = begin[type as keyof typeof begin]
  const endingStatement = ending[type as keyof typeof ending]

  if (!beginStatement || !endingStatement) return '0.0 %'
  const beginItem = beginStatement[column as keyof typeof beginStatement]
  const endingItem = endingStatement[column as keyof typeof endingStatement]

  if (beginItem == 0) return '0.0 %'

  const val: number = endingItem / beginItem
  const res = Math.pow(val, 1 / period)


  return numeral(res - 1).format('0.00 %')
}

function OverviewStatementTable({ translation, keys, fundamental, type }: OverviewStatementTableProps) {
  const [data, setData] = useState<any[]>([])
  const [period, setPeriod] = useState<string[]>([])
  const [shortPeriod, setShortPeriod] = useState<number>(5)
  const [longPeriod, setLongPeriod] = useState<number>(10)

  useEffect(() => {
    const d = fundamental.map(f => f[type as keyof typeof f])
    const p = fundamental.map(f => f.period)

    setData(d)
    setPeriod(p)
  }, [fundamental, type])

  return (
    <div>
      <div className="flex mt-4 w-full">
        <div className="flex flex-col w-1/5 items-center">
          <div className="h-12">&nbsp;</div>
          {keys.map((column, index) => (
            <div className="flex items-center w-[210px] h-12 font-bold" key={index}>{getTranslation(translation.general, column)}</div>
          ))}
        </div>
        <div className="flex items-center">
          <div className="ml-2 w-[150px] text-center flex flex-col items-center" key={`col-5cagr`}>
            <div className="w-[150px] h-12 font-bold text-center uppercase" key="5y-cagr-title">{shortPeriod}y CAGR</div>

            {keys.map((column, index) => (
              <div className="w-[150px] h-12 font-bold text-center" key={index}>{getCAGR(fundamental, type, column, shortPeriod)}</div>
            ))}
          </div>
          <div className="ml-2 w-[150px] text-center flex flex-col items-center" key={`col-10cagr`}>
            <div className="w-[150px] h-12 font-bold text-center uppercase" key="10y-cagr-title">{longPeriod}y CAGR</div>
            {keys.map((column, index) => (
              <div className="w-[150px] h-12 font-bold text-center" key={index}>{getCAGR(fundamental, type, column, longPeriod)}</div>
            ))}
          </div>
        </div>
        <div className="flex flex-col overflow-x-scroll w-[2340px] items-center">
          <div className="flex h-12 items-center w-[2340px]">

            {period.map((d, index) => (
              <span className="ml-2 font-bold text-center w-[180px]" key={index}>{d}</span>
            ))}
          </div>
          {keys.map((column) => (
            <div className="flex h-12 items-center w-[2340px]" key={`datakey-${column}`}>
              {data.map((d, index) => (
                <div className="ml-2 w-[180px] text-center" key={`value-${column}-${index}`}>{getSpecificData(d, column)}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MultipleItem({ value, value_ltm, label }: { value: number, value_ltm: number, label: string }) {
  return (
    <li className="w-full mt-4 flex grid grid-cols-5 gap-2">
      <div className="col-span-2">{label}</div>
      <div>{numeral(value).format('0.0 x')}</div>
      <div>LTM</div>
      <div>{numeral(value_ltm).format('0.0 x')}</div>
    </li>
  )
}

function OverviewValuationMultiple({ data, fundamental }: { data: PriceModelSchema, fundamental: FundamentalData[] }) {
  const [ltm, setLTM] = useState<FundamentalData>()
  const [latest, setLatest] = useState<FundamentalData>()

  useEffect(() => {
    const t = fundamental.find(a => a.period === 'LTM')
    if (t) setLTM(t)

    const r = fundamental.sort((a, b) => a.period.localeCompare(b.period))
    setLatest(r.at(r.length - 1))
  }, [data, fundamental])

  if (!latest || !ltm) {
    return (
      <div>Loading</div>
    )
  }

  return (
    <div className="w-full">
      <ul className="w-full px-2 py-1">
        <MultipleItem
          value={latest.balance_sheet.enterprise_value() / latest.income_statement.revenue}
          value_ltm={ltm.balance_sheet.enterprise_value() / ltm.income_statement.revenue}
          label="EV/S"
        />

        <MultipleItem
          value={latest.balance_sheet.enterprise_value() / latest.income_statement.ebitda()}
          value_ltm={ltm.balance_sheet.enterprise_value() / ltm.income_statement.ebitda()}
          label="EV/EBITDA"
        />

        <MultipleItem
          value={latest.balance_sheet.enterprise_value() / latest.income_statement.ebit()}
          value_ltm={ltm.balance_sheet.enterprise_value() / ltm.income_statement.ebit()}
          label="EV/EBIT"
        />

        <MultipleItem
          value={data.price / latest.income_statement.earning_per_share()}
          value_ltm={data.price / ltm.income_statement.earning_per_share()}
          label="P/E"
        />

        <MultipleItem
          value={data.market_capital / latest.cashflow.free_cashflow()}
          value_ltm={data.market_capital / ltm.cashflow.free_cashflow()}
          label="P/FCF"
        />

        <MultipleItem
          value={data.market_capital / latest.balance_sheet.total_equity}
          value_ltm={data.market_capital / ltm.balance_sheet.total_equity}
          label="P/B"
        />
      </ul>
    </div>
  )
}

export default function Overview({ data, translation, fundamental }: OverviewProps) {
  const [items, setItems] = useState<ListItemProps[]>([])
  const [fundamentals, setFundamental] = useState<FundamentalData[]>([])

  useEffect(() => {
    const i = Object.keys(data).reduce((acc: ListItemProps[], key) => {
      if (key === 'last_price') return acc

      return [...acc, { key: getTranslation(translation.general, key), value: data[key as keyof typeof data] } as ListItemProps]
    }, [])

    setItems(i)
    const d = fundamental.filter(f => f.period.includes('FY') || f.period.includes('LTM'))
    setFundamental(d)
  }, [data, fundamental])

  return (
    <>
      <div className="w-full grid grid-cols-2 gap-4">
        <div className="border border-primary rounded-lg">
          <List id="keystat_overview" title={getTranslation(translation.general, "general_statistic")} items={items} />
        </div>
        <div className="border border-primary rounded-lg px-2 py-1">
          <h1 className="font-bold text-lg">Valuation Multiples</h1>
          <OverviewValuationMultiple data={data} fundamental={fundamental} />
        </div>
      </div>
      <div className="w-full mt-4">
        <h1>{getTranslation(translation.general, "key_financial")}</h1>
        <div className="mt-4">
          <h1>Income Statement </h1>
          <OverviewStatementTable fundamental={fundamentals} keys={['revenue', 'gross_profit', 'ebitda', 'ebit', 'net_income']} type="income_statement" translation={translation} />
        </div>
        <div className="mt-4">
          <h1>Balance Sheet Statement</h1>
          <OverviewStatementTable fundamental={fundamentals} keys={['cash_equivalent', 'current_asset', 'non_current_asset', 'total_assets', 'short_term_debt', 'current_liabilities', 'long_term_debt', 'non_current_liabilities', 'total_liabilities', 'total_equity']} type="balance_sheet" translation={translation} />
        </div>
        <div className="mt-4">
          <h1>Cashflow Statement</h1>
          <OverviewStatementTable fundamental={fundamentals} keys={['net_cash_operating', 'net_cash_investing', 'net_cash_financing', 'change_in_cash', 'free_cashflow']} type="cashflow" translation={translation} />
        </div>
      </div>
    </>
  )
}
