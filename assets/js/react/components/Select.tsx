import { OptionProps, SelectProps } from '../../interface'
import Label from './Label'


export default function Select({ name, options, id, label, required, className, defaultValue, multiple = false }: SelectProps) {
  return (
    <fieldset className="fieldset mb-2">
      <legend className="fieldset-legend">
        {label !== '' && <Label id={id} text={label as string} required={required} />}
      </legend>

      <select
        id={id}
        name={name}
        className={className || "select w-full"}
        multiple={multiple}
        defaultValue={defaultValue}
      >
        {options.map((opt: OptionProps, index: number) => (
          <option key={index} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </fieldset>
  )
}
