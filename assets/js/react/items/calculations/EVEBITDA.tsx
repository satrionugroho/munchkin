import { useRef, useState } from "react";
import { EVEBITDA as EVEBITDAModel } from "../../../calculators";
import { CalculationFormProps, CalculationPresentationProps, NumberFormat } from "../../../interface";
import CalculationLayout from "./Layout";
import { getTranslation } from "../../reducers/utils";
import Input from "../../components/Input";
import EvalutaionItem from "./EvaluationItem";

function FormLayout({ calculation, translation }: CalculationFormProps) {
  return (
    <form>
      <Input defaultValue={calculation.raw.outstanding_shares} label={getTranslation(translation.general, "outstanding_shares")} name="outstanding_shares" disabled />
    </form>
  )
}

export default function EVEBITDALayout(props: CalculationPresentationProps<EVEBITDAModel>) {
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
    <CalculationLayout title="evebitda_title" description="evebitda_description" calculation={calculation} translation={translation} form={<FormLayout {...props} />}>
      <div className=" items-center w-full justify-between flex">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <form ref={formRef} onChange={handleChange}>
          <Input name="formatter" type="select" options={[{ label: 'Normal', value: 'whole' }, { label: 'Full', value: 'full' }]} />
        </form>
      </div>
      <div>
        <EvalutaionItem label="&nbsp;" value={getTranslation(translation.general, "mean")} secondValue={getTranslation(translation.general, "median")} />
        <EvalutaionItem type={calculation.result.types.ev_ebitda as NumberFormat} expected={type} label={getTranslation(translation.general, "ev_ebitda")} value={calculation.result.evaluation.mean.ev_ebitda} secondValue={calculation.result.evaluation.median.ev_ebitda} />
        <EvalutaionItem type={calculation.result.types.ebit as NumberFormat} expected={type} label={getTranslation(translation.general, "ebitda")} value={calculation.result.evaluation.mean.ebitda} secondValue={calculation.result.evaluation.median.ebitda} bordered />
        <EvalutaionItem type={calculation.result.types.enterprise_value as NumberFormat} expected={type} label={getTranslation(translation.general, "enterprise_value")} value={calculation.result.evaluation.mean.enterprise_value} secondValue={calculation.result.evaluation.median.enterprise_value} />
        <EvalutaionItem type={calculation.result.types.debt as NumberFormat} expected={type} label={getTranslation(translation.general, "debt")} value={calculation.result.evaluation.mean.debt} secondValue={calculation.result.evaluation.median.debt} />
        <EvalutaionItem type={calculation.result.types.cash_sti as NumberFormat} expected={type} label={getTranslation(translation.general, "cash_sti")} value={calculation.result.evaluation.mean.cash_sti} secondValue={calculation.result.evaluation.median.cash_sti} />
        <EvalutaionItem type={calculation.result.types.minority_interest as NumberFormat} expected={type} label={getTranslation(translation.general, "minority_interest")} value={calculation.result.evaluation.mean.minority_interest} secondValue={calculation.result.evaluation.median.minority_interest} bordered />
        <EvalutaionItem type={calculation.result.types.equity_value as NumberFormat} expected={type} label={getTranslation(translation.general, "equity_value")} value={calculation.result.evaluation.mean.equity_value} secondValue={calculation.result.evaluation.median.equity_value} />
        <EvalutaionItem type={calculation.result.types.outstanding_shares as NumberFormat} expected={type} label={getTranslation(translation.general, "outstanding_shares")} value={calculation.result.evaluation.mean.outstanding_shares || 1} secondValue={calculation.result.evaluation.median.outstanding_shares || 1} />
        <EvalutaionItem type={calculation.result.types.fair_value as NumberFormat} expected={type} label={getTranslation(translation.general, "fair_value")} value={calculation.result.evaluation.mean.fair_value} secondValue={calculation.result.evaluation.median.fair_value} />
      </div>
    </CalculationLayout>
  )
}
