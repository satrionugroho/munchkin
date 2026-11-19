import { ShareholderYield } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function ShareholderLayout({ calculation, translation }: QualityItemProps<ShareholderYield>) {
  return (
    <CalculationLayout title="shareholder_yield_title" description="shareholder_yield_description" calculation={calculation} translation={translation} no_eval>
      <div>Shareholder</div>
    </CalculationLayout>
  )
}
