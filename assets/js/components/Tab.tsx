import { useEffect, useState } from "react";
import { TabItemProps, TabProps } from "../interface";

function TabItem({ activated, onClick, name, id, kind = 'plain' }: TabItemProps) {
  const [typeClass, setType] = useState<string>('bg-base-100')
  const [inactiveClass, setSecondary] = useState<string>('bg-base-100')

  useEffect(() => {
    switch (kind) {
      case 'accent':
        setType('bg-lime-500')
        setSecondary('bg-lime-900')
        break;
      case 'success':
        setType('bg-green-500')
        setSecondary('bg-green-900')
        break;
      case 'info':
        setType('bg-sky-500')
        setSecondary('bg-sky-900')
        break;
      case 'warning':
        setType('bg-yellow-500')
        setSecondary('bg-yellow-900')
        break;
      case 'secondary':
        setType('bg-secondary')
        setSecondary('bg-secondary')
        break;
      case 'primary':
        setType('bg-violet-500')
        setSecondary('bg-violet-900')
        break;
      case 'error':
        setType('bg-rose-500')
        setSecondary('bg-rose-900')
        break;
      case 'heroic':
        setType('bg-purple-500')
        setSecondary('bg-purple-900')
        break;
    }
  }, [kind])

  return (
    <a role="tab" className={activated === id ? `tab tab-active ${typeClass} cursor-auto` : `tab ${inactiveClass}`} onClick={onClick}>{name}</a>
  )
}

export default function Tab({ id, active, items, children, onClick, type = 'plain' }: TabProps) {
  const [tabType, setTabType] = useState<string>('')

  const handleClick = (tabId: string) => (_evt: any) => {
    if (onClick) {
      if (active.toLowerCase() !== tabId.toLowerCase()) {
        onClick(tabId)
      }
    }
  }

  useEffect(() => {
    if (type === 'box') setTabType('tabs-box')
    if (type === 'border') setTabType('tabs-border')
    if (type === 'lift') setTabType('tabs-lift')
  }, [type])

  return (
    <div className="w-full" id={id}>
      <div role="tablist" className={`${tabType} tabs overflow-x-auto w-full`}>
        {items.map((item, key) => (
          <TabItem name={item.name} activated={active} id={item.id} kind={item.color} background={item.background} onClick={handleClick(item.id)} key={`${id}_${key}`} />
        ))}
      </div>

      <div id={`${id}-main`} className="w-full">
        {children}
      </div>
    </div>
  )
}
