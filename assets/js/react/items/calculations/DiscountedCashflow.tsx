import React, { useEffect, useRef, useState } from "react";

import { CalculationFormProps, CalculationPresentationProps, DiscountedCashflowConfig, NumberFormat, OptionProps } from "../../../interface";
import { DiscountedCashflowModel } from "../../../calculators";
import Input from "../../components/Input";
import EvalutaionItem from "./EvaluationItem";
import Loading from "../../components/Loading";
import { getTranslation } from "../../reducers/utils";
import CalculationLayout from "./Layout";

interface FormLayoutProps extends CalculationFormProps {
  cashflow_options: OptionProps[];
}

function FormLayout({ translation, calculation, cashflow_options, dispatch }: FormLayoutProps) {
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const raw = new FormData(evt.target)
    const mapped = Object.fromEntries(raw.entries())
    const config: DiscountedCashflowConfig = Object.keys(mapped).reduce((acc: DiscountedCashflowConfig, curr) => {
      const item = raw.get(curr)
      const key: keyof DiscountedCashflowConfig = curr as keyof DiscountedCashflowConfig

      if (key === 'cashflow_type') {
        acc[key] = item as string
      } else {
        acc[key] = parseFloat(item as string) as number
      }
      return acc
    }, {} as DiscountedCashflowConfig)

    const calc = calculation.raw
    const result = calc.recalculate(config)

    if (dispatch) dispatch({ type: 'DCF', payload: { raw: calc, result, params: config } })
  }
  return (
    <form onSubmit={handleSubmit}>
      <Input name="cashflow_type" label={getTranslation(translation.general, "cashflow_type")} type="select" options={cashflow_options} />
      <Input name="growth_rate" label={getTranslation(translation.general, "growth_rate")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.growth_rate} />
      <Input name="decay_rate" label={getTranslation(translation.general, "decay_rate")} type="number" step={0.01} min={0} max={1} defaultValue={calculation.raw.decay_rate} />
      <Input name="sustainable_growth_rate" label={getTranslation(translation.general, "sustainable_growth_rate")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.sustainable_growth_rate} />
      <Input name="cost_of_equity" label={getTranslation(translation.general, "cost_of_equity")} type="number" max={1} min={0} step={0.01} defaultValue={calculation.raw.cost_of_equity} />
      <div>
        <button className="btn btn-primary">Calculate</button>
      </div>
    </form>
  )
}

export default function DiscountedCashflow({ calculation, translation, dispatch }: CalculationPresentationProps<DiscountedCashflowModel>) {
  const formRef = useRef<HTMLFormElement>(null)
  const [cashflow_options, setOpts] = useState<OptionProps[]>([])
  const [type, setType] = useState<string>('whole')

  useEffect(() => {
    const options = ['free_cashflow', 'operating_cashflow', 'cashflow_to_firm'].map((value) => {
      return {
        value,
        label: getTranslation(translation.general, value)
      }
    })
    setOpts(options)

  }, [translation])

  const handleChange = (evt: React.ChangeEvent<HTMLFormElement>) => {
    evt.preventDefault()

    if (!formRef.current) return

    const f = new FormData(formRef.current)
    const d = Object.fromEntries(f.entries())

    setType(d.formatter as string)
  }


  if (!calculation) return (
    <div>Calculating</div>
  )

  if (!translation) return (
    <Loading />
  )

  return (
    <CalculationLayout title="dcf_title" description="dcf_description" calculation={calculation} translation={translation} form={<FormLayout dispatch={dispatch} cashflow_options={cashflow_options} translation={translation} calculation={calculation} />}>
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div className="mt-4">
        <EvalutaionItem expected={type} label={getTranslation(translation.general, "sum_pv")} value={calculation.result.evaluation.sum_pv} type={calculation.result.types.sum_pv as NumberFormat} />
        <EvalutaionItem expected={type} label={getTranslation(translation.general, "terminal_value")} value={calculation.result.evaluation.terminal_value} bordered type={calculation.result.types.terminal_value as NumberFormat} />
        <EvalutaionItem expected={type} label={getTranslation(translation.general, "enterprise_value")} value={calculation.result.evaluation.enterprise_value} type={calculation.result.types.enterprise_value as NumberFormat} />
        <div>&nbsp;</div>
        <EvalutaionItem expected={type} label={`(+) ${getTranslation(translation.general, "cash_sti")}`} value={calculation.result.evaluation.cash_sti} type={calculation.result.types.cash_sti as NumberFormat} />
        <EvalutaionItem expected={type} label={`(-) ${getTranslation(translation.general, "debt")}`} value={calculation.result.evaluation.debt} type={calculation.result.types.debt as NumberFormat} />
        <EvalutaionItem expected={type} label={`(-) ${getTranslation(translation.general, "non_controlling_interest")}`} value={calculation.result.evaluation.minority_interest} bordered type={calculation.result.types.minority_interest as NumberFormat} />
        <EvalutaionItem expected={type} label={getTranslation(translation.general, "equity_value")} value={calculation.result.evaluation.equity_value} type={calculation.result.types.equity_value as NumberFormat} />
        <div>&nbsp;</div>
        <EvalutaionItem label={getTranslation(translation.general, "outstanding_shares")} value={calculation.result.evaluation.outstanding_shares} bordered type={calculation.result.types.outstanding_shares as NumberFormat} />
        <div>&nbsp;</div>
        <EvalutaionItem expected={type} label={getTranslation(translation.general, "fair_value")} value={calculation.result.evaluation.fair_value} type={calculation.result.types.fair_value as NumberFormat} />
      </div>
    </CalculationLayout>
  )
}
