import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, LayoutGrid, List, FolderOpen } from 'lucide-react'
import { useCases, useUpdateCaseStatus, type CaseListItem } from '@/modules/cases/useCases'
import { AddCaseModal } from '@/modules/cases/AddCaseModal'
import type { CaseStatus } from '@caflow/types'

const COLUMNS: { key: CaseStatus; label: string; color: string }[] = [
  { key: 'documents_pending', label: 'Docs pending', color: 'text-amber-600 dark:text-amber-400' },
  { key: 'docs_received', label: 'Docs received', color: 'text-blue-600 dark:text-blue-400' },
  { key: 'under_preparation', label: 'Under prep', color: 'text-brand-600 dark:text-brand-400' },
  { key: 'filed', label: 'Filed', color: 'text-green-600 dark:text-green-400' },
  { key: 'complete', label: 'Complete', color: 'text-secondary' },
]

const SERVICE_LABELS: Record<string, string> = {
  itr: 'ITR', gst: 'GST', tds: 'TDS', roc: 'ROC', audit: 'Audit', other: 'Other',
}

function getDaysLeft(deadline: string | null): number | null {
  if (!deadline) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(deadline)
  return Math.ceil((due.getTime() - today.getTime()) / 86400000)
}

function getDueBadge(daysLeft: number | null) {
  if (daysLeft === null) return null
  if (daysLeft < 0) return { label: `${Math.abs(daysLeft)}d late`, bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400' }
  if (daysLeft <= 3) return { label: `${daysLeft}d`, bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400' }
  if (daysLeft <= 7) return { label: `${daysLeft}d`, bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' }
  return { label: `${daysLeft}d`, bg: 'bg-surface-3', text: 'text-secondary' }
}

function KanbanCard({ caseItem, onClick }: { caseItem: CaseListItem; onClick: () => void }) {
  const daysLeft = getDaysLeft(caseItem.deadline)
  const badge = getDueBadge(daysLeft)
  const docPercent = caseItem.docsTotal > 0 ? Math.round((caseItem.docsAccepted / caseItem.docsTotal) * 100) : 0

  return (
    <div
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('caseId', caseItem.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      className="bg-surface-2 border border-default rounded-md p-2.5 mb-1.5 cursor-grab active:cursor-grabbing hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="text-[12px] font-medium leading-tight truncate flex-1">{caseItem.clientName}</div>
        {badge && (
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${badge.bg} ${badge.text} flex-shrink-0`}>
            {badge.label}
          </span>
        )}
      </div>
      <div className="text-[10.5px] text-tertiary mb-2">
        {SERVICE_LABELS[caseItem.serviceType]} {caseItem.financialYear}
      </div>
      {caseItem.docsTotal > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1 bg-surface-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 transition-all"
              style={{ width: `${docPercent}%` }}
            />
          </div>
          <span className="text-[10px] text-tertiary font-mono">{caseItem.docsAccepted}/{caseItem.docsTotal}</span>
        </div>
      )}
    </div>
  )
}

export default function CasesPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const clientId = searchParams.get('clientId') ?? undefined
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [showAdd, setShowAdd] = useState(!!searchParams.get('new'))

  const { data: cases = [], isLoading } = useCases({ clientId })
  const updateStatus = useUpdateCaseStatus()

  const handleDrop = (e: React.DragEvent, status: CaseStatus) => {
    e.preventDefault()
    const caseId = e.dataTransfer.getData('caseId')
    if (caseId) updateStatus.mutate({ id: caseId, status })
  }

  const grouped = COLUMNS.map((col) => ({
    ...col,
    cases: cases.filter((c) => c.status === col.key),
  }))

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-slide-up">
        <div>
          <p className="text-[13px] text-tertiary">Manage</p>
          <h1 className="font-display text-[28px] font-light tracking-tight">
            <em className="italic text-brand-500">Cases</em>
            {cases.length > 0 && <span className="text-tertiary text-base font-normal ml-3">({cases.length})</span>}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-surface-2 border border-default rounded-lg p-0.5">
            <button
              onClick={() => setView('kanban')}
              className={`px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-all ${
                view === 'kanban' ? 'bg-surface-3 text-primary' : 'text-secondary hover:text-primary'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-all ${
                view === 'list' ? 'bg-surface-3 text-primary' : 'text-secondary hover:text-primary'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-lg shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" />
            New case
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="py-16 flex items-center justify-center text-tertiary text-sm">
          Loading cases…
        </div>
      ) : cases.length === 0 ? (
        <div className="bg-surface-2 border border-default rounded-lg py-16 flex flex-col items-center text-center px-6">
          <div className="h-14 w-14 rounded-xl bg-surface-3 border border-default flex items-center justify-center mb-4">
            <FolderOpen className="h-6 w-6 text-tertiary" />
          </div>
          <h3 className="font-display text-lg font-light mb-1">No cases yet</h3>
          <p className="text-sm text-secondary mb-4 max-w-sm">
            Create your first case — pick a service type and we'll set up the document checklist for you.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-lg"
          >
            <Plus className="h-4 w-4" />
            Create your first case
          </button>
        </div>
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {grouped.map((col) => (
            <div
              key={col.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.key)}
              className="bg-surface-3 rounded-lg p-2.5 min-h-[200px]"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className={`text-[11px] font-semibold uppercase tracking-[0.04em] ${col.color}`}>
                  {col.label}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-surface-2 text-tertiary">
                  {col.cases.length}
                </span>
              </div>
              {col.cases.map((c) => (
                <KanbanCard
                  key={c.id}
                  caseItem={c}
                  onClick={() => navigate(`/cases/${c.id}`)}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface-2 border border-default rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-default text-[11px] font-mono uppercase tracking-[0.06em] text-tertiary">
                <th className="text-left py-3 px-4 font-medium">Case</th>
                <th className="text-left py-3 px-4 font-medium">Client</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Deadline</th>
                <th className="text-left py-3 px-4 font-medium">Docs</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => {
                const col = COLUMNS.find((co) => co.key === c.status)!
                const daysLeft = getDaysLeft(c.deadline)
                const badge = getDueBadge(daysLeft)
                return (
                  <tr
                    key={c.id}
                    onClick={() => navigate(`/cases/${c.id}`)}
                    className="border-b border-default last:border-b-0 hover:bg-surface-3 cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium">{SERVICE_LABELS[c.serviceType]} {c.financialYear}</div>
                      <div className="text-[11px] text-tertiary truncate max-w-xs">{c.title}</div>
                    </td>
                    <td className="py-3 px-4 text-sm">{c.clientName}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[11px] font-medium ${col.color}`}>{col.label}</span>
                    </td>
                    <td className="py-3 px-4">
                      {badge ? (
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}>
                          {badge.label}
                        </span>
                      ) : (
                        <span className="text-[11px] text-tertiary">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[12px] text-secondary">
                      {c.docsAccepted}/{c.docsTotal}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <AddCaseModal open={showAdd} onClose={() => setShowAdd(false)} defaultClientId={clientId} />
    </div>
  )
}
