import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Play, Clock, TrendingUp, User, Settings } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useSession } from '../../hooks/useSession'

const bottomNavItems = [
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  const { activeSession } = useSession()
  const hasActiveSession = activeSession.session !== null

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: hasActiveSession ? '/session/active' : '/start-session', icon: Play, label: 'Start Session' },
    { to: '/history', icon: Clock, label: 'History' },
    { to: '/insights', icon: TrendingUp, label: 'Insights' },
  ]

  return (
    <aside className="w-60 bg-white h-screen flex flex-col fixed left-0 top-0 border-r border-border">
      <div className="p-10 mb-2">
        <h1 className="text-[1.35rem] font-bold text-text-primary tracking-tight">Tempo</h1>
      </div>

      <nav className="flex-1">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-4 px-10 py-3.5 rounded-none text-[13px] transition-colors relative',
                    isActive
                      ? 'bg-[#F8FAF9] text-text-primary font-semibold'
                      : 'text-text-muted hover:bg-gray-50 hover:text-text-primary font-medium'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-text-muted")} />
                    {item.label}
                    {isActive && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="pb-10 border-t border-border pt-6">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-4 px-10 py-3.5 rounded-none text-[13px] transition-colors relative',
                    isActive
                      ? 'bg-[#F8FAF9] text-text-primary font-semibold'
                      : 'text-text-muted hover:bg-gray-50 hover:text-text-primary font-medium'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-text-muted")} />
                    {item.label}
                    {isActive && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
