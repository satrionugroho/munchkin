import { useEffect, useState } from "react";
import { Socket, Channel } from "phoenix";
import { PlainModal } from "./components/Modal";
import Dropdown, { DropdownItem } from "./components/Dropdown";
import BuyTransaction from "./items/BuyTransaction";
import SellTransaction from "./items/SellTransaction";
import { CreateTransactionProps } from "../interface";

export default function CreateTransaction({ container, socket }: CreateTransactionProps) {
  const [modal, setModal] = useState<string>('none')

  return (
    <div className="w-full flex justify-between">
      <div></div>
      <div>
        <Dropdown title="Add transaction" buttonColor="primary">
          <DropdownItem name="Buy Transaction" id="buy" onClick={() => setModal('buy')} />
          <DropdownItem name="Sell Transaction" id="sell" onClick={() => setModal('sell')} />
        </Dropdown>

        {modal !== 'none' && (
          <PlainModal id="create_transaction_modal" closeTitle="Close" open={modal !== 'none'} setOpen={() => setModal('none')}>
            {modal === 'buy' && (
              <BuyTransaction onSubmit={() => setModal('none')} socket={socket} userId={container.dataset.userId as string} />
            ) || (
                <SellTransaction onSubmit={() => setModal('none')} socket={socket} userId={container.dataset.userId as string} />
              )}
          </PlainModal>
        )}
      </div>
    </div>
  )
}
