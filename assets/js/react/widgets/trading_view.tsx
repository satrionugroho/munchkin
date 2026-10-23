import React, { useEffect, useRef } from "react";
import { AdvancedRealTimeChart, Studies, Ticker, TickerSymbols } from "react-ts-tradingview-widgets";

export interface TradingViewGlobalProps {
  container: HTMLElement;
  symbols?: TickerSymbols;
  symbol?: string;
}

export interface TradingViewItemProps extends TradingViewGlobalProps {
  ref: React.Ref<HTMLDivElement>;
}

export interface TradingViewProps extends TradingViewGlobalProps {
  type: "analyze" | "ticker";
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
  if (!symbol) return (
    <div>Error</div>
  )

  return (
    <AdvancedRealTimeChart save_image={false} allow_symbol_change={false} hide_legend interval="D" height={720} theme="dark" symbol={symbol} studies={studies} autosize />
  )
}

export default function TradingView({ container, type, symbols, symbol }: TradingViewProps) {
  const elem = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (elem && elem.current) {
      const t = elem.current.querySelector('.tradingview-widget-copyright')
      if (t) t.classList.add('hidden')
      console.log({ t })
    }

    if (container) {
      const t = container.querySelector('.tradingview-widget-copyright')
      if (t) t.classList.add('hidden')
      console.log({ t })
    }
  }, [container, elem])

  if (type === 'analyze') return (
    <WidgetContainer symbol={symbol} container={container} ref={elem} />
  )

  if (type === 'ticker') return (
    <MarketSummary container={container} symbols={symbols} ref={elem} />
  )

  return (
    <div>Nothing</div>
  )
}
