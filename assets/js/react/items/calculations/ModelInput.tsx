import { getTranslation } from "../../reducers/utils";
import { ModelInputProps } from "../../../interface";
import { useEffect, useRef, useState } from "react";
import { currencyFormatter, numberFormatter, percentageFormatter } from "../../../utils";
import Input from "../../components/Input";

const dataPresentation = (data: number | string, presentation: string, expected: string): string => {
  if (expected === 'whole') {
    return `${data}`
  } else if (expected === 'currency') {
    if (presentation === 'full') return currencyFormatter(data as number, {})
    if (presentation === 'whole') return numberFormatter(data as number, {})
    return currencyFormatter(data as number, { notation: 'compact' })
  } else if (expected === 'percentage') {
    return percentageFormatter(data as number, {})
  } else {
    return numberFormatter(data as number, {})
  }

}

const getData = (data: any, key: string, type: string, expected: string) => {
  const val = data[key as keyof typeof data]

  if (Object.keys(data).includes(key)) {
    if (typeof val === 'boolean') {
      return val ? 'TRUE' : 'FALSE'
    }

    if (key === 'period' && val === Number.MAX_SAFE_INTEGER) return 'LTM'

    return dataPresentation(val, type, expected)
  }

  return '-'
}

export default function ModelInput({ translation, data, types }: ModelInputProps) {
  const formRef = useRef<HTMLFormElement>(null)

  const [row, setRow] = useState<string[]>([])
  const [type, setType] = useState<string>('whole')
  const [inputs, setInput] = useState<any[]>([])
  const [maxWidth, setMaxWidth] = useState<string>('w-1024')

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (formRef.current) {
      const d = new FormData(formRef.current)
      const data = Object.fromEntries(d.entries())

      if (data.type && data.type !== '') setType(data.type as string)
    }
  }

  useEffect(() => {
    const r = Object.keys(data[0]).filter(f => f.toLowerCase() !== 'period')
    setRow(r)
    setInput(data)

    switch (data.length) {
      case 20:
        setMaxWidth('w-[4400px]')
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
  }, [data])

  return (
    <div className="w-full px-3 py-2 rounded-lg">
      <div className="flex justify-between items-center mt-2">
        <h1 className="text-lg font-bold">{getTranslation(translation.general, "model_input")}</h1>
        <form onChange={handleChange} ref={formRef}>
          <Input type="select" options={[{ label: 'Normal', value: 'normal' }, { label: 'Full', value: 'full' }, { label: 'Whole', value: 'whole' }]} name="type" />
        </form>
      </div>

      <div className="mt-4 w-full">
        <div className="flex mt-4 w-full">
          <div className="flex flex-col w-1/5">
            <div className="w-[200px] flex h-12 items-center font-bold" key='period'>{getTranslation(translation.general, 'period')}</div>
            {row.map((p, i) => (
              <div className="w-[200px] flex h-12 items-center font-bold" key={i}>{getTranslation(translation.general, p)}</div>
            ))}
          </div>
          <div className={`flex flex-col overflow-x-scroll ${maxWidth}`}>
            <div className={`flex h-12 items-center ${maxWidth}`} key={`data-period`}>
              {inputs.map((d, idx) => (
                <div className={`ml-2 w-[200px] text-center `} key={`cell-period-${idx}`}>{getData(d, 'period', type, 'whole')}</div>
              ))}
            </div>

            {row.map((column, index) => (
              <div className={`flex h-12 items-center ${maxWidth}`} key={`data-${index}`}>
                {inputs.map((d, idx) => (
                  <div className={`ml-2 w-[200px] text-center`} key={`cell-${index}-${idx}`}>{getData(d, column, type, types[column])}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
