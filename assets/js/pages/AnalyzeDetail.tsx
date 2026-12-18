import { useEffect, useState } from "react"
import { useBoundStore } from "../stores"

import Tab from "../components/Tab"
import { TabItemProps } from "../interface"
import { getTranslation } from "../utils"
import Statements from "./items/statement"
import { useLocation, useNavigate, useParams } from "react-router"
import { useWebSocket } from "../contexts/socket"
import GeneralAsset from "./items/GeneralAsset"
import Overview from "./items/Overview"
import Loading from "../components/Loading"
import Valuation from "./items/Valuation"
import QualityLayout from "./items/Quality"
import { changeTitle } from "../components/Title"
import { useQuery } from "@tanstack/react-query"

function MainComponent({ active }: { active: string }) {
  if (active === 'statement') return (
    <Statements />
  )

  if (active === 'general') return (
    <GeneralAsset />
  )

  if (active === 'overview') return (
    <Overview />
  )

  if (active === 'valuation') return (
    <Valuation />
  )

  if (active === 'quality') return (
    <QualityLayout />
  )

  return (
    <div>{active}</div>
  )
}

export default function AnalyzeDetail() {
  const tabs = ['overview', 'general', 'statement', 'valuation', 'quality']

  const languages = useBoundStore((state) => state.language)
  const addAsset = useBoundStore((state) => state.addAsset)
  const addFundamental = useBoundStore((state) => state.addFundamentals)
  // const addCorporateAction = useBoundStore((state) => state.addCorporateActions)

  const params = useParams()
  const loc = useLocation()
  const nav = useNavigate()
  const sock = useWebSocket()

  const [active, setActive] = useState<string>('')
  const [tabItems, setTabItem] = useState<TabItemProps[]>([])

  const { isPending } = useQuery({
    queryKey: ['fundamental'],
    queryFn: async () => {
      return new Promise((resolve) => {
        sock.asset.push('asset', params).receive('ok', (resp: { asset: any, ticker: string }) => {
          addAsset(resp.asset, resp.ticker)
          changeTitle(`${getTranslation(languages.general, 'analyze_detail_pages_title')} ${resp.asset.name}`)

          sock.asset.push('fundamental', params).receive('ok', (resp2: { fundamental: any }) => {
            addFundamental(resp2.fundamental)

            resolve(true)
          }).receive('error', (msg: any) => {
            console.warn('error while getting fundamental', { msg })
          })

        }).receive('error', (msg: any) => {
          console.warn('error while getting asset data', { msg })
        })
      })
    }
  })

  useEffect(() => {
    const tI: TabItemProps[] = tabs.map(t => {
      return {
        id: t,
        name: getTranslation(languages.general, `${t}_tab`),
        color: 'primary'
      }
    })
    setTabItem(tI)

    if (loc) {
      const a = loc.hash.replace('#', '')
      if (a === '') {
        setActive('overview')
      } else {
        tabs.includes(a) ? setActive(a) : setActive('error')
      }
    }

  }, [params, loc])

  const handleClick = (id: string) => {
    if (id && id.toLowerCase() === 'overview') {
      nav({ pathname: loc.pathname })
    } else {
      nav({
        pathname: loc.pathname,
        hash: `#${id}`
      })
    }
  }

  if (isPending || active === '') return (
    <Loading />
  )

  if (active === 'error') return (
    <div>Error</div>
  )

  return (
    <div className="w-full">
      <Tab id="analyze_main" items={tabItems} active={active} onClick={handleClick}>
        <div className="mt-4 w-full">
          <MainComponent active={active} />
        </div>
      </Tab>
    </div>
  )
}
