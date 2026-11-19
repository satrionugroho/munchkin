import { BSAccrual } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function BSAccrualLayout({ calculation, translation }: QualityItemProps<BSAccrual>) {
  return (
    <CalculationLayout title="bs_accrual_title" description="bs_accrual_description" calculation={calculation} translation={translation} no_eval>
      <div>BSA</div>
    </CalculationLayout>
  )
}
