import { useEffect, useState } from "react";
import Collapsible from "../../components/Collapsible";
import { RawDataItemProps } from "../../../interface";
import { getTranslation } from "../../reducers/utils";
import { numberFormatter } from "../../../utils";

const getData = (data: Array<Record<string, any>>, i: number, column: string): string => {
  if (data.length < i) return ''
  const temp = data[i] as Record<string, any>

  if (!temp) return ''

  const keys = Object.keys(temp)
  if (keys.includes(column)) {
    const val = temp[column]
    if (typeof val === 'boolean') {
      return val ? 'TRUE' : 'FALSE'
    }
    return numberFormatter(val, { maximumFractionDigits: 0 })
  }

  return ''
}

export default function RawData({ data, translation }: RawDataItemProps) {
  const [row, setRow] = useState<Array<string>>([])
  const [period, setPeriod] = useState<Array<string>>([])


  useEffect(() => {
    const p = data.map((d) => {
      if (typeof d.period === 'string') return d.period.replace('FY', '')
      if (d.period === Number.MAX_SAFE_INTEGER) return 'LTM'

      return `${d.period}`
    })
    setPeriod(p)

    const r = data.map((d) => Object.keys(d).filter((k) => k !== 'period')).flat()
    const rs = Array.from(new Set(r))
    setRow(rs)
  }, [data])

  return (
    <Collapsible title="RAW Data">
      <div className="flex mt-4 w-full">
        <div className="flex flex-col items-center w-1/5">
          <div className="w-[210px] h-12 items-center flex font-bold" key="raw_period">{getTranslation(translation.general, "period")}</div>
          {row.map((p, i) => (
            <div className="w-[210px] h-12 font-bold items-center flex" key={i}>{getTranslation(translation.general, p)}</div>
          ))}
        </div>
        <div className="flex flex-col overflow-x-scroll w-[2000px]">
          <div className="flex h-12 items-center w-[2000px]">
            {period.map((d, index) => (
              <span className="ml-2 font-bold text-center w-[200px]" key={index}>{d}</span>
            ))}
          </div>
          {row.map((column, index) => (
            <div className="flex h-12 items-center w-[2000px]" key={`data-${index}`}>
              {period.map((_d, idx) => (
                <div className="ml-2 w-[200px] text-center" key={`cell-${index}-${idx}`}>{getData(data, idx, column)}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Collapsible>
  )
}
