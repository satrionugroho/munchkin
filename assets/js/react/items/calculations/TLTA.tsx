import { LiabilitiesAssets } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function TLTALayout({ calculation, translation }: QualityItemProps<LiabilitiesAssets>) {
  return (
    <CalculationLayout title="tlta_title" description="tlta_description" calculation={calculation} translation={translation} no_eval>
      <div>TLTA</div>
    </CalculationLayout>
  )
}
