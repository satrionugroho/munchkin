import { useEffect, useState } from "react";
import { AvailableCalculation, CalculationData, LanguageTranslationSchema } from "../../interface";
import availableCalculations from "../../calculators";
import { getTranslation, mean, median, numberFormatter, percentageFormatter } from "../../utils";

function getValues(data: Record<string, number>[]): number[] {
  return data.map(d => {
    if (d.score) return d.score as number
    if (d.yield) return d.yield as number
    if (d.earning_yield) return d.earning_yield as number
    if (d.return_on_capital) return d.return_on_capital as number
    return 0.0
  })
}

function valueFormatter(num: number, type: string): string {
  switch (type) {
    case 'dupont':
    case 'bs_accrual':
    case 'cf_accrual':
    case 'sloan':
    case 'yield':
    case 'earning_yield':
      return percentageFormatter(num, {})
    default:
      return numberFormatter(num, { maximumFractionDigits: 2 })
  }
}

function getValue(data: Record<string, any>[], type: string, key: string): string {
  if (key === 'mean') {
    const n = getValues(data)
    const r = mean(n)
    return valueFormatter(r, type)
  }
  if (key === 'median') {
    const n = getValues(data)
    const r = median(n)
    return valueFormatter(r, type)
  }

  const period = Number.parseInt(key)
  const item = data.find(d => d.period === period)
  if (item && item.score) return valueFormatter(item.score, type)
  if (item && item.yield) return valueFormatter(item.yield, type)
  if (item && item.earning_yield) return valueFormatter(item.earning_yield, type)
  return '0.0'
}

export default function QualityOverview({ calculation, translation }: { calculation: CalculationData, translation: LanguageTranslationSchema }) {
  const [items, setItems] = useState<Record<string, any>>([])
  const [cols, setCol] = useState<string[]>([])

  useEffect(() => {
    const y = (new Date()).getFullYear() - 1
    const activeItems = availableCalculations.filter((a: AvailableCalculation) => a.type === 'qualitative').reduce((res: Record<string, any>, a: AvailableCalculation) => {
      res[a.key] = calculation[a.key as keyof typeof calculation]
      return res
    }, {})
    const c = Array.from({ length: 10 }, (_, i) => `${y - i}`)

    setItems(activeItems)
    setCol(['mean', 'median', ...c])
  }, [])

  return (
    <div className="w-full flex">
      <div className="w-1/5 flex flex-col">
        <div className="w-[200px] px-2 py-2 font-bold" key="label_name">{getTranslation(translation.general, `quality_model_abbr`)}</div>
        {Object.keys(items).map(i => (
          <div className="w-[200px] px-2 py-2 font-bold" key={`label_${i}`}>{getTranslation(translation.general, `${i}_abbr`)}</div>
        ))}
      </div>
      <div className="overflow-x-scroll">
        <div className="flex w-[1800px]" key={`value_label`}>
          {cols.map(c => (
            <div className="w-[150px] px-2 py-2 text-center capitalize font-bold" key={`value_label_${c}`}>{c}</div>
          ))}
        </div>

        {Object.entries(items).map(([key, val]) => (
          <div className="w-[1800px] flex" key={`value_${key}`}>
            {cols.map(c => (
              <div className="w-[150px] px-2 py-2 text-center" key={`value_${key}_${c}`}>{getValue(val.result.score, key, c)}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
