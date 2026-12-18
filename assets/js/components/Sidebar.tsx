import { Form, NavLink, useLocation } from "react-router";
import { SidebarItemProps, SidebarProps } from "../interface";
import Icon from "./Icon";

import { closest } from 'fastest-levenshtein'

import { useEffect, useState } from "react";

function SidebarItem({ href, title, icon, active = false, isActive = false, method }: { href: string, title: string, active?: boolean, icon?: string, prefix?: string, isActive: boolean, method?: string }) {
  const [token, setToken] = useState<string>('')

  useEffect(() => {
    if (method?.toLowerCase() === 'post') {
      const t = document.querySelector('meta[name="csrf-token"]')
      if (t) {
        const v = t.getAttribute('content')
        if (v) setToken(v)
      }
    }
  }, [])

  if (method?.toLowerCase() === 'post') return (
    <li>
      <form method="post" action={href} className="flex p-0">
        <input type="hidden" name="_csrf_token" value={token} />
        <button type="submit" className="py-4 px-5 grid flex-start gap-2 cursor-pointer grid-flow-col" style={{ 'gridAutoColumns': 'minmax(auto, max-content) auto max-content' }}>
          {icon && (
            <Icon type={icon} />
          )}
          <span className={`ml-2 font-bold ${active ? 'font-bold' : 'font-normal'}`}>{title}</span>
        </button>
      </form>
    </li>
  )

  return (
    <li>
      <NavLink to={href} className={() => isActive ? "bg-primary px-5 py-4" : "py-4 px-5"}>
        {icon && (
          <Icon type={icon} />
        )}
        <span className={`ml-2 font-bold ${active ? 'font-bold' : 'font-normal'}`}>{title}</span>
      </NavLink>
    </li>
  )
}

export default function Sidebar({ caption, paths, bottomPaths }: SidebarProps) {
  const { pathname } = useLocation()
  const [active, setActive] = useState<string>('')

  useEffect(() => {
    const links = paths.map(p => p.ref)
    const match = closest(pathname, links)

    setActive(match)
  }, [pathname])

  return (
    <div className="menu bg-base-200 rounded-box w-56 min-h-full flex justify-between">
      <div>
        <div className="flex flex-col items-center">
          <div><img src="/images/logo.png?v=1" rel="preload" alt="munchkin-logo" className="size-40" /></div>
          {typeof caption === 'string' && (
            <h1 className="cursor-default font-bold text-xl mt-4">{caption}</h1>
          ) || (
              <>{caption}</>
            )}
        </div>
        <ul className="mt-6">
          {paths.map((value: SidebarItemProps) => (
            <SidebarItem href={value.ref} title={value.title} key={`sidebar_${value.key}`} icon={value.icon} prefix={value.prefix} isActive={value.ref === active} method={value.method} />
          ))}
        </ul>
      </div>
      <div>
        {bottomPaths && (
          <ul>
            {bottomPaths.map((value: SidebarItemProps) => (
              <SidebarItem href={value.ref} title={value.title} key={`sidebar_${value.key}`} icon={value.icon} prefix={value.prefix} isActive={value.ref === active} method={value.method} />
            ))}
          </ul>
        )}
        <div className="border-t border-base-100">&nbsp;</div>
      </div>
    </div>
  )
}
