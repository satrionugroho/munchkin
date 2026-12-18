import { NotificationProps } from "../interface"
import { useEffect, useState } from "react"
import Icon from "./Icon"

export default function Notification({ title, body, onClose, type = 'info' }: NotificationProps) {
  const [show, setShow] = useState<boolean>(true)
  const [icon, setIcon] = useState<string>('')
  const [alertType, setType] = useState<string>('')

  useEffect(() => {
    switch (type) {
      case "error":
        setIcon('x-circle')
        setType('alert-error')
        break;
      case "success":
        setIcon('check-circle')
        setType('alert-success')
        break;
      case "warning":
        setType('alert-warning')
        setIcon('exclamation-triangle')
        break;
      default:
        setType('alert-info')
        setIcon('information-circle')
    }
  }, [type])

  const handleClick = () => {
    setShow(false)
    if (onClose) onClose()
  }

  if (!show) return (
    <></>
  )

  return (
    <div role="alert" className={`alert mt-2 first:mt-0 ${alertType}`}>
      {icon && icon !== '' && (
        <Icon type={icon} />
      )}
      <div>
        {title && (
          <h1 className="font-bold">{title}</h1>
        )}
        <p>{body}</p>
      </div>
      <div className="cursor-pointer" onClick={handleClick}>
        <Icon type="x-mark" />
      </div>
    </div>
  )
}
