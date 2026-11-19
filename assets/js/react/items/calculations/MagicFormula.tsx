import { MagicFormula } from "../../../calculators";
import { QualityItemProps } from "../../../interface";
import CalculationLayout from "./Layout";

export default function MagicFormulaLayout({ calculation, translation }: QualityItemProps<MagicFormula>) {
  return (
    <CalculationLayout title="magic_formula_title" description="magic_formula_description" calculation={calculation} translation={translation} no_eval>
      <div>TLTA</div>
    </CalculationLayout>
  )
}
