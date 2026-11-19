import { getTranslation } from "../../reducers/utils";
import { CalculationPresentationLayoutProps } from "../../../interface";
import Rolling from "./Rolling";
import RawData from "./RawData";
import ModelScore from "./Score";
import ModelInput from "./ModelInput";

export default function CalculationLayout<T>({ translation, title, description, children, form, calculation, score, input, no_eval = false }: CalculationPresentationLayoutProps<T>) {
  return (
    <div className="w-full">
      <div className="w-full flex flex-col">
        <h1 className="font-bold text-lg">{getTranslation(translation.general, title)}</h1>
        <span>{getTranslation(translation.general, description)}</span>
      </div>
      <main className="w-full">
        {!no_eval && (
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="flex flex-col border border-primary rounded-md px-2 py-1">
              {children}
            </div>
            <div className="border border-primary rounded-md px-2 py-2">
              {form && (
                form
              ) || (<div>&nbsp;</div>)}
            </div>
          </div>
        )}

        {calculation.result.score && score && (
          score
        ) || (
            <div className="mt-4">
              <ModelScore data={calculation.result.score} translation={translation} types={calculation.result.types} />
            </div>
          )}

        {calculation.result.input && input && (
          input
        ) || (
            <div className="mt-4">
              <ModelInput data={calculation.result.input} translation={translation} types={calculation.result.types} />
            </div>
          )}

        {calculation.result.rolling && (
          <div className="mt-4">
            <Rolling data={calculation.result.rolling} translation={translation} type="Dividend" />
          </div>
        )}

        <div className="mt-4">
          <RawData data={calculation.result.raw} translation={translation} />
        </div>
      </main>
    </div>
  )
}
