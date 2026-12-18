import { ButtonProps } from "../interface"

const defaultButtonClass = 'btn'

const defineButtonColors = (type: string): string => {
  switch (type) {
    case 'neutral':
      return 'btn-neutral'
    case 'primary':
      return 'btn-primary'
    case 'secondary':
      return 'btn-secondary'
    case 'accent':
      return 'btn-accent'
    case 'info':
      return 'btn-info'
    case 'success':
      return 'btn-success'
    case 'warning':
      return 'btn-warning'
    case 'error':
      return 'btn-error'
    default:
      return ''
  }
}

const defineButtonType = (type: string): string => {
  switch (type) {
    case 'soft':
      return 'btn-soft'
    case 'outline':
      return 'btn-outline'
    case 'dash':
      return 'btn-dash'
    case 'active':
      return 'btn-active'
    case 'ghost':
      return 'btn-active'
    default:
      return ''
  }
}

const defineSize = (size: string): string => {
  switch (size) {
    case 'xs':
      return 'btn-xs'
    case 'sm':
      return 'btn-sm'
    case 'lg':
      return 'btn-lg'
    case 'xl':
      return 'btn-xl'
    default:
      return ''
  }
}

const defineButtonClasses = (color: string, type: string, size: string, className: string): string => {
  const colors: string = defineButtonColors(color)
  const types: string = defineButtonType(type)
  const sizes: string = defineSize(size)


  return [defaultButtonClass, types, colors, sizes, className].filter(f => f !== '').join(' ')
}

export default function Button({ title, onClick, className = '', type = "button", color = "neutral", kind = "normal", size = "md" }: ButtonProps) {
  const classes = defineButtonClasses(color, kind, size, className)

  console.log({ classes })

  const handleClick = (evt: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick instanceof Function) onClick(evt)
  }

  return (
    <button type={type} className={classes} onClick={handleClick}>{title}</button>
  )
}
