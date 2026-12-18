import React from 'react'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Channel, Socket } from "phoenix";

import { KeyVal, AdminWebSocketConnectionData } from "../interface";
import { useBoundStore } from '../stores';

const queryClient = new QueryClient()
const AdminWebSocketContext = React.createContext<AdminWebSocketConnectionData | unknown>(null)

function languageChannelCallback(channel: Channel, { categorizeFun, generalFun }: { categorizeFun: Function, generalFun: Function }): void {
  channel.on('language', (msg: { languages: KeyVal[], segmented: KeyVal[] }) => {
    categorizeFun(msg.segmented)
    generalFun(msg.languages)
  })
}

export const AdminWebSocketProvider: React.FC<{ socket: Socket, token: string, children: React.ReactNode }> = ({
  socket,
  token,
  children
}) => {
  const [l, setLang] = React.useState<Channel | unknown>(null)
  const [a, setAdmin] = React.useState<Channel | unknown>(null)

  const addCategorizeLanguage = useBoundStore((state) => state.addCategorizeLanguage)
  const addGeneralLanguage = useBoundStore((state) => state.addGeneralLanguage)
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
            const adminChannel = socket.channel(`admin:${token}`)
            adminChannel.join().receive('ok', (resp: any) => {
              setAdmin(adminChannel)
              setCurrentUser(resp)
            }).receive('error', (_err: any) => {
              document.location.reload()
            })
          }
        }
      }, 100)
    }
  }, [socket])

  return (
    <QueryClientProvider client={queryClient}>
      <AdminWebSocketContext.Provider value={{ language: l, admin: a }}>
        {children}
      </AdminWebSocketContext.Provider>
    </QueryClientProvider >
  )
}

export function useAdminWebSocket(): AdminWebSocketConnectionData {
  const ctx = React.useContext(AdminWebSocketContext)

  if (!ctx) {
    throw new Error('admin must connect WebSocket!')
  }


  return ctx as AdminWebSocketConnectionData
}
