import { NavLink } from 'react-router-dom'
import { useUser, useClerk } from '@clerk/clerk-react'
import { useAuthBridge } from '@/hooks/useAuthBridge'
import {
  LayoutGrid, CheckSquare, Users, FolderOpen, FileText,
  DollarSign, CreditCard, Calendar, UserPlus, Settings,
  LogOut, ChevronDown,
} from 'lucide-react'

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
      { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
    ],
  },
  {
    label: 'Manage',
    items: [
      { to: '/clients', icon: Users, label: 'Clients' },
      { to: '/cases', icon: FolderOpen, label: 'Cases' },
      { to: '/documents', icon: FileText, label: 'Documents' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/fees/invoices', icon: DollarSign, label: 'Invoices' },
      { to: '/fees/payments', icon: CreditCard, label: 'Payments' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/calendar', icon: Calendar, label: 'Calendar' },
      { to: '/team', icon: UserPlus, label: 'Team' },
      { to: '/settings/firm', icon: Settings, label: 'Settings' },
    ],
  },
]

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0] ?? '').join('').toUpperCase()
}

export function Sidebar() {
  const { user: clerkUser } = useUser()
  const { signOut } = useClerk()
  const { workspace } = useAuthBridge()

  return (
    <aside className="hidden lg:flex w-[250px] flex-shrink-0 flex-col bg-sidebar-bg border-r border-white/[0.06] sticky top-0 h-screen overflow-y-auto">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-[18px] py-5 border-b border-white/[0.06]">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-300 flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <path d="M4 19c0 0 3-8 10-11s7 2 7 2" />
            <circle cx="21" cy="10" r="2" fill="white" stroke="none" />
          </svg>
        </div>
        <span className="font-display text-lg font-semibold text-white">
          CA<span className="text-brand-300">Flow</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="pt-3 pb-1">
            <div className="px-[18px] pb-2 text-[9px] font-mono uppercase tracking-[0.1em] text-white/20">
              {section.label}
            </div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-[18px] py-[9px] text-[13px] border-l-2 transition-all duration-100 ${
                    isActive
                      ? 'text-sidebar-accent border-sidebar-accent bg-sidebar-active font-medium'
                      : 'text-sidebar-text border-transparent hover:text-white/85 hover:bg-sidebar-hover'
                  }`
                }
              >
                <item.icon className="h-4 w-4 flex-shrink-0 opacity-70" />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="mt-auto border-t border-white/[0.06] px-[18px] py-3.5 flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-300 flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0">
          {getInitials(clerkUser?.fullName ?? 'U')}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12.5px] font-medium text-white/80 truncate">
            {clerkUser?.fullName ?? 'User'}
          </div>
          <div className="text-[10px] font-mono text-white/30 uppercase tracking-[0.06em]">
            {workspace?.plan ?? 'starter'} · {workspace?.planStatus ?? 'trial'}
          </div>
        </div>
        <button
          onClick={() => signOut()}
          className="p-1 rounded text-white/30 hover:text-white/60 transition-colors"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  )
}
