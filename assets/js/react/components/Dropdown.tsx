import { useState } from "react";
import { ButtonColor, ButtonType, DropdownItemProps, DropdownProps } from "../../interface";
import Button from "./Button";

export function DropdownItem({ name, id, onClick }: DropdownItemProps) {
  const handleClick = (evt: React.MouseEvent<HTMLElement>) => {
    if (onClick instanceof Function) {
      onClick(id)
    }
  }

  return (
    <a key={id} onClick={handleClick} className="cursor-pointer hover:bg-base-200 px-3 py-2">
      {name}
    </a>
  )
}

export default function Dropdown({ title, children, buttonColor = 'neutral', buttonType = '' }: DropdownProps) {
  const [open, setOpen] = useState<boolean>(false)

  const handleClick = (_evt: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
    setOpen(!open)
  }

  return (
    <div className="dropdown relative">
      <Button title={title} type={buttonType as ButtonType} color={buttonColor as ButtonColor} onClick={handleClick} />
      {open && (
        <div className="flex top-[30px] absolute flex-col py-3 bg-base-100 rounded-lg" onClick={handleClick}>
          {children}
        </div>
      )}
    </div>
  )
}
