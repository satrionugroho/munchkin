import { Channel } from "phoenix"

import { KeyVal, LanguageTranslationSchema, TransactionData, TransactionListProps } from "../../interface"
import { useEffect, useState } from "react"
import Table from "../components/Table"
import { PlainModal } from "../components/Modal"
import Button from "../components/Button"
import Input from "../components/Input"
import Loading from "../components/Loading"
import numeral from "numeral"
import { currencyFormatter } from "../../utils"
import { getTranslation } from "../reducers/utils"

function TransactionDetail({ data, channel, languages }: { data: any, channel: any, languages: LanguageTranslationSchema }) {
  const [modal, setModal] = useState<boolean>(false)
  const [ref, setRef] = useState<boolean>(false)
  const [onSubmit, setSubmit] = useState<boolean>(false)

  const handleSubmit = (evt: React.SyntheticEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const form = new FormData(evt.target as HTMLFormElement)
    const obj = Object.fromEntries(form.entries())

    channel.push('settlement_action', obj).receive('ok', (msg: any) => {

    })
  }

  return (
    <div>
      <a className="underline cursor-pointer" onClick={() => setModal(true)}>
        <TransactionType data={data} />
        <span className="ml-3">
          {`${data.asset_name} (${data.asset_id})`}
        </span>
      </a>

      {modal && (
        <PlainModal id={`modal_detail_${data.asset_id}`} open={modal} setOpen={setModal}>
          <ul className="list">
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "unique_transaction_id")}</div>
              <div className="w-3/4">{data.id}</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "asset_name")}</div>
              <div className="w-3/4">{data.asset_name} ({data.asset_id})</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "trx_status")}</div>
              <div className="w-3/4">{data.status.label}</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "qty_price")}</div>
              <div className="w-3/4">{data.quantity} @ {currencyFormatter(data.price)}</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "net_value")}</div>
              <div className="w-3/4">{currencyFormatter(data.net_value)}</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "fee")}</div>
              <div className="w-3/4">{currencyFormatter(data.fee)}</div>
            </li>
            <li className="list-row !flex">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "total_transaction")}</div>
              <div className="w-3/4">{currencyFormatter(data.total_value)}</div>
            </li>
            <li className="list-row !flex items-center">
              <div className="w-1/4 font-bold">{getTranslation(languages.general, "settlement_date")}</div>
              <div className="w-3/4">
                <span> {data.settlement_date} </span>
                {data.status.label.toLowerCase() === "pending" && (
                  <form onSubmit={handleSubmit}>
                    <input type="hidden" name="transaction_id" value={data.id} />
                    {ref && (
                      <>
                        <Input name="reference_id" autoComplete="off" placeholder="Input your reference ID" disabled={onSubmit} />
                        <Button type="submit" title="Submit" color="primary" />
                      </>
                    ) || (
                        <Button type="button" title="Verify" color="info" onClick={() => setRef(true)} />
                      )}
                  </form>
                )}
              </div>
            </li>
          </ul>
        </PlainModal>
      )}
    </div>
  )
}

function TransactionType({ data }: { data: any }) {
  if (data && data.transaction_type && data.transaction_type.label.toLowerCase() === 'sell') return (
    <Button type="button" title={data.transaction_type.label} size="xs" color="error" />
  )

  return (
    <Button type="button" color="success" size="xs" title={data.transaction_type.label} />
  )
}

export default function TransactionList({ type, data, channel, loading, setLoading, languages }: TransactionListProps) {
  const [transactions, setTransactions] = useState<TransactionData>([])
  const [columns, setColumns] = useState<any[]>([])

  useEffect(() => {
    const t = data[type as keyof typeof data]
    if (t) {
      setTransactions(t)
      setTimeout(() => {
        setLoading(false)
      }, 700)
    } else {
      (channel as Channel).push(`get_${type}`, {})
    }

    if (columns.length === 0) {

      const cols = [
        { id: 'asset_id', label: getTranslation(languages.general, "asset_id"), renderCell: (item: any) => <TransactionDetail data={item} channel={channel} languages={languages} /> },
        { id: 'qty_price', label: getTranslation(languages.general, "qty_price"), renderCell: (item: any) => `${item.quantity} @ ${currencyFormatter(item.price)}` },
        { id: 'trx_date', label: getTranslation(languages.general, "trx_date"), renderCell: (item: any) => item.transaction_date },
        { id: 'fee', label: getTranslation(languages.general, 'fee'), renderCell: (item: any) => currencyFormatter(item.fee) },
        { id: 'total', label: getTranslation(languages.general, 'total_transaction'), renderCell: (item: any) => currencyFormatter(item.total_value) }
      ]
      setColumns(cols)
    }

  }, [type, data, languages])

  if (loading || columns.length === 0) {
    return (
      <Loading />
    )
  }

  if (columns.length > 0) {
    return (
      <div className="mt-4">
        <Table data={{ nodes: transactions }} columns={columns} />
      </div>
    )
  }

  return (
    <div className="mt-4">
      {loading && (
        <Loading />
      )}
    </div>
  )
}
