import { LabelProps } from "../../interface";

export default function Label({ id, text, required = false }: LabelProps) {
  return (
    <label htmlFor={id}>
      <span className="text-base font-bold">{text}</span>
      {required && (<span className="text-red-600">*</span>)}
    </label>
  )
}
