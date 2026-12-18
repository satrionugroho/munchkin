import { useEffect, useState } from "react";
import Dropdown, { DropdownItem } from "../components/Dropdown";
import BuyTransaction from "./items/BuyTransaction";
import { PlainModal } from "../components/Modal";
import SellTransaction from "./items/SellTransaction";
import Loading from "../components/Loading";
import { TabItemProps } from "../interface";
import { useBoundStore } from "../stores";
import { useWebSocket } from "../contexts/socket";
import Tab from "../components/Tab";
import TransactionList from "./items/TransactionList";
import useTitle from "../components/Title";
import { getTranslation } from "../utils";
import { useQuery } from "@tanstack/react-query";

export default function Transaction() {
  const statuses: string[] = ['pending', 'queue', 'ongoing', 'executed']

  const [loading, setLoading] = useState<boolean>(true)
  const [modal, setModal] = useState<string>('none')
  const [active, setActive] = useState<string>("executed")
  const [tabItems, setTabItems] = useState<TabItemProps[]>([])

  const translation = useBoundStore((state) => state.language)

  const sock = useWebSocket()

  useTitle(getTranslation(translation.general, 'transaction_pages_title'))

  const { data, isFetching } = useQuery({
    queryKey: ['transactions', active],
    queryFn: async () => {
      return new Promise<any>((resolve) => {
        sock.user.push(`get_transactions:${active}`, {}).receive('ok', (msg: any) => {
          resolve(msg.transactions || [])
          setLoading(false)
        })
      })
    }
  })

  useEffect(() => {
    if (tabItems.length === 0) {
      const tS: TabItemProps[] = statuses.map(s => {
        const l = translation.general.find(f => f.key === s)
        if (l) return {
          name: l.label,
          id: l.key,
          color: 'primary'
        } as TabItemProps

        return {
          name: '',
          id: ''
        }
      })

      setTabItems(tS)
    }

  }, [])

  const handleTabChange = (type: string) => {
    setActive(type)
  }

  if (loading) return (
    <Loading />
  )


  return (
    <div className="w-full">
      <div className="w-full flex justify-between" id="buttonTransaction">
        <div></div>
        <div className="z-[51]">
          <Dropdown title="Add transaction" buttonColor="primary">
            <DropdownItem name="Buy Transaction" id="buy" onClick={() => setModal('buy')} />
            <DropdownItem name="Sell Transaction" id="sell" onClick={() => setModal('sell')} />
          </Dropdown>

          {modal !== 'none' && (
            <PlainModal id="create_transaction_modal" closeTitle="Close" open={modal !== 'none'} setOpen={() => setModal('none')}>
              <div className="w-full">
                {modal === 'buy' && (
                  <BuyTransaction onSubmit={() => setModal('none')} />
                ) || (
                    <SellTransaction onSubmit={() => setModal('none')} />
                  )}
              </div>
            </PlainModal>
          )}
        </div>
      </div>
      <div id="transactionList">
        {data && data.length >= 0 && (
          <div className="mt-4">
            <Tab id="transaction_type" onClick={handleTabChange} active={active} items={tabItems}>
              <TransactionList type={active} data={data} loading={isFetching} languages={translation} setLoading={() => { }} />
            </Tab>
          </div>
        ) || (<Loading />)
        }
      </div>
    </div>
  )
}
