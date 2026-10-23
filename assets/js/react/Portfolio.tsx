import { useEffect, useReducer, useRef, useState } from "react";

import { KeyVal, LanguageTranslationSchema, PortfolioItemModelSchema, PortfolioModelSchema, PortfolioStatsModelSchema } from "../interface";

import { porfolioReducer } from "./reducers/portfolio";
import { languageReducer } from "./reducers/language";

import { Channel, Socket } from "phoenix";

import Stat from "./components/Stat";
import { getTranslation } from "./reducers/utils";
import { currencyFormatter } from "../utils";
import Loading from "./components/Loading";
import Table from "./components/Table";
import TradingView from "./widgets/trading_view";
import { TickerSymbols } from "react-ts-tradingview-widgets";

const initialState: PortfolioModelSchema = {
  stats: undefined,
  assets: [],
  symbols: [],
}
const languageState: LanguageTranslationSchema = {
  general: [],
  categorize: []
}

const configureChannel = (channel: Channel, dispatchers: { dispatch: Function }, loading: Function) => {
  channel.on("stats", (msg: { stats: PortfolioStatsModelSchema }) => {
    dispatchers.dispatch({ type: 'STAT', payload: msg.stats })
  })

  channel.on("portfolio", (msg: { portfolio: PortfolioItemModelSchema[] }) => {
    dispatchers.dispatch({ type: 'ASSET', payload: msg.portfolio })
    loading(false)
  })

  channel.on("personalization", (msg: { symbols: TickerSymbols }) => {
    dispatchers.dispatch({ type: 'SYMBOL', payload: msg.symbols })
  })
}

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

export default function Portfolio({ container, socket }: { container: HTMLDivElement, socket: any }) {
  const ref = useRef<HTMLDivElement>(null)
  const [channel, setChannel] = useState<Socket | undefined>(undefined)
  const [loading, setLoading] = useState<boolean>(true)
  const [stats, setStats] = useState<any[]>([])
  const [columns, setColumns] = useState<any[]>([])

  const [portfolio, portfolioDispatch] = useReducer(porfolioReducer, initialState)
  const [translation, translationDispatch] = useReducer(languageReducer, languageState)

  useEffect(() => {
    if (!channel) {
      const id = container.dataset.userId
      const ch = socket.channel(`portfolio:${id}`)
      const tt = socket.channel(`language:lobby`)

      configureChannel(ch, { dispatch: portfolioDispatch }, setLoading)
      ch.join()
        .receive("ok", (_response: any) => {
          ch.push(`get`)
          setChannel(ch)
        })

      tt.on('language', ({ languages }: { languages: KeyVal[] }) => {
        translationDispatch({ type: 'GENERAL', payload: languages })
      })

      tt.join()
        .receive("ok", (_resp: any) => {
        })
    }

    const stats = [
      {
        title: getTranslation(translation.general, "portfolio_realization_title"),
        subtitle: getTranslation(translation.general, "portfolio_realization_subtitle"),
        value: currencyFormatter(portfolio.stats?.realization as number),
        description: getTranslation(translation.general, "portfolio_realization_description")
      },
      {
        title: getTranslation(translation.general, "portfolio_unrealized_title"),
        subtitle: getTranslation(translation.general, "portfolio_unrealized_subtitle"),
        value: currencyFormatter(portfolio.stats?.unrealized_pnl as number),
        description: getTranslation(translation.general, "portfolio_unrealized_description"),
        background: 'bg-error'
      },
      {
        title: getTranslation(translation.general, "portfolio_invested_title"),
        subtitle: getTranslation(translation.general, "portfolio_invested_subtitle"),
        value: currencyFormatter(portfolio.stats?.total_invested as number, { notation: "compact" }),
        description: getTranslation(translation.general, "portfolio_invested_description"),
        background: 'bg-info'
      },
    ]
    setStats(stats)

    if (columns.length === 0 && translation.general.length > 0) {
      const cols = [
        { id: 'asset_id', label: getTranslation(translation.general, "asset_id"), renderCell: (item: PortfolioItemModelSchema) => `${item.asset_name} (${item.asset_id})` },
        { id: 'average_price', label: getTranslation(translation.general, "average_price"), renderCell: (item: PortfolioItemModelSchema) => currencyFormatter(item.average_price) },
        { id: 'qty_lot', label: getTranslation(translation.general, "qty_lot"), renderCell: (item: PortfolioItemModelSchema) => `${item.quantity} shares (${item.quantity / 100} LOT)` },
        { id: 'current_value', label: getTranslation(translation.general, "current_value"), renderCell: (item: PortfolioItemModelSchema) => <ItemPNL item={item} /> },
        { id: 'net_value', label: getTranslation(translation.general, "net_value"), renderCell: (item: PortfolioItemModelSchema) => currencyFormatter(item.value) },
      ]
      setColumns(cols)
    }

  }, [translation, portfolio])

  if (loading) {
    return (
      <Loading />
    )
  }

  return (
    <div className="w-full flex flex-col">
      <div ref={ref}>
        {portfolio.symbols.length > 0 && (
          <TradingView symbols={portfolio.symbols} container={ref.current as HTMLDivElement} type="ticker" />
        ) || (
            <Loading />
          )}
      </div>
      <div className="mt-4">
        <Stat items={stats} />
      </div>
      <div className="mt-6">
        {columns.length > 0 && (
          <Table data={{ nodes: portfolio.assets }} columns={columns} />
        ) || <Loading />}
      </div>
    </div>
  )
}
