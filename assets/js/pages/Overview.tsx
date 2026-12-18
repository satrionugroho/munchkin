import { useEffect, useRef, useState } from "react"
import { TickerSymbols } from "react-ts-tradingview-widgets"

import { useBoundStore } from "../stores"
import TradingViewWidget from "../widgets/trading_view"
import { useWebSocket } from "../contexts/socket"
import Loading from "../components/Loading"
import Stat from "../components/Stat"
import { StatItemProps } from "../interface"
import { getTranslation } from "../utils"
import useTitle from "../components/Title"
import { useQuery } from "@tanstack/react-query"

export default function Overview() {
  const languages = useBoundStore((state) => state.language)

  const widgetRef = useRef<HTMLDivElement>(null)
  const sock = useWebSocket()

  const [items, setItems] = useState<StatItemProps[]>([])

  useTitle(getTranslation(languages.general, 'overview_pages_title'))

  const { data, isPending } = useQuery({
    queryKey: ['overview_symbols'],
    queryFn: async () => {
      return new Promise((resolve) => {
        sock.user.push('overview_symbols', {}).receive('ok', (msg: any) => {
          resolve(msg.ticker_symbols as TickerSymbols)
        })
      })
    }
  })

  useEffect(() => {
    if (items.length === 0) {
      const it: StatItemProps[] = [
        { title: getTranslation(languages.general, 'total_portfolio_title'), subtitle: getTranslation(languages.general, 'total_portfolio_subtitle'), href: '/portfolio', value: '100M', description: getTranslation(languages.general, 'total_portfolio_description'), background: 'bg-primary' },
        { title: getTranslation(languages.general, 'total_transaction_title'), subtitle: getTranslation(languages.general, 'total_transaction_subtitle'), href: '/transactions', value: '234M', description: getTranslation(languages.general, 'total_transaction_description'), background: 'bg-info' },
        { title: getTranslation(languages.general, 'reports_title'), subtitle: getTranslation(languages.general, 'reports_subtitle'), value: 'Get your reports...', href: '/reports', description: getTranslation(languages.general, 'reports_description'), background: 'bg-success' },
      ]
      setItems(it)
    }
  }, [])

  if (isPending) return (
    <Loading />
  )

  return (
    <div className="w-full flex flex-col">
      <div className="my-2 w-full relative">
        <div className="block h-28 bg-base-300" ref={widgetRef}>
          <TradingViewWidget symbols={data as TickerSymbols} type='ticker' container={widgetRef.current as HTMLDivElement} />
        </div>
        <div className="h-6 bg-base-300 absolute left-0 right-0 w-full z-10 bottom-0"></div>
      </div>

      <div className="w-full">
        <Stat items={items} />
      </div>
    </div>
  )
}
