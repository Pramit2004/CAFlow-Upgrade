import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import {
  Menu, X, LayoutGrid, CheckSquare, Users, FolderOpen,
  FileText, DollarSign, Calendar, UserPlus, Settings, LogOut,
} from 'lucide-react'

const MOBILE_NAV = [
  { to: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/cases', icon: FolderOpen, label: 'Cases' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/fees/invoices', icon: DollarSign, label: 'Invoices' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/team', icon: UserPlus, label: 'Team' },
  { to: '/settings/firm', icon: Settings, label: 'Settings' },
]

export function MobileHeader() {
  const [open, setOpen] = useState(false)
  const { signOut } = useClerk()

  return (
    <div className="lg:hidden sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3 bg-surface-2 border-b border-default">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-brand-600 to-brand-300 flex items-center justify-center">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 19c0 0 3-8 10-11s7 2 7 2" />
              <circle cx="21" cy="10" r="2" fill="white" stroke="none" />
            </svg>
          </div>
          <span className="font-display text-base font-semibold">
            CA<span className="text-brand-500">Flow</span>
          </span>
        </div>
        <button onClick={() => setOpen(!open)} className="p-1">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full bg-surface-2 border-b border-default shadow-lg z-50 max-h-[70vh] overflow-y-auto">
          <nav className="py-2">
            {MOBILE_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3 text-sm transition-colors ${
                    isActive ? 'text-brand-500 bg-brand-50 dark:bg-brand-500/10 font-medium' : 'text-secondary hover:bg-surface-3'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-default px-5 py-3">
            <button
              onClick={() => { signOut(); setOpen(false) }}
              className="flex items-center gap-3 text-sm text-secondary hover:text-red-500 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
