import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, IndianRupee, FileText, CheckCircle2, Clock, X, User } from 'lucide-react'
import { useCase } from '@/modules/cases/useCases'

const STATUS_META: Record<string, { label: string; bg: string; text: string }> = {
  documents_pending: { label: 'Documents pending', bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' },
  docs_received: { label: 'Documents received', bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400' },
  under_preparation: { label: 'Under preparation', bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400' },
  filed: { label: 'Filed', bg: 'bg-green-50 dark:bg-green-500/10', text: 'text-green-600 dark:text-green-400' },
  complete: { label: 'Complete', bg: 'bg-green-50 dark:bg-green-500/10', text: 'text-green-600 dark:text-green-400' },
}

const DOC_STATUS_META: Record<string, { icon: React.ElementType; color: string }> = {
  pending: { icon: Clock, color: 'text-tertiary' },
  received: { icon: FileText, color: 'text-blue-500' },
  accepted: { icon: CheckCircle2, color: 'text-green-500' },
  rejected: { icon: X, color: 'text-red-500' },
  resubmit: { icon: Clock, color: 'text-amber-500' },
}

export default function CaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading, error } = useCase(id)

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="py-16 text-center">
        <p className="text-red-500 mb-4">Failed to load case</p>
        <button onClick={() => navigate('/cases')} className="text-brand-500 text-sm hover:underline">
          ← Back to cases
        </button>
      </div>
    )
  }

  const { case: caseData, documents } = data
  const status = STATUS_META[caseData.status] ?? STATUS_META.documents_pending
  const acceptedCount = documents.filter((d: any) => d.status === 'accepted').length
  const totalDocs = documents.length

  return (
    <div>
      <button
        onClick={() => navigate('/cases')}
        className="flex items-center gap-1.5 text-sm text-secondary hover:text-primary mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to cases
      </button>

      {/* Header */}
      <div className="mb-6 animate-slide-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <Link
              to={`/clients/${caseData.clientId}`}
              className="text-sm text-secondary hover:text-brand-500 inline-flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5" /> {caseData.clientName}
            </Link>
            <h1 className="font-display text-[26px] font-light tracking-tight mt-1">
              {caseData.title}
            </h1>
          </div>
          <span className={`text-[12px] font-semibold px-3 py-1 rounded-full ${status.bg} ${status.text}`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-surface-2 border border-default rounded-lg p-4">
          <div className="text-[11px] text-tertiary mb-1 font-mono uppercase tracking-[0.06em]">Service</div>
          <div className="text-sm font-semibold capitalize">{caseData.serviceType.replace('_', ' ')}</div>
          <div className="text-[11px] text-secondary mt-0.5">{caseData.financialYear || 'No FY'}</div>
        </div>
        <div className="bg-surface-2 border border-default rounded-lg p-4">
          <div className="text-[11px] text-tertiary mb-1 font-mono uppercase tracking-[0.06em] flex items-center gap-1">
            <Calendar className="h-3 w-3" /> Deadline
          </div>
          <div className="text-sm font-semibold">
            {caseData.deadline
              ? new Date(caseData.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              : 'No deadline'}
          </div>
        </div>
        <div className="bg-surface-2 border border-default rounded-lg p-4">
          <div className="text-[11px] text-tertiary mb-1 font-mono uppercase tracking-[0.06em] flex items-center gap-1">
            <IndianRupee className="h-3 w-3" /> Fee
          </div>
          <div className="text-sm font-semibold">
            ₹{Number(caseData.feeQuoted ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-secondary mt-0.5">
            ₹{Number(caseData.feeReceived ?? 0).toLocaleString('en-IN')} received
          </div>
        </div>
        <div className="bg-surface-2 border border-default rounded-lg p-4">
          <div className="text-[11px] text-tertiary mb-1 font-mono uppercase tracking-[0.06em]">Documents</div>
          <div className="text-sm font-semibold">{acceptedCount} / {totalDocs}</div>
          {totalDocs > 0 && (
            <div className="h-1 bg-surface-3 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-brand-500 transition-all"
                style={{ width: `${(acceptedCount / totalDocs) * 100}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Document checklist */}
      <div className="bg-surface-2 border border-default rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-default">
          <h3 className="text-sm font-semibold">Document checklist</h3>
        </div>

        {documents.length === 0 ? (
          <div className="py-12 text-center text-tertiary text-sm">
            No documents in this case yet
          </div>
        ) : (
          documents.map((doc: any) => {
            const meta = DOC_STATUS_META[doc.status] ?? DOC_STATUS_META.pending
            const Icon = meta.icon
            return (
              <div key={doc.id} className="flex items-center gap-3 px-5 py-3 border-b border-default last:border-b-0 hover:bg-surface-3">
                <Icon className={`h-4 w-4 ${meta.color} flex-shrink-0`} strokeWidth={1.8} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm">{doc.label}</div>
                  {doc.fileName && (
                    <div className="text-[11px] text-tertiary truncate">{doc.fileName}</div>
                  )}
                </div>
                <span className={`text-[11px] font-medium capitalize ${meta.color}`}>
                  {doc.status}
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
