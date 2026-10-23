import { useEffect, useState } from "react";
import { BuyTransactionProps, SelectOptions, StateOption } from "../../interface";
import Input from "../components/Input";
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

export default function SellTransaction({ socket, userId, onSubmit }: BuyTransactionProps) {
  const [channel, setChannel] = useState<Socket | null>(null)
  const [submitting, setSubmit] = useState<boolean>(false)
  const [referenceShow, setReferenceShow] = useState<boolean>(false)
  const [marketOptions, setMarketOptions] = useState<SelectOptions>([])

  const callBack = () => {
    if (onSubmit instanceof Function) {
      onSubmit()
    }
  }

  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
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
        channel.push('get_current_portfolio', { ticker: input }).receive('ok', (msg: GetTickerInterface) => {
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
    </form>
  )
}
