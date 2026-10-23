import { getTranslation } from "../../reducers/utils";
import { BenjaminGrahamModel } from "../../../calculators";
import { BenjaminGrahamModelConfig, CalculationFormProps, CalculationPresentationProps, NumberFormat } from "../../../interface";
import EvalutaionItem from "./EvaluationItem";
import Input from "../../components/Input";
import CalculationLayout from "./Layout";
import { useRef, useState } from "react";

function FormLayout({ translation, calculation, dispatch }: CalculationFormProps) {
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const raw = new FormData(evt.target)
    const mapped = Object.fromEntries(raw.entries())
    const config: BenjaminGrahamModelConfig = Object.keys(mapped).reduce((acc: BenjaminGrahamModelConfig, curr) => {
      const item = raw.get(curr)
      const key: keyof BenjaminGrahamModelConfig = curr as keyof BenjaminGrahamModelConfig
      acc[key] = parseFloat(item as string) as number
      return acc
    }, {} as BenjaminGrahamModelConfig)

    const calc = calculation.raw
    const result = calc.recalculate(config)

    if (dispatch) dispatch({ type: 'BGF', payload: { raw: calc, result, params: config } })
  }
  return (
    <form onSubmit={handleSubmit}>
      <Input name="growth_rate" label={getTranslation(translation.general, "growth_rate")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.growth_rate} />
      <Input name="stock_growth" label={getTranslation(translation.general, "stock_growth")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.stock_growth} />
      <Input name="growth_multiplier" label={getTranslation(translation.general, "growth_multiplier")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.growth_multiplier} />
      <Input name="minimum_rate_return" label={getTranslation(translation.general, "minimum_rate_return")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.minimum_rate_return} />
      <Input name="corporate_bond_rate" label={getTranslation(translation.general, "corporate_bond_rate")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.corporate_bond_rate} />
      <Input name="period" label={getTranslation(translation.general, "period")} type="number" max={10} min={0} step={1} defaultValue={calculation.raw.period} />
      <div>
        <button className="btn btn-primary">{getTranslation(translation.general, "calculate")}</button>
      </div>
    </form>
  )
}

export default function BenjaminGrahamLayout(props: CalculationPresentationProps<BenjaminGrahamModel>) {
  const { translation, calculation } = props
  const formRef = useRef<HTMLFormElement>(null)
  const [type, setType] = useState<string>('normal')

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (!formRef.current) return

    const f = new FormData(formRef.current)
    const d = Object.fromEntries(f.entries())

    setType(d.formatter as string)
  }

  return (
    <CalculationLayout title="bgf_title" description="bgf_description" calculation={calculation} translation={translation} form={<FormLayout {...props} />}>
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div className="mt-4">
        <EvalutaionItem type={calculation.result.types.diluted_eps as NumberFormat} expected={type} label={getTranslation(translation.general, "fully_diluted_eps")} value={calculation.result.evaluation.diluted_eps} />
        <div>&nbsp;</div>
        <EvalutaionItem type={calculation.result.types.stock_growth as NumberFormat} expected={type} label={getTranslation(translation.general, "pe_stock_growth")} value={calculation.result.evaluation.stock_growth} />
        <EvalutaionItem type={calculation.result.types.growth_pe as NumberFormat} expected={type} label={getTranslation(translation.general, "growth_pe")} value={calculation.result.evaluation.growth_pe} bordered />
        <div>&nbsp;</div>
        <EvalutaionItem type={calculation.result.types.total_pe as NumberFormat} expected={type} label={getTranslation(translation.general, "total_pe")} value={calculation.result.evaluation.total_pe} />
        <div>&nbsp;</div>
        <EvalutaionItem type={calculation.result.types.yield_adj as NumberFormat} expected={type} label={getTranslation(translation.general, "yield_adjustment")} value={calculation.result.evaluation.yield_adj} bordered />
        <div>&nbsp;</div>
        <EvalutaionItem type={calculation.result.types.fair_value as NumberFormat} expected={type} label={getTranslation(translation.general, "fair_value")} value={calculation.result.evaluation.fair_value} />
      </div>
    </CalculationLayout>
  )
}
