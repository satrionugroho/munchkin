import Input from "../../components/Input";
import { getTranslation } from "../../reducers/utils";
import { CalculationFormProps, CalculationPresentationProps, DividendDiscountedModelConfig, NumberFormat } from "../../../interface";
import { DividendDiscountedModel } from "../../../calculators";
import EvalutaionItem from "./EvaluationItem";
import CalculationLayout from "./Layout";
import { useRef, useState } from "react";

function FormLayout({ translation, calculation, dispatch }: CalculationFormProps) {
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const raw = new FormData(evt.target)
    const mapped = Object.fromEntries(raw.entries())
    const config: DividendDiscountedModelConfig = Object.keys(mapped).reduce((acc: DividendDiscountedModelConfig, curr) => {
      const item = raw.get(curr)
      const key: keyof DividendDiscountedModelConfig = curr as keyof DividendDiscountedModelConfig
      acc[key] = parseFloat(item as string) as number
      return acc
    }, {} as DividendDiscountedModelConfig)

    const calc = calculation.raw
    const result = calc.recalculate(config)

    if (dispatch) dispatch({ type: 'DDM', payload: { raw: calc, result, params: config } })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input name="growth_rate" label={getTranslation(translation.general, "growth_rate")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.growth_rate} />
      <Input name="decay_rate" label={getTranslation(translation.general, "decay_rate")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.decay_rate} />
      <Input name="sustainable_growth_rate" label={getTranslation(translation.general, "sustainable_growth_rate")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.sustainable_growth_rate} />
      <Input name="cost_of_equity" label={getTranslation(translation.general, "cost_of_equity")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.cost_of_equity} />
      <div>
        <button className="btn btn-primary">{getTranslation(translation.general, "calculate")}</button>
      </div>
    </form>
  )

}

export default function DividendDiscounted({ translation, calculation, dispatch }: CalculationPresentationProps<DividendDiscountedModel>) {
  const formRef = useRef<HTMLFormElement>(null)
  const [type, setType] = useState<string>('whole')

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (!formRef.current) return

    const f = new FormData(formRef.current)
    const d = Object.fromEntries(f.entries())

    setType(d.formatter as string)
  }

  return (
    <CalculationLayout title="ddm_title" description="ddm_description" calculation={calculation} translation={translation} form={<FormLayout translation={translation} calculation={calculation} dispatch={dispatch} />}>
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div className="mt-4">
        <EvalutaionItem expected={type} type={calculation.result.types.sum_pv as NumberFormat} label={getTranslation(translation.general, "sum_pv")} value={calculation.result.evaluation.sum_pv} />
        <EvalutaionItem expected={type} type={calculation.result.types.terminal_value as NumberFormat} label={getTranslation(translation.general, "terminal_value")} value={calculation.result.evaluation.terminal_value} />
        <div>&nbsp;</div>
        <EvalutaionItem expected={type as NumberFormat} label={getTranslation(translation.general, "fair_value")} type={calculation.result.types.fair_value as NumberFormat} value={calculation.result.evaluation.fair_value} />
      </div>
    </CalculationLayout>
  )
}
