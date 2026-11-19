import { getTranslation } from "../../reducers/utils";
import { Piotrosky } from "../../../calculators";
import { CalculationSchema, LanguageTranslationSchema, QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";
import { useEffect, useState } from "react";

function getPeriod(period: number): string {
  if (period === Number.MAX_SAFE_INTEGER) return 'LTM'
  if (period === Number.MIN_SAFE_INTEGER) return 'LTM'

  return `${period}FY`
}

function getValue(inputs: Record<string, Record<string, boolean> | number>[], name: string, period: number, key: string): string {
  const input = inputs.find(i => i.period === period)
  if (!input) return 'N/A'

  const span = input[name]
  if (!span) return 'N/A'

  const result = span[key as keyof typeof span]
  if (typeof result === "boolean" && result === false) return '0'
  if (typeof result === "boolean" && result) return '1'

  if (!result) return 'N/A'

  return `${result}`

}

function PiotroskyInput({ calculation, translation }: { calculation: CalculationSchema<Piotrosky>, translation: LanguageTranslationSchema }) {
  const [periods, setPeriod] = useState<number[]>([])
  const [rows, setRows] = useState<Record<string, string[]>>({})
  const [maxWidth, setMaxWidth] = useState<string>('w-1024')

  useEffect(() => {
    const p = calculation.result.input.map((i: any) => i.period)
    if (p) setPeriod(p)

    const r = Object.entries(calculation.result.input[0]).map(([name, values]) => {
      if (name !== 'period') return [name, Object.keys(values as Record<string, any>)]

      return []
    }).filter(([name, _val]) => name)
    const rr = Object.fromEntries(r)
    setRows(rr)

    switch (p.length) {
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

  }, [])

  return (
    <div className="mt-4">
      <div className="w-full flex">
        <div className="flex flex-col w-2/5">
          <div className="w-[300px] flex h-12 items-center font-bold" key='period'>{getTranslation(translation.general, 'period')}</div>
          {Object.entries(rows).map(([name, values]) => (
            <div key={`parent_${name}`} className="w-full">
              <div className="w-[300px] flex h-12 items-center font-bold" key={`title_${name}`}>{getTranslation(translation.general, name)}</div>
              {values.map((v: string) => (
                <div className="w-[300px] flex h-12 items-center font-bold pl-4" key={`title_${name}_${v}`}>{getTranslation(translation.general, v)}</div>
              ))}
            </div>
          ))}
        </div>
        <div className={`flex flex-col overflow-x-scroll ${maxWidth}`}>
          <div className={`flex h-12 items-center ${maxWidth}`} key={`data-period`}>
            {periods.map((p, idx) => (
              <div className={`ml-2 w-[300px] text-center `} key={`cell-period-${idx}`}>{getPeriod(p)}</div>
            ))}
          </div>

          {Object.entries(rows).map(([name, values]) => (
            <div key={`container_${name}`}>
              <div key={`span_value_${name}`} className={`flex h-12 items-center ${maxWidth}`}>
                <div className="w-[300px] flex h-12 items-center font-bold pl-4" key={`span_value_${name}_item`}>&nbsp;</div>
              </div>

              {values.map((v: string) => (
                <div key={`item_value_${v}`} className={`flex h-12 items-center ${maxWidth}`}>
                  {periods.map((p, idx) => (
                    <div className="w-[300px] flex h-12 items-center font-bold pl-4 justify-center" key={`value_${v}_${p}_${idx}`}>{getValue(calculation.result.input, name, p, v)}</div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function PiotroskyLayout({ calculation, translation }: QualityItemProps<Piotrosky>) {
  return (
    <CalculationLayout title="piotrosky_title" description="piotrosky_description" calculation={calculation} translation={translation} no_eval input={<PiotroskyInput calculation={calculation} translation={translation} />}>
      <div>Piotrosky</div>
    </CalculationLayout>
  )
}
