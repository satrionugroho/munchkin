import Input from "../../components/Input";
import { getTranslation } from "../../reducers/utils";

import { CalculationFormProps, CalculationPresentationProps, NumberFormat, PriceEarningGrowthConfig } from "../../../interface";
import { PriceEarningGrowthModel } from "../../../calculators";
import CalculationLayout from "./Layout";
import EvalutaionItem from "./EvaluationItem";
import { useEffect, useRef, useState } from "react";
import { mean, median } from "../../../calculators/utils";

function FormLayout({ calculation, dispatch, translation }: CalculationFormProps) {
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const raw = new FormData(evt.target)
    const mapped = Object.fromEntries(raw.entries())
    const config: PriceEarningGrowthConfig = Object.keys(mapped).reduce((acc: PriceEarningGrowthConfig, curr) => {
      const item = raw.get(curr)
      const key: keyof PriceEarningGrowthConfig = curr as keyof PriceEarningGrowthConfig
      acc[key] = parseFloat(item as string) as number
      return acc
    }, {} as PriceEarningGrowthConfig)

    const calc = calculation.raw
    const result = calc.recalculate(config)

    if (dispatch) dispatch({ type: 'PEG', payload: { raw: calc, result, params: config } })
  }
  return (
    <form onSubmit={handleSubmit}>
      <Input name="historical_growth" label={getTranslation(translation.general, "historical_growth")} type="number" max={calculation.raw.fundamentals.length - 1} min={0} step={1} defaultValue={calculation.raw.historical_growth} />
      <div>
        <button className="btn btn-primary">{getTranslation(translation.general, "calculate")}</button>
      </div>
    </form>
  )
}

export default function PriceEarning(props: CalculationPresentationProps<PriceEarningGrowthModel>) {
  const formRef = useRef<HTMLFormElement>(null)
  const { translation, calculation } = props
  const [ltm, setLtm] = useState<Record<string, string>>({})
  const [rolling, setRolling] = useState<{ mean: number, median: number }>({ mean: 1, median: 1 })
  const [final, setFinal] = useState<{ mean: number, median: number }>({ mean: 1, median: 1 })
  const [type, setType] = useState<string>('normal')

  useEffect(() => {
    if (calculation) {
      const l = calculation.result.input.find((s: any) => s.period === Number.MAX_SAFE_INTEGER || s.period === Number.MIN_SAFE_INTEGER)
      if (l) setLtm(l)

      const med = median(calculation.result.rolling.map((r: any) => r.median))
      const mea = mean(calculation.result.rolling.map((r: any) => r.mean))

      setRolling({ median: med, mean: mea })

      const shares = calculation.raw.outstanding_shares || 1
      const finMea = (mea * calculation.result.evaluation.mean * l.net_income * 100) / shares
      const finMed = (med * calculation.result.evaluation.med * l.net_income * 100) / shares
      setFinal({ mean: finMea, median: finMed })
    }
  }, [calculation])

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (!formRef.current) return

    const f = new FormData(formRef.current)
    const d = Object.fromEntries(f.entries())

    setType(d.formatter as string)
  }

  return (
    <CalculationLayout
      title="peg_title"
      description="peg_description"
      calculation={calculation}
      translation={translation}
      form={<FormLayout {...props} />}
    >
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div className="mt-4">
        <EvalutaionItem label="&nbsp;" value={getTranslation(translation.general, "mean")} secondValue={getTranslation(translation.general, "median")} />
        <EvalutaionItem label={`${getTranslation(translation.general, "net_income")} (LTM)`} secondValue={ltm.net_income} value={ltm.net_income} />
        <EvalutaionItem type="whole" expected="whole" label={getTranslation(translation.general, "outstanding_shares")} secondValue={calculation.raw.outstanding_shares || 1} value={calculation.raw.outstanding_shares || 1} />
        <EvalutaionItem type={calculation.result.types.peg_value as NumberFormat} expected={type} label={getTranslation(translation.general, "peg_value")} value={calculation.result.evaluation.mean} secondValue={calculation.result.evaluation.median} />
        <EvalutaionItem type={calculation.result.types.rolling_value as NumberFormat} expected={type} label={getTranslation(translation.general, "rolling_value")} value={rolling.mean} secondValue={rolling.median} />
        <EvalutaionItem type="currency" expected={type} label={getTranslation(translation.general, "fair_value")} value={final.mean} secondValue={final.median} />
      </div>
    </CalculationLayout>
  )
}
