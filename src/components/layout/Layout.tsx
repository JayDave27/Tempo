import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  return (
    <div className="min-h-screen bg-background font-sans pl-60">
      <Sidebar />
      <div className="w-full">
        <Header />
        <main className="px-12 pb-12 max-w-6xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
