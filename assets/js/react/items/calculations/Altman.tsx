import { Altman } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function AltmanLayout({ calculation, translation }: QualityItemProps<Altman>) {
  return (
    <CalculationLayout title="altman_title" description="altman_description" calculation={calculation} translation={translation} no_eval>
      <div>Altman</div>
    </CalculationLayout>
  )
}
