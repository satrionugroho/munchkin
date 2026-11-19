import { Dupont } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function DupontLayout({ calculation, translation }: QualityItemProps<Dupont>) {
  return (
    <CalculationLayout title="dupont_title" description="dupont_description" calculation={calculation} translation={translation} no_eval>
      <div>Dupont</div>
    </CalculationLayout>
  )
}
