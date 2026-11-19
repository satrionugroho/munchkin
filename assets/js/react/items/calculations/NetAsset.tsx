import { CalculationFormProps, CalculationPresentationProps } from "../../../interface";
import { NetCurrentAssetValue as NetAssetModel } from "../../../calculators";
import CalculationLayout from "./Layout";
import { getTranslation } from "../../reducers/utils";
import Input from "../../components/Input";
import EvalutaionItem from "./EvaluationItem";

function FormLayout({ calculation, translation }: CalculationFormProps) {
  return (
    <form>
      <Input defaultValue={calculation.raw.outstanding_shares} disabled label={getTranslation(translation.general, "outstanding_shares")} name="outstanding_shares" />
    </form>
  )
}

export default function NetAssetLayout(props: CalculationPresentationProps<NetAssetModel>) {
  const { calculation, translation } = props

  return (
    <CalculationLayout title="ncav_title" description="ncav_description" calculation={calculation} translation={translation} form={<FormLayout {...props} />}>
      <div className="w-full flex flex-col">
        <h1>{getTranslation(translation.general, "evaluation")}</h1>
        <div className="mt-4">
          <EvalutaionItem label={getTranslation(translation.general, "fair_value")} value={calculation.result.evaluation.fair_value} />
        </div>
      </div>
    </CalculationLayout>
  )
}
