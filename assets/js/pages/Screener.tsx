import useTitle from "../components/Title"
import { useBoundStore } from "../stores"
import { getTranslation } from "../utils"
import { useWebSocket } from "../contexts/socket"
import { useQuery } from "@tanstack/react-query"
import Loading from "../components/Loading"

export default function Screener() {
  const sock = useWebSocket()
  const translation = useBoundStore((state) => state.language)

  useTitle(getTranslation(translation.general, 'screener_pages_title'))
  const { data, isPending } = useQuery({
    queryKey: ['screener'],
    queryFn: async () => {
      return new Promise<any>((resolve) => {
        sock.user.push('screener', {}).receive('ok', (msg: any) => {
          resolve(msg)
        })
      })
    }
  })

  if (isPending) return (
    <Loading />
  )

  console.log({ data })

  return (
    <div className="w-full">
      <div>Filter</div>
      <div>Table</div>
    </div>
  )
}
