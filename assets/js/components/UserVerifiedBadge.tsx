import { ButtonColor } from "../interface"
import { useEffect, useState } from "react"
import Button from "./Button"
import Icon from "./Icon"

export default function UserVerifiedBadge({ text }: { text: string }) {
  const [icon, setIcon] = useState<string>('')
  const [color, setColor] = useState<ButtonColor>('normal')

  useEffect(() => {
    if (text && text.toLowerCase() === 'verified') {
      setIcon('check-circle')
      setColor('success')
    } else {
      setIcon('x-mark')
      setColor('error')
    }

  }, [text])

  return (
    <div className="mt-2 cursor-default">
      <Button title={
        <>
          <Icon type={icon} />
          <span>{text}</span>
        </>
      } color={color} className="!cursor-default" />
    </div>
  )
}
