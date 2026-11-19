import React, { useEffect, useRef, useState } from "react";
import { AdvancedRealTimeChart, Studies, Ticker, TickerSymbols } from "react-ts-tradingview-widgets";

export interface TradingViewGlobalProps {
  container: HTMLElement;
  symbols?: TickerSymbols;
  symbol?: string;
}

export interface TradingViewItemProps extends TradingViewGlobalProps {
  ref: React.Ref<HTMLDivElement>;
}

export interface TradingViewMarketProps extends TradingViewItemProps {
  studies?: Studies[]
  width?: number | string;
  height?: number | string;
}


export function MarketSummary({ symbols, ref }: TradingViewItemProps) {
  return (
    <div ref={ref}>
      <Ticker colorTheme="dark" symbols={symbols} />
    </div>
  )
}

function WidgetContainer({ symbol, studies = ['RSI@tv-basicstudies', 'MAWeighted@tv-basicstudies'] }: TradingViewMarketProps) {
  useEffect(() => {
    const c = document.querySelector('.tradingview-widget-copyright')
    if (c) {
      c.classList.add('hidden')
      console.log(1, { c })
    }
  })

  if (!symbol) return (
    <div>Error</div>
  )

  return (
    <AdvancedRealTimeChart save_image={false} allow_symbol_change={false} hide_legend interval="D" height={720} theme="dark" symbol={symbol} studies={studies} autosize />
  )
}

const parseSymbols = (symbolString: string): TickerSymbols => {
  if (symbolString !== "") return []

  return symbolString.split(",").map(ss => {
    return {
      "proName": ss,
      "title": "-"
    }
  })
}

export default function TradingView({ container }: TradingViewGlobalProps) {
  const elem = useRef<HTMLDivElement>(null)
  const [type, setType] = useState<string>("")
  const [symbols, setSymbols] = useState<TickerSymbols>([])
  const [symbol, setSymbol] = useState<string>('')

  useEffect(() => {
    if (elem && elem.current) {
      const t = elem.current.querySelector('.tradingview-widget-copyright')

      if (t) t.classList.add('hidden')

    }

    if (container) {
      const t = container.querySelector('.tradingview-widget-copyright')
      if (t) t.classList.add('hidden')

      if (type === "") {
        const r = container.dataset.type as string
        if (r) setType(r)
      }

      const s = container.dataset.symbol as string
      if (s && s !== "") setSymbol(s)

      const ss = container.dataset.symbols as string
      const ps = parseSymbols(ss)
      if (ss && ss !== "") setSymbols(ps)

    }
  }, [container, elem])

  if (type === 'advanced') return (
    <WidgetContainer symbol={symbol} container={container} ref={elem} />
  )

  if (type === 'ticker') return (
    <MarketSummary container={container} symbols={symbols} ref={elem} />
  )

  return (
    <div>Nothing</div>
  )
}
