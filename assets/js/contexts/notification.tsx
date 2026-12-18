import React from 'react'

import { DefaultNotification } from "../interface";
import Notification from '../components/Notification';

const NotificationContext = React.createContext<Function | unknown>(null)

interface NotificationDataState {
  body: string;
  title: string;
  id?: string;
  type?: DefaultNotification;
}

interface NotificationState {
  data: NotificationDataState[]
  shown: boolean;
}

type NotificationAction =
  | { type: 'INSERT', payload: NotificationDataState[] }
  | { type: 'REMOVE', payload: string }
  | { type: 'RESET' }

const initialState: NotificationState = {
  data: [],
  shown: false
}

function reducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'INSERT':
      const newNotif = action.payload.map(n => {
        const id = Math.random().toString(36).substring(2, 12)
        return {
          ...n,
          id,
        }
      })

      return {
        ...state,
        data: [...state.data, ...newNotif],
        shown: true
      }

    case 'REMOVE':
      const data = state.data.filter(f => f.id !== action.payload)

      return {
        ...state,
        data,
        shown: data.length !== 0
      }
    case 'RESET':
      return {
        data: [],
        shown: false
      }

    default:
      return state
  }
}

export const NotificationContextProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, dispatch] = React.useReducer(reducer, initialState)

  return (
    <NotificationContext.Provider value={dispatch}>
      {notifications.shown && (
        <div className='fixed top-4 flex flex-col right-4 z-40 max-w-[400px]'>
          {notifications.data.map(notif => (
            <Notification type={notif.type} key={notif.id} title={notif.title} body={notif.body} onClose={() => dispatch({ type: 'REMOVE', payload: notif.id as string })} />
          ))}
        </div>
      )}

      <>
        {children}
      </>
    </NotificationContext.Provider>
  )
}

export function useNotification(): Function {
  const ctx = React.useContext(NotificationContext)

  if (!ctx) {
    throw new Error('must connect WebSocket!')
  }

  return ctx as Function
}
