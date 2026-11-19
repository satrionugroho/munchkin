import { useEffect, useState } from "react"
import Loading from "./components/Loading"

import { Socket } from "phoenix"
import Input from "./components/Input"
import Button from "./components/Button"

const loadOptions = (channel: any) => (
  inputValue: string,
  callback: (options: any) => void
) => {
  if (inputValue.length <= 3) return new Promise((resolve) => resolve([]))

  return new Promise((resolve) => {
    return channel.push(`search:${inputValue.toUpperCase()}`).receive("ok", (test: any) => {
      resolve(test)
    })
  })
}

export default function SearchTicker({ container, socket, token }: { container: HTMLDivElement, socket: any, token: string }) {
  const [channel, setChannel] = useState<Socket | undefined>(undefined)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    if (!channel) {
      const ch = socket.channel(`searchTicker:${token}`)

      ch.join()
        .receive("ok", (_response: any) => {
          setChannel(ch)
          setLoading(false)
        })

    }
  }, [])

  const handleSubmit = (evt: React.SubmitEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const form = new FormData(evt.target)
    const ticker = form.get('ticker')

    window.location.href = `/analyze/${ticker}`
  }

  if (loading) {
    return (
      <Loading />
    )
  }

  return (
    <div className="w-full">

      <form onSubmit={handleSubmit}>
        <Input name="ticker" type="async-select" loadOptions={loadOptions(channel)} placeholder="Search your company" />
        <div className="mt-2">
          <Button title="Search" type="submit" color="info" />
        </div>
      </form>
    </div>
  )
}
