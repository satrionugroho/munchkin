import React, { useEffect, useRef, useState } from "react";
import { AdvancedRealTimeChart, Studies, Ticker, TickerSymbols } from "react-ts-tradingview-widgets";

export interface TradingViewGlobalProps {
  container: HTMLElement;
  symbols?: TickerSymbols;
  symbol?: string;
  type?: string;
  enabled?: boolean;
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

  useEffect(() => {
    const c = document.querySelector('.tradingview-widget-copyright')
    if (c) {
      c.classList.add('opacity-0')
    }
  })

  return (
    <div ref={ref} className="w-full">
      <Ticker colorTheme="dark" symbols={symbols} />
    </div>
  )
}

function WidgetContainer({ symbol, studies = ['RSI@tv-basicstudies', 'MAWeighted@tv-basicstudies'] }: TradingViewMarketProps) {
  useEffect(() => {
    const c = document.querySelector('.tradingview-widget-copyright')
    if (c) {
      c.classList.add('opacity-0')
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

export default function TradingViewWidget({ container, symbols, symbol, type, enabled = false }: TradingViewGlobalProps) {
  const elem = useRef<HTMLDivElement>(null)
  const [ss, setSymbols] = useState<TickerSymbols>([])
  const [s, setSymbol] = useState<string>('')

  useEffect(() => {
    if (symbols && symbols.length >= 0) {
      setSymbols(symbols)
    } else if (symbol && symbol !== '') {
      setSymbol(symbol)
    } else {
      const t = container.querySelector('.tradingview-widget-copyright')
      if (t) t.classList.add('hidden')

      const s = container.dataset.symbol as string
      if (s && s !== "") setSymbol(s)

      const ss = container.dataset.symbols as string
      const ps = parseSymbols(ss)
      if (ss && ss !== "") setSymbols(ps)
    }

    const t = document.querySelectorAll('style')
    if (t.length > 1) {
      const styleEl = t[t.length - 1]
      if (styleEl && styleEl.innerText.includes('.tradingview-widget-copyright')) {
        styleEl.remove()
      }
    }
  }, [container, elem])

  if (!enabled) return (
    <div className="hidden">Hidden</div>
  )

  if (type === 'advanced') return (
    <WidgetContainer symbol={s} container={container} ref={elem} />
  )

  if (type === 'ticker') return (
    <MarketSummary container={container} symbols={ss} ref={elem} />
  )

  return (
    <div>Nothing</div>
  )
}
