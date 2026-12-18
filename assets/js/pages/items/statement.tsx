
import { useEffect, useState } from "react";
import numeral from 'numeral';

import { BalanceSheet, Cashflow, FundamentalData, IncomeStatement } from "../../models";
import { KeyVal, LanguageTranslationSchema, TabItemProps } from "../../interface";

import Tab from "../../components/Tab";
import Input from "../../components/Input";
import { getTranslation } from "../../utils";
import { useBoundStore } from "../../stores";

const filterData = (type: string, data: Array<FundamentalData>, setDisplay: (d: any) => void) => {
  if (!data) {
    setDisplay([])
    return
  }

  if (type === 'year') {
    const temp = data.filter((stmt: any) => stmt.period.includes('FY')).sort((a, b) => b.period.localeCompare(a.period)).slice(0, 9)
    setDisplay(temp)
    return
  }

  const temp = data.filter((stmt: any) => stmt.period.includes('Q')).sort((a, b) => b.period.localeCompare(a.period)).slice(0, 9)
  setDisplay(temp)
  return

}

const setActiveColumns = (active: string, columns: LanguageTranslationSchema, setCols: (d: Array<KeyVal>) => void) => {
  const ty: string = active === 'balance_sheet' ? 'bs' : active === 'income_statement' ? 'is' : 'cf'

  const cols = columns.categorize.filter(c => c.type && c.type === ty).map(c => {
    return {
      key: c.key,
      label: c.label,
      id: c.id
    }
  })
  setCols(cols)
}

const formatNumber = (num: number, format: string) => {
  if (format === 'full') {
    return numeral(num).format('Rp 0,0[.]00')
  }

  return numeral(num).format('Rp 0 a').toUpperCase()
}

function getCertainBalanceSheetData<K extends keyof BalanceSheet>(data: BalanceSheet, key: K): number {
  return data[key] as number
}

function getCertainIncomeStatementData<K extends keyof IncomeStatement>(data: IncomeStatement, key: K): number {
  return data[key] as number
}

function getCertainCashflowData<K extends keyof Cashflow>(data: Cashflow, key: K): number {
  return data[key] as number
}

const getSpecificData = (fundamental: FundamentalData, active: string, key: string, format: string): string | number => {
  let num: number

  if (active === 'balance_sheet') {
    num = getCertainBalanceSheetData(fundamental.balance_sheet, key as keyof BalanceSheet)
  } else if (active === 'income_statement') {
    num = getCertainIncomeStatementData(fundamental.income_statement, key as keyof IncomeStatement)
  } else {
    num = getCertainCashflowData(fundamental.cashflow, key as keyof Cashflow)
  }

  return formatNumber(num, format)
}

export default function Statements() {
  const translation = useBoundStore((state) => state.language)
  const data = useBoundStore((state) => state.fundamentals)

  const [active, setActive] = useState<string>('balance_sheet')
  const [type, setType] = useState<string>('year')
  const [curr, setCurr] = useState<string>('default')
  const [displayed, setDisplay] = useState<Array<FundamentalData>>([])
  const [cols, setCols] = useState<KeyVal[]>([])
  const [tabItems, setTabItem] = useState<TabItemProps[]>([])

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    const value: string = evt.target.value
    switch (evt.target.name) {
      case 'statement_type':
        setType(value)
        break;

      case 'currency_type':
        setCurr(value)
        break;

      default:
        break;
    }
  }

  const handleClick = (id: string) => {
    setActive(id)
  }

  const tabs = ['balance_sheet', 'income_statement', 'cashflow']

  useEffect(() => {
    filterData(type, data, setDisplay)
    setActiveColumns(active, translation, setCols)

    if (tabItems.length === 0) {
      const tI: TabItemProps[] = tabs.map(t => {
        return {
          id: t,
          name: getTranslation(translation.general, t),
          color: 'info'
        } as TabItemProps
      })
      setTabItem(tI)
    }

  }, [active, type, curr])

  return (
    <div className="w-full">
      <h1>{getTranslation(translation.general, "statements")}</h1>

      <div className="flex w-full items-center justify-between mt-4">
        <Tab id="fundamental_statements" items={tabItems} onClick={handleClick} active={active}>
          <div className="bg-base-200 px-2 py-4">
            <form className="flex" onChange={handleChange}>
              <div className="mr-4">
                <Input type="select" name="statement_type" label="Statement Type" defaultValue={type} options={[
                  { value: 'quarter', label: getTranslation(translation.general, "quarterly") },
                  { value: 'year', label: getTranslation(translation.general, "yearly") },
                ]} />
              </div>

              <Input type="select" name="currency_type" label="Currency Type" defaultValue={curr} options={[
                { value: 'default', label: getTranslation(translation.general, "currency_default") },
                { value: 'full', label: getTranslation(translation.general, "currency_full") },
              ]} />
            </form>

            <div className="flex mt-4 w-full">
              <div className="flex flex-col w-1/5">
                <div className="h-12">&nbsp;</div>
                {cols.map((column) => (
                  <div className="w-[210px] h-12 font-bold" key={column.key}>{column.label}</div>
                ))}
              </div>
              <div className="flex flex-col overflow-x-scroll w-[2000px]">
                <div className="flex h-12 items-center w-[2000px]">
                  {displayed.map((d, index) => (
                    <span className="ml-2 font-bold text-center w-[200px]" key={index}>{d.period}</span>
                  ))}
                </div>
                {cols.map((column) => (
                  <div className="flex h-12 items-center w-[2000px]" key={`data-${column.key}`}>
                    {displayed.map((d, index) => (
                      <div className="ml-2 w-[200px] text-center" key={`${column.key}-${index}`}>{getSpecificData(d, active, column.key, curr)}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Tab>
      </div>
    </div>
  )
}
