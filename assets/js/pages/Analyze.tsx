import { useBoundStore } from "../stores"

import { getTranslation } from "../utils"
import Button from "../components/Button"
import Input from "../components/Input"

import { useNavigate } from "react-router"
import { useWebSocket } from "../contexts/socket"
import TradingViewWidget from "../widgets/trading_view"
import { useRef } from "react"
import useTitle from "../components/Title"

const loadOptions = (channel: any) => (
  inputValue: string,
  _callback: (options: any) => void
) => {
  if (inputValue.length <= 3) return new Promise((resolve) => resolve([]))


  return new Promise((resolve) => {
    return channel.push(`search:${inputValue.toUpperCase()}`).receive("ok", (test: any) => {
      resolve(test)
    })
  })
}

export default function Analyze() {
  const translation = useBoundStore((state) => state.language)
  const sock = useWebSocket()
  const navigate = useNavigate()
  const widgetRef = useRef<HTMLDivElement>(null)

  useTitle(getTranslation(translation.general, 'analyze_pages_title'))

  const handleSearch = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const form = new FormData(evt.target)
    const ticker = form.get('ticker')
    navigate(`/analyze/${ticker}`)
  }

  return (
    <div className="w-full">
      <div className="w-full mt-5">
        <h1 className="w-full mb-2 text-2xl font-bold">{getTranslation(translation.general, 'idx_chart_data')}</h1>

        <div className="w-full mt-5">
          <form onSubmit={handleSearch}>
            <Input name="ticker" type="async-select" loadOptions={loadOptions(sock.search)} placeholder="Search your company" />
            <div className="mt-2">
              <Button title={getTranslation(translation.general, "analyze")} type="submit" color="primary" />
            </div>
          </form>
        </div>

        <div className="w-full h-[40vh] mt-6" ref={widgetRef}>
          <TradingViewWidget symbol="IDX:COMPOSITE" type="advanced" container={widgetRef.current as HTMLDivElement} enabled />
        </div>

        <div id="idx-performance" className="mt-6 w-full">
          <h1 className="font-bold text-lg py-4">{getTranslation(translation.general, 'idx_performance')}</h1>
        </div>
      </div>
    </div>
  )
}
