import { Channel, Socket } from "phoenix";
import React from "react";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { useBoundStore } from "../stores";
import { KeyVal, WebSocketConnectionData } from "../interface";

const WebSocketContext = React.createContext<WebSocketConnectionData | unknown>(null)

function languageChannelCallback(channel: Channel, { categorizeFun, generalFun }: { categorizeFun: Function, generalFun: Function }): void {
  channel.on('language', (msg: { languages: KeyVal[], segmented: KeyVal[] }) => {
    categorizeFun(msg.segmented)
    generalFun(msg.languages)
  })
}

function priceChannelCallback(channel: Channel, { priceFun, keystatFun }: { priceFun: Function, keystatFun: Function }): void {
  channel.on('latest_price', (msg: any) => {
    priceFun(msg.price, msg.ticker)
  })

  channel.on('keystats', (msg: any) => {
    keystatFun(msg.keystats, msg.ticker)
  })
}

const queryClient = new QueryClient()

export const WebSocketProvider: React.FC<{ socket: Socket, token: string, children: React.ReactNode }> = ({
  socket,
  token,
  children
}) => {
  const [l, setLang] = React.useState<Channel | unknown>(null)
  const [a, setAsset] = React.useState<Channel | unknown>(null)
  const [t, setTicker] = React.useState<Channel | unknown>(null)
  const [u, setUser] = React.useState<Channel | unknown>(null)


  const addCategorizeLanguage = useBoundStore((state) => state.addCategorizeLanguage)
  const addGeneralLanguage = useBoundStore((state) => state.addGeneralLanguage)
  const updatePrice = useBoundStore((state) => state.addPrice)
  const addKeyStats = useBoundStore((state) => state.addKeystats)
  const setCurrentUser = useBoundStore((state) => state.setUser)

  const socketRef = React.useRef<Socket | unknown>(null)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (!socketRef.current) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        // @ts-expect-error
        socket.connect()
        socketRef.current = socket

        if (socket) {
          if (!l) {
            const languageChannel = socket.channel('language:lobby')
            languageChannelCallback(languageChannel, { categorizeFun: addCategorizeLanguage, generalFun: addGeneralLanguage })
            languageChannel.join().receive('ok', (_resp: any) => {
              setLang(languageChannel)
            })
          }

          if (!a) {
            const priceChannel = socket.channel(`asset:${token}`)
            priceChannelCallback(priceChannel, { priceFun: updatePrice, keystatFun: addKeyStats })
            priceChannel.join().receive('ok', (_resp: any) => {
              setAsset(priceChannel)
            })
          }

          if (!t) {
            const searchTickerChannel = socket.channel(`searchTicker:${token}`)
            searchTickerChannel.join().receive('ok', (_resp: any) => {
              setTicker(searchTickerChannel)
            })
          }

          if (!u) {
            const userChannel = socket.channel(`userData:${token}`)
            userChannel.join().receive('ok', (resp: any) => {
              setUser(userChannel)
              setCurrentUser(resp)
            })
          }
        }
      }, 100)
    }
  }, [socket])

  return (
    <QueryClientProvider client={queryClient}>
      <WebSocketContext.Provider value={{ languange: l, asset: a, search: t, user: u }}>
        {children}
      </WebSocketContext.Provider>
    </QueryClientProvider>
  )
}

export function useWebSocket(): WebSocketConnectionData {
  const ctx = React.useContext(WebSocketContext)

  if (!ctx) {
    throw new Error('must connect WebSocket!')
  }

  return ctx as WebSocketConnectionData
}
