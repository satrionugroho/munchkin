import { useEffect, useState } from "react";
import { TabItemProps, TabProps } from "../../interface";

function TabItem({ activated, onClick, name, id, kind = 'plain', background = 'bg-base-100' }: TabItemProps) {
  if (kind === 'accent') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-accent cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'success') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-success cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'info') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-info cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'warning') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-warning cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'secondary') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-secondary cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'primary') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-primary cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  if (kind === 'error') return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active bg-error cursor-auto' : background}`} onClick={onClick}>{name}</a>
  )

  return (
    <a role="tab" className={`tab ${activated === id ? 'tab-active' : background}`} onClick={onClick}>{name}</a>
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
