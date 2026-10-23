import { useEffect, useReducer, useState } from "react";
import { Socket, Channel } from "phoenix";

import { DetailedTransactionData, KeyVal, LanguageTranslationSchema, TabItemProps, TransactionData, TransactionProps, TransactionStateData } from "../interface";
import transactionReducer from "./reducers/transaction";
import TransactionList from "./items/TransactionList";
import Tab from "./components/Tab";
import { languageReducer } from "./reducers/language";
import Loading from "./components/Loading";
import Stat from "./components/Stat";
import { getTranslation } from "./reducers/utils";

const initialState: TransactionStateData = {
  pending: null,
  executed: null,
  ongoing: null,
  queue: null,
  detailed: undefined,
  total_transaction: 0,
}

const languageState: LanguageTranslationSchema = {
  general: [],
  categorize: []
}


const configureChannel = (channel: Channel, dispatchers: { dispatch: Function }, _setLoading: Function) => {
  const dispatch = dispatchers.dispatch

  channel.on('pending', (msg: { transactions: TransactionData[] }) => {
    dispatch({ type: 'pending', payload: msg.transactions })
  })

  channel.on('executed', (msg: { transactions: TransactionData[] }) => {
    dispatch({ type: 'executed', payload: msg.transactions })
  })

  channel.on('queue', (msg: { transactions: TransactionData[] }) => {
    dispatch({ type: 'queue', payload: msg.transactions })
  })

  channel.on('ongoing', (msg: { transactions: TransactionData[] }) => {
    dispatch({ type: 'ongoing', payload: msg.transactions })
  })

  channel.on('stats', (msg: { detailed: DetailedTransactionData, total_transaction: number }) => {
    dispatch({ type: 'detailed', payload: msg.detailed })
    dispatch({ type: 'total_transaction', payload: msg.total_transaction })
  })
}

export default function Transaction({ container, socket }: TransactionProps) {
  const statuses: string[] = ['pending', 'queue', 'ongoing', 'executed']
  const [tabItems, setTabItems] = useState<TabItemProps[]>([])
  const [transaction, transactionDispatch] = useReducer(transactionReducer, initialState)
  const [translation, translationDispatch] = useReducer(languageReducer, languageState)
  const [stats, setStats] = useState<any[]>([])
  const [active, setActive] = useState<string>("executed")
  const [loading, setLoading] = useState<boolean>(true)
  const [dataLoading, setDataLoading] = useState<boolean>(true)
  const [channel, setChannel] = useState<Socket | undefined>(undefined)


  useEffect(() => {
    if (!channel) {
      const id = container.dataset.userId
      const ch = socket.channel(`transaction:${id}`)
      const tt = socket.channel(`language:lobby`)
      configureChannel(ch, { dispatch: transactionDispatch }, setLoading)
      ch.join()
        .receive("ok", (_response: any) => {
          ch.push(`get_${active}`)
          ch.push(`get_stats`)
          setChannel(ch)
        })

      tt.on('language', ({ languages }: { languages: KeyVal[] }) => {
        translationDispatch({ type: 'GENERAL', payload: languages })


        const tS: TabItemProps[] = statuses.map(s => {
          const l = languages.find(f => f.key === s)
          if (l) return {
            name: l.label,
            id: l.key,
            color: 'primary'
          } as TabItemProps

          return {
            name: '',
            id: ''
          }
        })

        setTabItems(tS)

        setTimeout(() => {
          setLoading(false)
        }, 1000)
      })

      tt.join()
        .receive("ok", (_resp: any) => {
        })
    }

    const stats = [
      {
        title: getTranslation(translation.general, "transaction_primary_title"),
        subtitle: getTranslation(translation.general, "transaction_primary_subtitle"),
        value: transaction.detailed?.total_transaction,
        description: getTranslation(translation.general, "transaction_primary_description")
      },
      {
        title: getTranslation(translation.general, "transaction_current_title"),
        subtitle: getTranslation(translation.general, "transaction_current_subtitle"),
        value: transaction.total_transaction,
        description: getTranslation(translation.general, "transaction_current_description"),
        background: 'bg-info'
      },
    ]
    setStats(stats)

  }, [translation, transaction])

  const handleClick = (type: string) => {
    setDataLoading(true)
    setActive(type)
  }

  if (loading) {
    return (
      <Loading />
    )
  }

  return (
    <div>
      <Stat items={stats} />

      <div className="mt-4">
        <Tab id="transaction_type" onClick={handleClick} active={active} items={tabItems}>
          <TransactionList channel={channel} type={active} data={transaction} languages={translation} loading={dataLoading} setLoading={setDataLoading} />
        </Tab>
      </div>
    </div>
  )
}
