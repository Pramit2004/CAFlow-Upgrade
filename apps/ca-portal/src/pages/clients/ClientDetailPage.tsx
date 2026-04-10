import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Phone, Mail, MapPin, FileText, Plus, Building2, Globe } from 'lucide-react'
import { useClient } from '@/modules/clients/useClients'

const STATUS_META: Record<string, { label: string; bg: string; text: string }> = {
  documents_pending: { label: 'Docs pending', bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' },
  docs_received: { label: 'Docs received', bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400' },
  under_preparation: { label: 'Under prep', bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400' },
  filed: { label: 'Filed', bg: 'bg-green-50 dark:bg-green-500/10', text: 'text-green-600 dark:text-green-400' },
  complete: { label: 'Complete', bg: 'bg-green-50 dark:bg-green-500/10', text: 'text-green-600 dark:text-green-400' },
}

const SERVICE_LABELS: Record<string, string> = {
  itr: 'Income Tax Return', gst: 'GST Return', tds: 'TDS Return',
  roc: 'ROC Filing', audit: 'Audit', other: 'Other',
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading, error } = useClient(id)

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
        <p className="text-red-500 mb-4">Failed to load client</p>
        <button onClick={() => navigate('/clients')} className="text-brand-500 text-sm hover:underline">
          ← Back to clients
        </button>
      </div>
    )
  }

  const { client, cases } = data

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => navigate('/clients')}
        className="flex items-center gap-1.5 text-sm text-secondary hover:text-primary mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to clients
      </button>

      {/* Header */}
      <div className="flex items-start gap-4 mb-7 animate-slide-up">
        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-300 flex items-center justify-center text-2xl font-semibold text-white flex-shrink-0">
          {client.name.split(' ').slice(0, 2).map((p: string) => p[0]).join('').toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-[28px] font-light tracking-tight">{client.name}</h1>
          {client.businessName && <p className="text-secondary text-sm">{client.businessName}</p>}
          {client.pan && <p className="text-tertiary text-[12px] font-mono mt-1">PAN: {client.pan}</p>}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Left: Contact details */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface-2 border border-default rounded-lg p-5">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-tertiary mb-3">Contact</h3>
            <div className="space-y-3">
              {client.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-tertiary flex-shrink-0" strokeWidth={1.5} />
                  <a href={`tel:${client.phone}`} className="text-sm hover:text-brand-500">{client.phone}</a>
                </div>
              )}
              {client.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-tertiary flex-shrink-0" strokeWidth={1.5} />
                  <a href={`mailto:${client.email}`} className="text-sm hover:text-brand-500 truncate">{client.email}</a>
                </div>
              )}
              {(client.city || client.state) && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-tertiary flex-shrink-0" strokeWidth={1.5} />
                  <span className="text-sm">{[client.city, client.state].filter(Boolean).join(', ')}</span>
                </div>
              )}
              {!client.phone && !client.email && !client.city && (
                <p className="text-tertiary text-[12px]">No contact details</p>
              )}
            </div>
          </div>

          <div className="bg-surface-2 border border-default rounded-lg p-5">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-tertiary mb-3">Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary">Entity type</span>
                <span className="font-medium capitalize">{client.entityType.replace('_', ' ')}</span>
              </div>
              {client.gstin && (
                <div className="flex justify-between">
                  <span className="text-secondary">GSTIN</span>
                  <span className="font-mono text-[12px]">{client.gstin}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-secondary">Language</span>
                <span className="font-medium">
                  {client.preferredLang === 'en' ? 'English' : client.preferredLang === 'gu' ? 'ગુજરાતી' : 'हिन्दी'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Client since</span>
                <span className="font-medium">
                  {new Date(client.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Cases */}
        <div className="lg:col-span-2">
          <div className="bg-surface-2 border border-default rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-default">
              <h3 className="text-sm font-semibold">Cases ({cases.length})</h3>
              <Link
                to={`/cases?clientId=${client.id}`}
                className="flex items-center gap-1.5 text-xs text-brand-500 font-medium hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> New case
              </Link>
            </div>

            {cases.length === 0 ? (
              <div className="py-12 px-5 text-center">
                <div className="h-12 w-12 mx-auto mb-3 rounded-xl bg-surface-3 border border-default flex items-center justify-center">
                  <FileText className="h-5 w-5 text-tertiary" />
                </div>
                <p className="text-sm text-secondary">No cases yet</p>
              </div>
            ) : (
              cases.map((caseItem: any) => {
                const status = STATUS_META[caseItem.status] ?? STATUS_META.documents_pending
                return (
                  <Link
                    key={caseItem.id}
                    to={`/cases/${caseItem.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 border-b border-default last:border-b-0 hover:bg-surface-3 transition-colors"
                  >
                    <div className="h-9 w-9 rounded-lg bg-surface-3 border border-default flex items-center justify-center flex-shrink-0">
                      <FileText className="h-4 w-4 text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{caseItem.title}</div>
                      <div className="text-[11.5px] text-tertiary">
                        {SERVICE_LABELS[caseItem.serviceType]} · {caseItem.financialYear || 'No FY'}
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${status.bg} ${status.text}`}>
                      {status.label}
                    </span>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
