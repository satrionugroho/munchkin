import { InputProps } from '../interface'
import Label from './Label'
import Select from './Select'

import ReactSelect from 'react-select'
import AsyncSelect from 'react-select/async'

const sanitize = (text: string): string => {
  return text.replace(/[^\w\s]/g, "").replaceAll(' ', '')
}

const getId = (txt: string, text?: string): string => {
  if (typeof text === 'string') return sanitize(text)

  return sanitize(txt)
}

export default function Input(props: InputProps) {
  const realId = getId(props.name, props.id)

  if (props.type === 'select') return (
    <Select id={realId} name={props.name} options={props.options} label={props.label} defaultValue={props.defaultValue} />
  )

  if (props.type === 'react-select') return (
    <ReactSelect id={realId} name={props.name} options={props.options} defaultValue={props.defaultValue} />
  )

  if (props.type === 'async-select') return (
    // <AsyncSelect name={props.name} classNames={{
    //   container: () => 'bg-base-100!',
    //   control: (state) => state.isFocused ? 'bg-base-200!' : 'bg-base-100!'
    // }} placeholder={props.placeholder} defaultOptions loadOptions={props.loadOptions} />

    <fieldset className='fieldset mb-2'>

      {props.label && (
        <Label id={realId} text={props.label} required={props.required} />
      )}

      <AsyncSelect name={props.name}
        theme={(theme) => ({
          ...theme,
          colors: {
            ...theme.colors,
            primary: 'bg-primary',
            neutral0: 'var(--color-base-200)',
            neutral5: 'var(--color-base-100)',
            primary25: 'var(--color-base-100)',
            neutral80: 'var(--color-neutral-content)',
          }
        })}
        placeholder={props.placeholder} defaultOptions loadOptions={props.loadOptions} />
    </fieldset>
  )

  return (
    <fieldset className="fieldset mb-2">
      {props.label && (
        <Label id={realId} text={props.label} required={props.required} />
      )}
      <input id={realId} className="w-full input invalid:text-error invalid:border-error disabled:border-base-200" {...props} />
      {props.description && (
        <p className='label'>{props.description}</p>
      )}
    </fieldset>
  )
}
