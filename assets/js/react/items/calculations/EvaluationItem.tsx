import { valuePresentation } from "../../../utils"
import { EvaluationItemPpops } from "../../../interface"

export default function EvalutaionItem({ label, value, secondValue, expected, type = 'currency', bordered = false }: EvaluationItemPpops) {
  if (typeof secondValue === 'number' || typeof secondValue === 'string') return (
    <div className={`w-full flex px-2 py-1 ${bordered ? 'border-b border-primary' : ''}`}>
      <div className="w-1/3 mr-2">{label}</div>
      <div className="w-2/3 grid grid-cols-2 gap-2 text-right">
        <div className="">{valuePresentation(value, type, expected as string)}</div>
        <div className="">{valuePresentation(secondValue, type, expected as string)}</div>
      </div>
    </div>
  )

  return (
    <div className={`w-full flex px-2 py-1 ${bordered ? 'border-b border-primary' : ''}`}>
      <div className="w-1/3 mr-2">{label}</div>
      <div className="w-2/3 text-right">{valuePresentation(value, type, expected as string)}</div>
    </div>
  )
}
