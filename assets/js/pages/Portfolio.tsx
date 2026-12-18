import { useEffect, useRef, useState } from "react"

import { useBoundStore } from "../stores"
import { currencyFormatter, getTranslation } from "../utils"

import Loading from "../components/Loading"
import Table from "../components/Table"
import Stat from "../components/Stat"
import TradingViewWidget from "../widgets/trading_view"
import { PortfolioItemModelSchema, PortfolioPageData } from "../interface"
import { useWebSocket } from "../contexts/socket"
import useTitle from "../components/Title"
import { TableNode } from "@table-library/react-table-library/types/table"
import { useQuery } from "@tanstack/react-query"

function ItemPNL({ item }: { item: PortfolioItemModelSchema }) {
  return (
    <div className="flex">
      <div className="mr-2">
        {currencyFormatter(item.current_value)}
      </div>


      {item.estimated_pnl > 0 && (
        <div className="text-green-500">&#40;+ {currencyFormatter(item.estimated_pnl, { notation: "compact" })}&#41;</div>
      )}

      {item.estimated_pnl === 0 && (
        <div className="text-neutral">&#40;{currencyFormatter(item.estimated_pnl, { notation: "compact" })}&#41;</div>
      )}

      {item.estimated_pnl < 0 && (
        <div className="text-error">&#40;- {currencyFormatter(item.estimated_pnl, { notation: "compact" })}&#41;</div>
      )}
    </div>
  )
}

export default function Portfolio() {
  const ref = useRef<HTMLDivElement>(null)
  const [stats, setStats] = useState<any[]>([])
  const [columns, setColumns] = useState<any[]>([])

  const translation = useBoundStore((state) => state.language)

  const sock = useWebSocket()

  useTitle(getTranslation(translation.general, 'portfolio_pages_title'))

  const { data, isPending } = useQuery({
    queryKey: ['portfolio'],
    queryFn: async () => {
      return new Promise((resolve) => {
        sock.user.push('portfolio', {}).receive('ok', (resp: any) => {
          resolve(resp)
        })
      })
    },
    select: (data: any): PortfolioPageData => ({ stats: data.stats, symbols: data.personalization, portfolio: data.portfolio })
  })


  useEffect(() => {
    if (data && data.stats) {
      const s = [
        {
          title: getTranslation(translation.general, "portfolio_realization_title"),
          subtitle: getTranslation(translation.general, "portfolio_realization_subtitle"),
          value: currencyFormatter(data.stats.realization as number),
          description: getTranslation(translation.general, "portfolio_realization_description")
        },
        {
          title: getTranslation(translation.general, "portfolio_unrealized_title"),
          subtitle: getTranslation(translation.general, "portfolio_unrealized_subtitle"),
          value: currencyFormatter(data.stats.unrealized_pnl as number),
          description: getTranslation(translation.general, "portfolio_unrealized_description"),
          background: 'bg-error'
        },
        {
          title: getTranslation(translation.general, "portfolio_invested_title"),
          subtitle: getTranslation(translation.general, "portfolio_invested_subtitle"),
          value: currencyFormatter(data.stats.total_invested as number, { notation: "compact" }),
          description: getTranslation(translation.general, "portfolio_invested_description"),
          background: 'bg-info'
        },
      ]
      setStats(s)
    }

    if (columns.length === 0 && translation.general.length > 0) {
      const cols = [
        { id: 'asset_id', label: getTranslation(translation.general, "asset_id"), renderCell: (item: PortfolioItemModelSchema) => `${item.asset_name} (${item.id})` },
        { id: 'average_price', label: getTranslation(translation.general, "average_price"), renderCell: (item: PortfolioItemModelSchema) => currencyFormatter(item.average_price) },
        { id: 'qty_lot', label: getTranslation(translation.general, "qty_lot"), renderCell: (item: PortfolioItemModelSchema) => `${item.quantity} shares (${item.quantity / 100} LOT)` },
        { id: 'current_value', label: getTranslation(translation.general, "current_value"), renderCell: (item: PortfolioItemModelSchema) => <ItemPNL item={item} /> },
        { id: 'net_value', label: getTranslation(translation.general, "net_value"), renderCell: (item: PortfolioItemModelSchema) => currencyFormatter(item.value) },
      ]
      setColumns(cols)
    }

  }, [data])

  if (isPending) {
    return (
      <Loading />
    )
  }

  return (
    <div className="w-full flex flex-col">
      <div ref={ref}>
        {data && data.symbols.length > 0 && (
          <TradingViewWidget symbols={data.symbols} container={ref.current as HTMLDivElement} type="ticker" />
        ) || (
            <Loading />
          )}
      </div>
      <div className="mt-4">
        <Stat items={stats} />
      </div>
      <div className="mt-6">
        {columns.length > 0 && data && (
          <Table data={{ nodes: data.portfolio satisfies TableNode[] }} columns={columns} />
        ) || <Loading />}
      </div>
    </div>
  )
}
