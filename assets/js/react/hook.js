import { Socket } from "phoenix"
import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import TradingView from "./widgets/trading_view"
import Analyze from "./Analyze"
import Transaction from "./Transaction"
import CreateTransaction from "./CreateTransaction"
import Portfolio from "./Portfolio"
import SearchTicker from "./SearchTicker"

const csrfToken = document.querySelector("meta[name='csrf-token']").getAttribute("content")
const dataSocket = new Socket("/socket", { params: { _csrf_token: csrfToken } })
dataSocket.connect()

const createComponent = (elem, Component) => {
  const root = createRoot(elem)

  return root.render(
    <StrictMode>
      <Component token={csrfToken} socket={dataSocket} container={elem} />
    </StrictMode>
  )
}

export const ReactHook = {
  mounted() {
    const name = this.el.dataset.application
    if (!name) return

    if (name == 'Analyze') {
      createComponent(this.el, Analyze)
      return
    } else if (name === 'Transaction') {
      createComponent(this.el, Transaction)
      return
    } else if (name === 'CreateTransaction') {
      createComponent(this.el, CreateTransaction)
      return
    } else if (name === 'TradingViewWidget') {
      createComponent(this.el, TradingView)
      return
    } else if (name === 'Portfolio') {
      createComponent(this.el, Portfolio)
      return
    } else if (name === 'SearchTicker') {
      createComponent(this.el, SearchTicker)
      return
    } else {
      console.warn('cannot find the application with name', name)
    }
  }
}
