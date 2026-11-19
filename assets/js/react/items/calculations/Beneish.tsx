import { Beneish } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function BeneishLayout({ calculation, translation }: QualityItemProps<Beneish>) {
  return (
    <CalculationLayout title="beneish_title" description="beneish_description" calculation={calculation} translation={translation} no_eval>
      <div>Beneish</div>
    </CalculationLayout>
  )
}
