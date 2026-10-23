import { useEffect, useState } from "react";
import { AssetProps, GeneralAssetProps, KeyVal, ListItemProps } from "../../interface";
import List from "../components/List";
import { getTranslation } from "../reducers/utils";
import Loading from "../components/Loading";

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

export default function GeneralAsset({ data, translation }: GeneralAssetProps) {
  const [displayed, setDisplay] = useState<Array<ListItemProps>>([])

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
