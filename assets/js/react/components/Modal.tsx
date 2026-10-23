import { useEffect, useRef, useState } from "react";
import { ButtonColor, ButtonType, DefaultModalProps } from "../../interface";
import Button from "./Button";

interface ModalProps extends DefaultModalProps {
  buttonTitle: string;
}

interface PlainModalProps extends DefaultModalProps {
  open: boolean;
  setOpen: Function;
}

export default function Modal({ id, children, buttonTitle, buttonColor = 'neutral', buttonType = '', closeTitle = 'Close' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState<boolean>(false)

  const handleClick = (evt: React.MouseEvent<HTMLButtonElement>) => {
    setOpened(!opened)
  }

  return (
    <div className="modal-container">
      <Button title={buttonTitle} color={buttonColor as ButtonColor} type={buttonType as ButtonType} onClick={handleClick} />

      {opened && (
        <PlainModal children={children} id={id} open={opened} setOpen={setOpened} closeTitle={closeTitle} />
      )}
    </div>
  )
}

export function PlainModal({ id, children, closeTitle, open, setOpen, exitButton, width = "md" }: PlainModalProps) {
  const [sizing, setSizing] = useState<string>('w-7/12 max-w-3xl')

  useEffect(() => {
    switch (width) {
      case 'xs':
        setSizing('w-5/12 max-w-xl')
        break;
      case 'sm':
        setSizing('w-6/12 max-w-2xl')
        break;
      case 'lg':
        setSizing('w-9/12 max-w-3xl')
        break;
      case 'xl':
        setSizing('w-11/12 max-w-4xl')
        break;
    }
  }, [width])

  return (
    <dialog id={id} className="modal" open={open}>
      <div className={`modal-box ${sizing}`}>
        <form method="dialog" onSubmit={() => setOpen(false)}>
          <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
        </form>
        <main>
          {children}
        </main>
        <div className="modal-action">
          {exitButton && (
            <form method="dialog" onSubmit={() => setOpen(false)}>
              <button className="btn">{closeTitle}</button>
            </form>
          )}
        </div>
      </div>
    </dialog>
  )
}
