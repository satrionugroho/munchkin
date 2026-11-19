import { CFAccrual } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function CFAccrualLayout({ calculation, translation }: QualityItemProps<CFAccrual>) {
  return (
    <CalculationLayout title="cf_accrual_title" description="cf_accrual_description" calculation={calculation} translation={translation} no_eval>
      <div>BSA</div>
    </CalculationLayout>
  )
}
