import Input from "../../components/Input";

import { CalculationFormProps, CalculationPresentationProps, EarningPowerValueConfig, NumberFormat } from "../../../interface";
import { EarningPowerValueModel } from "../../../calculators";
import { getTranslation } from "../../reducers/utils";
import EvalutaionItem from "./EvaluationItem";
import CalculationLayout from "./Layout";
import { useRef, useState } from "react";

function FormLayout({ translation, calculation, dispatch }: CalculationFormProps) {
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const raw = new FormData(evt.target)
    const mapped = Object.fromEntries(raw.entries())
    const config: EarningPowerValueConfig = Object.keys(mapped).reduce((acc: EarningPowerValueConfig, curr) => {
      const item = raw.get(curr)
      const key: keyof EarningPowerValueConfig = curr as keyof EarningPowerValueConfig

      acc[key] = parseFloat(item as string) as number
      return acc
    }, {} as EarningPowerValueConfig)

    const calc = calculation.raw
    const result = calc.recalculate(config)

    if (dispatch) dispatch({ type: 'EPV', payload: { raw: calc, result, params: config } })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input name="capex_maintenance" label={getTranslation(translation.general, "capex_maintenance")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.capex_maintenance} />
      <Input name="cash_of_operation" label={getTranslation(translation.general, "cash_of_operation")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.cash_of_operation} />
      <Input name="cost_of_equity" label={getTranslation(translation.general, "cost_of_equity")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.cost_of_equity} />
      <Input name="average_depreciation_and_amortization_equity" label={getTranslation(translation.general, "average_depreciation_and_amortization")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.average_depreciation_and_amortization} />
      <Input name="average_general_administration" label={getTranslation(translation.general, "average_general_administration")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.average_general_administration} />
      <Input name="average_research_and_development" label={getTranslation(translation.general, "average_research_and_development")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.average_research_and_development} />
      <Input name="goodwill_reproduction_value" label={getTranslation(translation.general, "goodwill_reproduction_value")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.goodwill_reproduction_value} />
      <Input name="research_development_value" label={getTranslation(translation.general, "research_development_value")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.research_development_value} />
      <Input name="non_interest_value" label={getTranslation(translation.general, "non_interest_value")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.non_interest_value} />
      <div>
        <button className="btn btn-primary">Calculate</button>
      </div>
    </form>
  )
}

export default function EarningPower(props: CalculationPresentationProps<EarningPowerValueModel>) {
  const { translation, calculation } = props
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
    <CalculationLayout title="epv_title" description="epv_description" calculation={calculation} translation={translation} form={<FormLayout {...props} />}>
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div className="mt-4">
        <EvalutaionItem type={calculation.result.types.asset as NumberFormat} expected={type} label={getTranslation(translation.general, "epv_value_on_asset")} value={calculation.result.evaluation.asset} />
        <EvalutaionItem type={calculation.result.types.income as NumberFormat} expected={type} label={getTranslation(translation.general, "epv_value_on_income")} value={calculation.result.evaluation.income} />
      </div>
    </CalculationLayout>
  )
}
