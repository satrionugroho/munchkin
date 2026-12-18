import { GeneralHook } from '../interface'
import { createRoot, Root } from 'react-dom/client'
import EndUserApp from './EndUser'
import { WebSocketProvider } from '../contexts/socket'
import { AdminWebSocketProvider } from '../contexts/admin_socket'

import React from 'react'
import { Socket } from 'phoenix'
import { createBrowserRouter, RouterProvider } from 'react-router'

import Analyze from '../pages/Analyze'
import AnalyzeDetail from '../pages/AnalyzeDetail'
import Overview from '../pages/Overview'
import Transaction from '../pages/Transaction'
import Portfolio from '../pages/Portfolio'
import Screener from '../pages/Screener'
import AdminUserApp from './AdminUser'

import Admin from '../pages/admins'

function elem(el: HTMLDivElement, socketRef: string): {
  root: Root | unknown,
  socket: Socket | unknown,
  token: string | unknown,
} {
  const root = createRoot(el)
  if (!root) {
    console.log('cannot initialize the application', { error: 'container not found' })
    return { root: undefined, socket: undefined, token: undefined }
  }

  const tokenEl = document?.querySelector("meta[name='csrf-token']")
  if (!tokenEl) {
    console.log('cannot start the application', { error: 'token is missing' })
    return { root: undefined, socket: undefined, token: undefined }
  }

  const token = tokenEl.getAttribute("content")
  const socket = new Socket(socketRef, { params: { _csrf_token: token } })

  const userToken = el.dataset.id as string

  return { root, socket, token: userToken }
}

export const ReactEndUserAppHook = {
  mounted(this: GeneralHook) {
    const socketRef = '/socket'
    const router = createBrowserRouter([
      {
        Component: EndUserApp,
        children: [
          { index: true, Component: Overview },
          { path: 'analyze', Component: Analyze },
          { path: 'analyze/:ticker', Component: AnalyzeDetail },
          { path: 'transactions', Component: Transaction },
          { path: 'portfolio', Component: Portfolio },
          { path: 'screener', Component: Screener },
        ]
      }
    ])

    const { root, socket, token } = elem(this.el as HTMLDivElement, socketRef)

    if (!root || !socket || !token) {
      console.error('cannot start the application')
      return
    }

    return (root as Root).render(
      <React.StrictMode>
        <WebSocketProvider socket={socket as Socket} token={token as string}>
          <RouterProvider router={router} />
        </WebSocketProvider>
      </React.StrictMode>
    )
  }
}

export const ReactAdminAppHook = {
  mounted(this: GeneralHook) {
    const socketRef = '/admin_socket'
    const adminRouter = createBrowserRouter([
      {
        path: '/admin',
        Component: AdminUserApp,
        children: [
          { index: true, Component: Admin.Overview },
          {
            path: 'users',
            children: [
              { index: true, Component: Admin.User },
              { path: ':user_id', Component: Admin.UserDetail }
            ]
          },
          { path: 'logout', Component: Admin.Logout }
        ]
      }
    ])

    const { root, socket, token } = elem(this.el as HTMLDivElement, socketRef)

    if (!root || !socket || !token) {
      console.error('cannot start the application')
      return
    }

    return (root as Root).render(
      <React.StrictMode>
        <AdminWebSocketProvider socket={socket as Socket} token={token as string}>
          <RouterProvider router={adminRouter} />
        </AdminWebSocketProvider>
      </React.StrictMode>
    )
  }
}
