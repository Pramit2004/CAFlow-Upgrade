import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus, Search, Users, Phone, Mail, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useClients } from '@/modules/clients/useClients'
import { AddClientModal } from '@/modules/clients/AddClientModal'
import { useDebounce } from '@/hooks/useDebounce'
import type { ClientWithCases } from '@/modules/clients/clientsApi'

const ENTITY_LABELS: Record<string, string> = {
  individual: 'Individual', huf: 'HUF', partnership: 'Partnership',
  llp: 'LLP', pvt_ltd: 'Pvt Ltd', public_ltd: 'Public Ltd', trust: 'Trust', other: 'Other',
}

const ENTITY_COLORS: Record<string, string> = {
  individual: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  huf: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
  partnership: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  llp: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400',
  pvt_ltd: 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400',
  public_ltd: 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400',
  trust: 'bg-pink-50 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400',
  other: 'bg-surface-3 text-secondary',
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0] ?? '').join('').toUpperCase()
}

function getAvatarGradient(name: string) {
  const palettes = [
    'from-brand-500 to-brand-300',
    'from-blue-500 to-blue-300',
    'from-purple-500 to-purple-300',
    'from-amber-500 to-amber-300',
    'from-pink-500 to-pink-300',
    'from-cyan-500 to-cyan-300',
  ]
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return palettes[hash % palettes.length]
}

function ClientAvatar({ name }: { name: string }) {
  return (
    <div className={`h-9 w-9 rounded-full bg-gradient-to-br ${getAvatarGradient(name)} flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0`}>
      {getInitials(name)}
    </div>
  )
}

export default function ClientsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [entityFilter, setEntityFilter] = useState('')
  const [page, setPage] = useState(1)
  const [showAdd, setShowAdd] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading, error } = useClients({
    page,
    pageSize: 20,
    search: debouncedSearch || undefined,
    entityType: entityFilter || undefined,
  })

  const items = data?.items ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / 20))

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-slide-up">
        <div>
          <p className="text-[13px] text-tertiary">Manage</p>
          <h1 className="font-display text-[28px] font-light tracking-tight">
            <em className="italic text-brand-500">Clients</em>
            {total > 0 && <span className="text-tertiary text-base font-normal ml-3">({total})</span>}
          </h1>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-lg shadow-sm transition-all"
        >
          <UserPlus className="h-4 w-4" />
          Add client
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary" strokeWidth={1.5} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, phone, email, or PAN…"
            className="w-full pl-10 pr-9 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <select
          value={entityFilter}
          onChange={(e) => { setEntityFilter(e.target.value); setPage(1) }}
          className="px-3.5 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 cursor-pointer min-w-[150px]"
        >
          <option value="">All types</option>
          {Object.entries(ENTITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-surface-2 border border-default rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-tertiary text-sm">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </div>
              Loading clients…
            </div>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-500 text-sm">
            Failed to load clients. Please try again.
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <div className="h-14 w-14 rounded-xl bg-surface-3 border border-default flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-tertiary" />
            </div>
            <h3 className="font-display text-lg font-light mb-1">
              {debouncedSearch || entityFilter ? 'No matching clients' : 'No clients yet'}
            </h3>
            <p className="text-sm text-secondary mb-4 max-w-sm">
              {debouncedSearch || entityFilter
                ? 'Try adjusting your search or filters.'
                : 'Add your first client to start managing cases and documents.'}
            </p>
            {!debouncedSearch && !entityFilter && (
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-lg"
              >
                <UserPlus className="h-4 w-4" />
                Add your first client
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-default text-[11px] font-mono uppercase tracking-[0.06em] text-tertiary">
                    <th className="text-left py-3 px-4 font-medium">Client</th>
                    <th className="text-left py-3 px-4 font-medium">Contact</th>
                    <th className="text-left py-3 px-4 font-medium">Type</th>
                    <th className="text-left py-3 px-4 font-medium">Cases</th>
                    <th className="text-left py-3 px-4 font-medium">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((client: ClientWithCases) => (
                    <tr
                      key={client.id}
                      onClick={() => navigate(`/clients/${client.id}`)}
                      className="border-b border-default last:border-b-0 hover:bg-surface-3 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <ClientAvatar name={client.name} />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{client.name}</div>
                            {client.pan && <div className="text-[11px] text-tertiary font-mono">{client.pan}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-0.5">
                          {client.phone && (
                            <div className="flex items-center gap-1.5 text-[12px] text-secondary">
                              <Phone className="h-3 w-3" /> {client.phone}
                            </div>
                          )}
                          {client.email && (
                            <div className="flex items-center gap-1.5 text-[12px] text-secondary">
                              <Mail className="h-3 w-3" /> {client.email}
                            </div>
                          )}
                          {!client.phone && !client.email && <span className="text-[12px] text-tertiary">—</span>}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${ENTITY_COLORS[client.entityType]}`}>
                          {ENTITY_LABELS[client.entityType]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-semibold">{client.activeCases}</span>
                        <span className="text-[11px] text-tertiary ml-1">active</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary">
                        {client.city || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden">
              {items.map((client: ClientWithCases) => (
                <div
                  key={client.id}
                  onClick={() => navigate(`/clients/${client.id}`)}
                  className="border-b border-default last:border-b-0 px-4 py-3 hover:bg-surface-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <ClientAvatar name={client.name} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-medium truncate">{client.name}</div>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${ENTITY_COLORS[client.entityType]}`}>
                          {ENTITY_LABELS[client.entityType]}
                        </span>
                      </div>
                      <div className="text-[11px] text-secondary mt-0.5">
                        {client.phone || client.email || 'No contact'} · {client.activeCases} cases
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-default">
                <div className="text-[12px] text-tertiary">
                  Page {page} of {totalPages} · {total} total
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="h-8 w-8 rounded-md border border-default flex items-center justify-center text-secondary hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="h-8 w-8 rounded-md border border-default flex items-center justify-center text-secondary hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <AddClientModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}
