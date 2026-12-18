import { getTranslation } from "../utils"
import Sidebar from "../components/Sidebar"

import { useBoundStore } from "../stores"
import { Outlet } from "react-router"
import { SidebarItemProps } from "../interface"
import Loading from "../components/Loading"
import { NotificationContextProvider } from "../contexts/notification"

export default function EndUserApp() {
  const languages = useBoundStore((state) => state.language)
  const user = useBoundStore((state) => state.currentUser)

  const paths: SidebarItemProps[] = [
    { key: 'home', ref: '/', title: getTranslation(languages.general, "home"), icon: 'home' },
    { key: 'analyze', ref: '/analyze', title: getTranslation(languages.general, "analyze"), icon: 'document-magnifying-glass' },
    { key: 'screener', ref: '/screener', title: getTranslation(languages.general, "screener"), icon: 'viewfinder-circle' },
    { key: 'portfolio', ref: '/portfolio', title: getTranslation(languages.general, "portfolio"), icon: 'presentation-chart-line' },
    { key: 'transactions', ref: '/transactions', title: getTranslation(languages.general, "transactions"), icon: 'document-text' },
    { key: 'report', ref: '/reports', title: getTranslation(languages.general, "reports"), icon: 'document-chart-bar' },
  ]

  const bottomPaths: SidebarItemProps[] = [
    { key: 'settings', ref: '/settings', title: getTranslation(languages.general, "settings"), icon: 'setting' },
    { key: 'logout', ref: '/logout', title: getTranslation(languages.general, "logout"), icon: 'logout', method: "POST" },
  ]

  if (languages.general.length === 0) return (
    <Loading type='screen' />
  )

  return (
    <div className="drawer drawer-open">
      <input id="mainDrawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col justify-between">
        <main className="w-full flex flex-start px-4 py-6 bg-base-300 flex-col">
          <NotificationContextProvider>
            <Outlet />
          </NotificationContextProvider>
        </main>

        <footer className="footer sm:footer-horizontal footer-central bg-base-300 text-base-content pb-6 pt-8 flex justify-center">
          <aside>
            <p>Copyright © 2025 - All right reserved by ACME Industries Ltd</p>
          </aside>
        </footer>
      </div>
      <header id="drawer" className="drawer-side">
        <Sidebar paths={paths} caption={
          <div className="w-full cursor-default mt-4 text-center">
            <h1 className="font-bold text-xl">{getTranslation(languages.general, "dashboard")}</h1>
            <h2 className="font-bold text-lg mt-2">
              <span className="after:content-[',']">{getTranslation(languages.general, "welcome")}</span>
              <span className="ml-1">{user.firstname}</span>
            </h2>
          </div>
        }
          bottomPaths={bottomPaths} />
      </header>
    </div>
  )
}
