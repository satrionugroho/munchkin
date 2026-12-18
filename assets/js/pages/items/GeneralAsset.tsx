
import { useEffect, useState } from "react";
import { AssetData, AssetProps, GeneralAssetProps, KeyVal, ListItemProps } from "../../interface";
import { getTranslation } from "../../utils";
import Loading from "../../components/Loading";
import List from "../../components/List";
import { useBoundStore } from "../../stores";

const getValue = (data: AssetProps, key: string): string => {
  if (key === 'id') return `${data.name} (${data.id})`
  if (key === 'address') return data.address
  if (key === 'email') return data.email
  if (key === 'type') return data.type_id?.label as string
  if (key === 'industry') return `${data.industry} (${data.subindustry})`
  if (key === 'sector') return `${data.sector} (${data.subsector})`

  return ''
}

const assetsData = ["id", "address", "email", "type", "industry", "sector"]

const parseGeneralAsset = (data: AssetProps, items: KeyVal[]): ListItemProps[] => {
  return assetsData.map((item) => (
    { key: getTranslation(items, item), value: getValue(data, item) } as ListItemProps
  ))
}

export default function GeneralAsset() {
  const [displayed, setDisplay] = useState<Array<ListItemProps>>([])

  const data = useBoundStore((state) => state.asset as AssetData)
  const translation = useBoundStore((state) => state.language)

  useEffect(() => {
    if (data) {
      const parsed: Array<ListItemProps> = parseGeneralAsset(data, translation.general)
      setDisplay(parsed)
    }
  }, [data])


  if (!data) return (
    <Loading />
  )

  return (
    <div className="w-full grid grid-cols-2 gap-4">
      <div id="general-data">
        <List id="general-data-items" items={displayed} title={getTranslation(translation.general, "general_information")} />
      </div>
      <div id="announcements">
        <h1>Announcements</h1>
      </div>
    </div>
  )
}
