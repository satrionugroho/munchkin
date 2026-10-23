import React, { useEffect, useState } from "react"
import Button from "../components/Button"
import Input from "../components/Input"
import { BuyTransactionProps, SelectOptions, StateOption } from "../../interface"
import AsyncSelect from "react-select/async"
import { Socket } from "phoenix"

interface GetTickerInterface {
  assets: {
    default_market: number;
    exchange: string;
    id: number;
    name: string;
    ticker: string;
  }[];
  market: {
    id: number;
    name: string;
  }
}

export default function BuyTransaction({ socket, userId, onSubmit }: BuyTransactionProps) {
  const [channel, setChannel] = useState<Socket | null>(null)
  const [submitting, setSubmit] = useState<boolean>(false)
  const [referenceShow, setReferenceShow] = useState<boolean>(false)
  const [marketOptions, setMarketOptions] = useState<SelectOptions>([])

  useEffect(() => {
    if (!channel) {
      const ch = socket.channel(`transaction:${userId}`)
      ch.join()
        .receive("ok", (_response: any) => {
          setChannel(ch)
        })
    }

    if (marketOptions.length == 0) {

    }
  }, [])

  const callBack = () => {
    if (onSubmit instanceof Function) {
      onSubmit()
    }
  }
  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()
    const form = new FormData(evt.target)
    const data = Object.fromEntries(form.entries());

    setSubmit(true)

    channel.push('insert_buy_transaction', data).receive('ok', (msg: any) => {
      console.log({ msg })
      callBack()
    })
  }

  const handleReset = (evt: React.SyntheticEvent<HTMLButtonElement>) => {
    callBack()
  }

  const handleSettlementChange = (evt: React.SyntheticEvent<HTMLInputElement>) => {
    const target = (evt.target as HTMLInputElement)
    if (target) {
      setReferenceShow(target.value !== '')
    } else {
      setReferenceShow(false)
    }
  }

  const promiseOptions = (input: string) => {
    return new Promise<any>((resolve) => {
      if (input === '' || input.length < 3) {
        resolve([])
      } else {
        channel.push('get_ticker', { ticker: input }).receive('ok', (msg: GetTickerInterface) => {
          const result = msg.assets.map(a => {
            return {
              value: a.id,
              label: `${a.name} - (${a.ticker})`
            }
          })
          const marketOpts: StateOption = { label: msg.market.name, value: `${msg.market.id}` }
          setMarketOptions([marketOpts])
          resolve(result)
        })
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <Input type="async-select" name="asset_id" loadOptions={promiseOptions} placeholder="Test" />
      <Input type="select" name="market_id" label="Select Market" disabled={submitting} options={marketOptions} />
      <Input name="transaction_date" type="datetime-local" label="Transaction Date" disabled={submitting} />
      <Input name="settlement_date" type="datetime-local" label="Select settlement date" disabled={submitting} onChange={handleSettlementChange} />
      {referenceShow && (
        <Input name="reference_no" label="Enter your transaction reference number" autoComplete="off" disabled={submitting} />
      )}
      <Input name="price" label="Enter your buy price. Ex: 100" disabled={submitting} autoComplete="off" />
      <Input name="quantity" label="Enter your buy quantity in shares. Ex: 400" min={100} step={10} autoComplete="off" disabled={submitting} />

      <div className="w-full flex justify-between mt-2">
        <div>&nbsp;</div>
        <div className="grid grid-cols-2 gap-2">
          <Button type="submit" title="Submit" color="primary" />
          <Button type="reset" title="Cancel" onClick={handleReset} />
        </div>
      </div>
    </form>
  )
}
