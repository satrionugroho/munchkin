import React, { useEffect, useRef, useState } from "react"
import { DiscountedCashflowModelScore, ModelScoreProps } from "../../../interface"
import { getTranslation } from "../../reducers/utils"
import Input from "../../components/Input"
import { getData } from "../../../utils"

export default function ModelScore({ data, translation, types }: ModelScoreProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [cy, setCY] = useState<number>(1)
  const [row, setRow] = useState<string[]>([])
  const [inputs, setInput] = useState<DiscountedCashflowModelScore[]>([])
  const [type, setType] = useState<string>('normal')
  const [t, setTypes] = useState<Record<string, string>>({})
  const [maxWidth, setMaxWidth] = useState<string>('w-[1024px]')

  const decideMaxWidth = (data: any[]) => {
    switch (data.length) {
      case 22:
        setMaxWidth('w-[4400px]')
        break;
      case 21:
        setMaxWidth('w-[4200px]')
        break;
      case 20:
        setMaxWidth('w-[4000px]')
        break;
      case 12:
        setMaxWidth('w-[2400px]')
        break;
      case 11:
        setMaxWidth('w-[2200px]')
        break;
      case 10:
        setMaxWidth('w-[2000px]')
        break;
      default:
        setMaxWidth('w-[1024px]')
    }
  }

  useEffect(() => {
    const y = (new Date).getFullYear()
    setCY(y)

    if (Object.keys(data).includes('data') && !Array.isArray(data)) {
      setInput(data.data)
      setTypes(data.types)
      decideMaxWidth(data.data)
      const r = Object.keys(data.data[0]).filter(f => f.toLowerCase() !== 'period')
      setRow(r)
    } else if (Array.isArray(data)) {
      const r = Object.keys(data[0] as Object).filter(f => f.toLowerCase() !== 'period')
      decideMaxWidth(data)
      setInput(data)
      setTypes(types)
      setRow(r)
    }


  }, [data])

  const getAdditionalClass = (period: number, year: number): string => {
    if (period === Number.MAX_SAFE_INTEGER) return 'bg-success'
    if (period === year) return 'bg-info'
    if (period > year) return 'bg-warning'
    return 'bg-neutral'
  }

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (formRef.current) {
      const d = new FormData(formRef.current)
      const data = Object.fromEntries(d.entries())

      if (data.type && data.type !== '') setType(data.type as string)
    }
  }

  return (
    <div className="w-full px-3 py-2 rounded-lg border border-primary">
      <div className="flex justify-between items-center mt-2">
        <h1 className="text-lg font-bold">{getTranslation(translation.general, "model_score")}</h1>
        <form onChange={handleChange} ref={formRef}>
          <Input type="select" options={[{ label: 'Normal', value: 'normal' }, { label: 'Full', value: 'full' }, { label: 'Whole', value: 'whole' }]} name="type" />
        </form>
      </div>

      <div className="mt-4 w-full">
        <div className="flex mt-4 w-full">
          <div className="flex flex-col w-1/5">
            <div className="w-[200px] items-center flex h-12 font-bold" key='period'>{getTranslation(translation.general, 'period')}</div>
            {row.map((p, i) => (
              <div className="w-[200px] h-12 font-bold items-center flex" key={i}>{getTranslation(translation.general, p)}</div>
            ))}
          </div>
          <div className="flex flex-col overflow-x-scroll w-[4400px]">
            <div className={`flex h-12 items-center ${maxWidth}`} key={`data-period`}>
              {inputs.map((d, idx) => (
                <div className={`ml-2 w-[200px] text-center ${getAdditionalClass(d.period, cy)}`} key={`cell-period-${idx}`}>{getData(d, 'period', type, 'whole')}</div>
              ))}
            </div>

            {row.map((column, index) => (
              <div className={`flex h-12 items-center ${maxWidth}`} key={`data-${index}`}>
                {inputs.map((d, idx) => (
                  <div className={`ml-2 w-[200px] text-center ${getAdditionalClass(d.period, cy)}`} key={`cell-${index}-${idx}`}>{getData(d, column, type, t[column])}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
