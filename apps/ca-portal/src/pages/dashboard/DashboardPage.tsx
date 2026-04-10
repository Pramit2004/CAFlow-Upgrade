import { useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthBridge } from '@/hooks/useAuthBridge'
import { api } from '@/services/api'
import {
  Users, FolderOpen, FileText, AlertCircle,
  CheckCircle2, Phone, ArrowRight, Plus,
} from 'lucide-react'

interface DashboardData {
  stats: {
    totalClients: number
    activeCases: number
    pendingDocs: number
    overdueCases: number
    newClientsThisMonth: number
  }
  upcomingDeadlines: Array<{
    id: string
    title: string
    serviceType: string
    status: string
    deadline: string
    clientName: string
    daysLeft: number
  }>
  myTasks: Array<{
    id: string
    title: string
    type: string
    status: string
    dueDate: string | null
  }>
}

const TASK_ICONS: Record<string, { icon: React.ElementType; bg: string; text: string; label: string }> = {
  todo: { icon: CheckCircle2, bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-500', label: 'To-do' },
  call_client: { icon: Phone, bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', label: 'Call client' },
  internal_review: { icon: FileText, bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', label: 'Review' },
  waiting_client: { icon: Phone, bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', label: 'Waiting' },
  waiting_govt: { icon: FileText, bg: 'bg-purple-50 dark:bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400', label: 'Govt' },
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0] ?? '').join('').toUpperCase()
}

function getAvatarGradient(name: string) {
  const palettes = [
    'from-brand-500 to-brand-300', 'from-blue-500 to-blue-300',
    'from-purple-500 to-purple-300', 'from-amber-500 to-amber-300',
    'from-pink-500 to-pink-300', 'from-cyan-500 to-cyan-300',
  ]
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return palettes[hash % palettes.length]
}

function getDueBadge(daysLeft: number) {
  if (daysLeft < 0) return { label: `${Math.abs(daysLeft)}d late`, bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400' }
  if (daysLeft === 0) return { label: 'Today', bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400' }
  if (daysLeft <= 3) return { label: `${daysLeft}d left`, bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400' }
  if (daysLeft <= 7) return { label: `${daysLeft}d left`, bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' }
  return { label: `${daysLeft}d left`, bg: 'bg-surface-3', text: 'text-secondary' }
}

const SERVICE_LABELS: Record<string, string> = {
  itr: 'ITR', gst: 'GST', tds: 'TDS', roc: 'ROC', audit: 'Audit', other: 'Other',
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuthBridge()
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })

  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard')
      return res.data.data
    },
  })

  const stats = data?.stats ?? { totalClients: 0, activeCases: 0, pendingDocs: 0, overdueCases: 0, newClientsThisMonth: 0 }
  const deadlines = data?.upcomingDeadlines ?? []
  const tasks = data?.myTasks ?? []

  return (
    <div>
      {/* Header */}
      <div className="mb-7 animate-slide-up">
        <p className="text-[13px] text-tertiary">{dateStr}</p>
        <h1 className="font-display text-[28px] font-light tracking-tight">
          Good morning, <em className="italic text-brand-500">{firstName}</em>
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total clients', value: stats.totalClients, icon: Users, iconBg: 'bg-blue-50 dark:bg-blue-500/10', iconText: 'text-blue-600 dark:text-blue-400', change: stats.newClientsThisMonth > 0 ? `+${stats.newClientsThisMonth}` : null, link: '/clients' },
          { label: 'Active cases', value: stats.activeCases, icon: FolderOpen, iconBg: 'bg-brand-50 dark:bg-brand-500/10', iconText: 'text-brand-500', link: '/cases' },
          { label: 'Pending docs', value: stats.pendingDocs, icon: FileText, iconBg: 'bg-amber-50 dark:bg-amber-500/10', iconText: 'text-amber-600 dark:text-amber-400', change: stats.pendingDocs > 0 ? 'urgent' : null, link: '/documents' },
          { label: 'Overdue cases', value: stats.overdueCases, icon: AlertCircle, iconBg: 'bg-red-50 dark:bg-red-500/10', iconText: 'text-red-600 dark:text-red-400', isRed: stats.overdueCases > 0, link: '/cases' },
        ].map((stat, i) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.link)}
            className="text-left bg-surface-2 border border-default rounded-lg p-4 hover:border-hover hover:shadow-sm transition-all animate-slide-up"
            style={{ animationDelay: `${(i + 1) * 50}ms` }}
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${stat.iconBg}`}>
                <stat.icon className={`h-4 w-4 ${stat.iconText}`} />
              </div>
              {stat.change && (
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  stat.change === 'urgent'
                    ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400'
                }`}>
                  {stat.change}
                </span>
              )}
            </div>
            <div className={`font-display text-[26px] font-semibold tracking-tight ${stat.isRed ? 'text-red-500' : ''}`}>
              {isLoading ? '—' : stat.value}
            </div>
            <div className="text-[12.5px] text-secondary">{stat.label}</div>
          </button>
        ))}
      </div>

      {/* Content grid */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Upcoming deadlines */}
        <div className="bg-surface-2 border border-default rounded-lg overflow-hidden animate-slide-up" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-default">
            <span className="text-sm font-semibold">Upcoming deadlines</span>
            <Link to="/cases" className="text-xs text-brand-500 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {deadlines.length === 0 ? (
            <div className="py-10 text-center px-4">
              <p className="text-sm text-tertiary">No upcoming deadlines</p>
              <Link to="/cases?new=1" className="text-xs text-brand-500 hover:underline mt-2 inline-flex items-center gap-1">
                <Plus className="h-3 w-3" /> Create a case
              </Link>
            </div>
          ) : (
            deadlines.map((d) => {
              const badge = getDueBadge(d.daysLeft)
              return (
                <Link
                  key={d.id}
                  to={`/cases/${d.id}`}
                  className="flex items-center gap-3 px-4 py-3 border-b border-default last:border-b-0 hover:bg-surface-3 transition-colors"
                >
                  <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${getAvatarGradient(d.clientName)} flex items-center justify-center text-[10px] font-semibold text-white flex-shrink-0`}>
                    {getInitials(d.clientName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium truncate">{d.clientName}</div>
                    <div className="text-[11.5px] text-secondary">
                      {SERVICE_LABELS[d.serviceType]} · {d.title}
                    </div>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${badge.bg} ${badge.text}`}>
                    {badge.label}
                  </span>
                </Link>
              )
            })
          )}
        </div>

        {/* My tasks */}
        <div className="bg-surface-2 border border-default rounded-lg overflow-hidden animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-default">
            <span className="text-sm font-semibold">My tasks today</span>
            <Link to="/tasks" className="text-xs text-brand-500 font-medium hover:underline flex items-center gap-1">
              All tasks <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {tasks.length === 0 ? (
            <div className="py-10 text-center px-4">
              <p className="text-sm text-tertiary">No tasks assigned</p>
            </div>
          ) : (
            tasks.map((t) => {
              const meta = TASK_ICONS[t.type] ?? TASK_ICONS.todo
              return (
                <div key={t.id} className="flex items-start gap-2.5 px-4 py-3 border-b border-default last:border-b-0">
                  <button className={`mt-0.5 h-[18px] w-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center flex-shrink-0 transition-all ${
                    t.status === 'done' ? 'bg-brand-500 border-brand-500' : 'border-hover bg-surface-2 hover:border-brand-500'
                  }`}>
                    {t.status === 'done' && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    )}
                  </button>
                  <div className="flex-1">
                    <div className={`text-[13px] ${t.status === 'done' ? 'line-through text-tertiary' : ''}`}>{t.title}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${meta.bg} ${meta.text}`}>
                        {meta.label}
                      </span>
                      {t.dueDate && (
                        <span className="text-[11px] text-tertiary">
                          {new Date(t.dueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
