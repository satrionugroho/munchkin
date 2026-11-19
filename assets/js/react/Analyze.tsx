import React, { useEffect, useReducer, useState } from "react"

import { ValuationData, AssetData, CorporateActionData, AssetProps, AnalyzeProps, AnalyzeComponentProps, PriceModelSchema, KeyVal, TabItemProps, LanguageTranslationSchema, CalculationData, AvailableCalculation } from "../interface";

import Statements from "./items/Statements";
import GeneralAsset from "./items/GeneralAsset";
import Overview from "./items/Overview";

import { Socket, Channel } from "phoenix";
import { dataReducer } from "./reducers/valuation_data";
import { languageReducer } from "./reducers/language";
import ValuationItem from "./items/Valuation";
import Tab from "./components/Tab";
import { FundamentalData } from "../models";
import { priceReducer } from "./reducers/price";
import Loading from "./components/Loading";
import { getTranslation } from "./reducers/utils";
import calculationReducer from "./reducers/calculation";
import availableCalculations from "../calculators";
import QualityLayout from "./items/Quality";


function MainComponent({ active, data, translation, price, calculation, calculationDispatch }: AnalyzeComponentProps) {
  if (active === 'statement') {
    return (
      <Statements data={data.fundamental} translation={translation} />
    )
  }

  if (active === 'general') {
    return (
      <GeneralAsset data={data.asset as AssetProps} translation={translation} />
    )
  }

  if (active === 'valuation') {
    return (
      <ValuationItem id="valuation_item" price={price} translation={translation} calculation={calculation} dispatch={calculationDispatch} fundamental={data.fundamental} />
    )
  }

  if (active === 'overview') {
    return (
      <Overview data={price} translation={translation} fundamental={data.fundamental} />
    )
  }

  if (active === 'quality') {
    return (
      <QualityLayout price={price} translation={translation} fundamental={data.fundamental} calculation={calculation} />
    )
  }

  return (
    <div>{active}</div>
  )
}

const initialState: ValuationData = {
  fundamental: [],
  asset: undefined,
  columns: undefined,
  general_data: [],
  corporate_action: [],
}

const initialValuationState: CalculationData = {
  dcf: null,
  ddm: null,
  epv: null,
  peg: null,
  bgf: null,
  am: null,
  evebitda: null,
  nnwc: null,
  ncav: null,
  piotrosky: null,
  yield: null,
  beneish: null,
  altman: null,
  dupont: null,
  unholy: null,
  bs_accrual: null,
  cf_accrual: null,
  sloan: null,
  tlta: null,
  magic_formula: null,
}

const translationState: LanguageTranslationSchema = { general: [], categorize: [] }

const initialPriceState: PriceModelSchema = {} as PriceModelSchema

const calculateValuation = (fundamentals: FundamentalData[], dispatch: Function) => {
  availableCalculations.map((c: AvailableCalculation) => {
    if (c.module) {
      const data = new c.module(fundamentals, {})
      const res = data.calculate()
      dispatch({ type: c.key.toUpperCase(), payload: { raw: data, result: res, params: {} } })
    }
  })
}

const configureChannel = (channel: Channel, dispatchers: { data: Function }, loading: Function) => {
  const datadispatch = dispatchers.data

  channel.on('fundamental', (msg: { fundamental: FundamentalData[] }) => {
    datadispatch({ type: 'FUNDAMENTAL', payload: msg.fundamental })
    loading(false)
  })

  channel.on('asset', (msg: { asset: AssetData }) => {
    datadispatch({ type: 'ASSET', payload: msg.asset })
  })

  channel.on('corporate_action', (msg: { corporate_action: CorporateActionData[] }) => {
    datadispatch({ type: 'CORPORATE_ACTION', payload: msg.corporate_action })
  })
}

const configurePriceChannel = (channel: Channel, dispatch: Function) => {
  channel.on('update', (msg: { price: number, key_stat: Record<string, number> }) => {
    dispatch({ type: 'UPDATE', payload: msg.price })
    dispatch({ type: 'KEYSTAT', payload: msg.key_stat })
  })

  channel.on('init', (msg: PriceModelSchema) => {
    dispatch({ type: 'PUT', payload: msg })
  })
}

export default function Analyze({ container, socket }: AnalyzeProps) {
  const tabs = ['overview', 'general', 'statement', 'valuation', 'quality']

  const [active, setActive] = useState<string>("overview")
  const [loading, setLoading] = useState<boolean>(true)
  const [channel, setChannel] = useState<Socket | undefined>(undefined)
  const [translation, translationDispatch] = useReducer(languageReducer, translationState)
  const [data, dispatch] = useReducer(dataReducer, initialState)
  const [price, dispatchPrice] = useReducer(priceReducer, initialPriceState)
  const ticker = container.dataset.ticker
  const [tabItems, setTabItem] = useState<TabItemProps[]>([])
  const [result, valuationDispatch] = useReducer(calculationReducer, initialValuationState)


  useEffect(() => {
    const hash = document.location.hash
    if (hash && hash !== '') {
      const a = hash.replace('#', '')
      if (tabs.includes(a)) setActive(a)
    } else {
      setActive('overview')
    }

    if (!channel) {
      const ch = socket.channel(`valuation:${ticker}`, {})
      const tt = socket.channel(`language:lobby`)

      configureChannel(ch, { data: dispatch }, setLoading)
      ch.join()
        .receive("ok", (_response: any) => {
          ch.push('get_data', {})
          console.log('connected.!')
        })
        .receive("error", (rejection: any) => {
          console.error(`Unable to join ${ticker}`, rejection);
        })
        .receive("timeout", () => {
          console.log("Networking issue. Still trying to connect...");
        });

      const priceChannel = socket.channel(`price:${ticker}`, {})
      configurePriceChannel(priceChannel, dispatchPrice)
      priceChannel.join()
        .receive("ok", (response: PriceModelSchema) => {
          dispatchPrice({ type: 'PUT', payload: response })

          priceChannel.push('get', {})
        })
        .receive("error", (_resp: any) => { })
        .receive("timeout", (_resp: any) => { })

      setChannel(ch)

      tt.on('language', (msg: { languages: KeyVal[], segmented: KeyVal[] }) => {
        translationDispatch({ type: 'GENERAL', payload: msg.languages })
        translationDispatch({ type: 'CATEGORIZE', payload: msg.segmented })

        const tI: TabItemProps[] = tabs.map(t => {
          return {
            id: t,
            name: getTranslation(msg.languages, `${t}_tab`),
            color: 'primary'
          }
        })
        setTabItem(tI)

        setTimeout(() => {
          setLoading(false)
        }, 1000)
      })

      tt.join()
        .receive("ok", (_resp: any) => {
        })
    }

    if (data.fundamental.length > 0) {
      calculateValuation(data.fundamental, valuationDispatch)
    }
  }, [ticker, data])

  const handleClick = (id: string) => {
    if (id === 'overview') {
      document.location.hash = ''
    } else {
      document.location.hash = id
    }
    setActive(id)
  }

  if (loading || tabItems.length === 0) {
    return (
      <Loading />
    )
  }

  return (
    <div className="w-full">
      <Tab id="analyze_main" items={tabItems} active={active} onClick={handleClick}>
        <div className="mt-4 w-full">
          <MainComponent active={active} translation={translation} price={price} data={data} calculation={result} calculationDispatch={valuationDispatch} />
        </div>
      </Tab>
    </div>
  )
}
