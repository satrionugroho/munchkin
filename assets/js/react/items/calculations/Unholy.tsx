import { UnholyTrinity } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function UnholyLayout({ calculation, translation }: QualityItemProps<UnholyTrinity>) {
  return (
    <CalculationLayout title="unholy_title" description="unholy_description" calculation={calculation} translation={translation} no_eval>
      <div>Unholy</div>
    </CalculationLayout>
  )
}
