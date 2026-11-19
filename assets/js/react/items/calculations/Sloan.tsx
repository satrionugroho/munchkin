import { SloanRatio } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function SloanLayout({ calculation, translation }: QualityItemProps<SloanRatio>) {
  return (
    <CalculationLayout title="sloan_title" description="sloan_description" calculation={calculation} translation={translation} no_eval>
      <div>SloanRatio</div>
    </CalculationLayout>
  )
}
