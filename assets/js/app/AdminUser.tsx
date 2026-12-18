import { Outlet } from "react-router"
import Loading from "../components/Loading"
import { useBoundStore } from "../stores"
import { SidebarItemProps } from "../interface"
import { getTranslation } from "../utils"
import Sidebar from "../components/Sidebar"
import { NotificationContextProvider } from "../contexts/notification"

export default function AdminUserApp() {
  const languages = useBoundStore((state) => state.language)

  const paths: SidebarItemProps[] = [
    { key: 'home', ref: '/admin', title: getTranslation(languages.general, "home"), icon: 'home', prefix: "admin" },
    { key: 'user', ref: '/admin/users', title: getTranslation(languages.general, "users"), icon: 'users', prefix: "admin" },
  ]

  const bottomPaths: SidebarItemProps[] = [
    { key: 'settings', ref: '/admin/settings', title: getTranslation(languages.general, "settings"), icon: 'setting', prefix: "admin" },
    { key: 'logout', ref: '/admin/logout', title: getTranslation(languages.general, "logout"), icon: 'logout', prefix: "admin", method: "POST" },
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
        <Sidebar paths={paths} caption={getTranslation(languages.general, 'admin_dashboard')} bottomPaths={bottomPaths} />
      </header>
    </div>
  )
}
