import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { MobileHeader } from './MobileHeader'

export function AppShell() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <MobileHeader />
        <main className="flex-1 px-4 py-5 lg:px-8 lg:py-7 max-w-[1100px]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
