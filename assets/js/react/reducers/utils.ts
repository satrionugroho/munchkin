import { KeyVal, NormalizedLabel } from "../../interface";

export function getTranslation(translations: NormalizedLabel[] | KeyVal[], key: string): string {
  const data = translations.find(t => t.id === key)
  if (data && data.name) return data.name

  const d = data as KeyVal
  if (d && d.label) return d.label

  const k = (translations as KeyVal[]).find(t => t.key === key)
  if (k) {
    if (k.name) return k.name
    return k.label as string
  }

  return '-'
}
