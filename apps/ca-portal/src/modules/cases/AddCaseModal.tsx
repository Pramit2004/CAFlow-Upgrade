import { useState, useEffect } from 'react'
import { X, FileText, Calendar, IndianRupee, Check } from 'lucide-react'
import { useCreateCase, useCaseTemplates } from './useCases'
import { useClients } from '@/modules/clients/useClients'
import type { ServiceType } from '@caflow/types'

interface Props {
  open: boolean
  onClose: () => void
  defaultClientId?: string
}

function getCurrentFY(): string {
  const now = new Date()
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return `FY${year}-${(year + 1).toString().slice(-2)}`
}

export function AddCaseModal({ open, onClose, defaultClientId }: Props) {
  const createMutation = useCreateCase()
  const { data: templates = [] } = useCaseTemplates()
  const { data: clientsData } = useClients({ pageSize: 100 })
  const clients = clientsData?.items ?? []

  const [clientId, setClientId] = useState(defaultClientId ?? '')
  const [serviceType, setServiceType] = useState<ServiceType>('itr')
  const [financialYear, setFinancialYear] = useState(getCurrentFY())
  const [deadline, setDeadline] = useState('')
  const [feeQuoted, setFeeQuoted] = useState('')
  const [checklistItems, setChecklistItems] = useState<Set<string>>(new Set())

  // When service type changes, pre-select all default checklist items
  const currentTemplate = templates.find((t) => t.serviceType === serviceType)
  useEffect(() => {
    if (currentTemplate) {
      setChecklistItems(new Set(currentTemplate.defaultChecklist))
    }
  }, [serviceType, currentTemplate?.defaultChecklist.join(',')])

  useEffect(() => {
    if (defaultClientId) setClientId(defaultClientId)
  }, [defaultClientId])

  const toggleChecklistItem = (item: string) => {
    setChecklistItems((prev) => {
      const next = new Set(prev)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientId) return

    try {
      await createMutation.mutateAsync({
        clientId,
        serviceType,
        financialYear,
        deadline: deadline || undefined,
        feeQuoted: feeQuoted ? Number(feeQuoted) : undefined,
        checklist: Array.from(checklistItems),
      })
      // Reset
      setClientId(defaultClientId ?? '')
      setServiceType('itr')
      setFinancialYear(getCurrentFY())
      setDeadline('')
      setFeeQuoted('')
      onClose()
    } catch {
      // toast handled in hook
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] bg-surface-2 border border-default rounded-xl shadow-2xl animate-slide-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-default">
          <div>
            <h2 className="font-display text-xl font-light tracking-tight">
              Create new <em className="italic text-brand-500">case</em>
            </h2>
            <p className="text-xs text-secondary mt-0.5">Pick a service type and we'll set up the checklist automatically.</p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg flex items-center justify-center text-tertiary hover:bg-surface-3 hover:text-primary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 overflow-y-auto flex-1">
          {/* Client */}
          <div>
            <label className="block text-[12.5px] font-medium mb-1.5">
              Client <span className="text-red-500">*</span>
            </label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 cursor-pointer"
            >
              <option value="">Select a client…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.pan ? `(${c.pan})` : ''}
                </option>
              ))}
            </select>
            {clients.length === 0 && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                No clients yet. Add a client first.
              </p>
            )}
          </div>

          {/* Service type — pill selector */}
          <div>
            <label className="block text-[12.5px] font-medium mb-2">Service type</label>
            <div className="grid grid-cols-3 gap-2">
              {templates.map((t) => (
                <button
                  key={t.serviceType}
                  type="button"
                  onClick={() => setServiceType(t.serviceType)}
                  className={`px-3 py-2.5 border rounded-lg text-[12.5px] font-medium transition-all ${
                    serviceType === t.serviceType
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400'
                      : 'border-default text-secondary hover:border-hover hover:text-primary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* FY + Deadline + Fee */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Financial year</label>
              <input
                type="text"
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                placeholder="FY2025-26"
                className="w-full px-3.5 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Deadline</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Fee quoted</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="number"
                  value={feeQuoted}
                  onChange={(e) => setFeeQuoted(e.target.value)}
                  placeholder="0"
                  className="w-full pl-8 pr-3 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
          </div>

          {/* Checklist preview */}
          {currentTemplate && currentTemplate.defaultChecklist.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[12.5px] font-medium">
                  Document checklist
                  <span className="text-tertiary font-normal ml-2">({checklistItems.size} selected)</span>
                </label>
                <button
                  type="button"
                  onClick={() => setChecklistItems(
                    checklistItems.size === currentTemplate.defaultChecklist.length
                      ? new Set()
                      : new Set(currentTemplate.defaultChecklist),
                  )}
                  className="text-[11px] text-brand-500 hover:underline"
                >
                  {checklistItems.size === currentTemplate.defaultChecklist.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              <div className="bg-surface-3 border border-default rounded-lg p-2 max-h-[200px] overflow-y-auto">
                {currentTemplate.defaultChecklist.map((item) => {
                  const checked = checklistItems.has(item)
                  return (
                    <label
                      key={item}
                      className="flex items-center gap-2.5 px-2 py-1.5 rounded cursor-pointer hover:bg-surface-2 transition-colors"
                    >
                      <div className={`h-4 w-4 rounded border-[1.5px] flex items-center justify-center flex-shrink-0 ${
                        checked ? 'bg-brand-500 border-brand-500' : 'border-hover bg-surface-2'
                      }`}>
                        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChecklistItem(item)}
                        className="sr-only"
                      />
                      <span className="text-[12.5px]">{item}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}
        </form>

        <div className="flex gap-3 px-6 py-4 border-t border-default">
          <button
            type="button"
            onClick={onClose}
            disabled={createMutation.isPending}
            className="px-5 py-2.5 border border-default rounded-lg text-sm font-medium text-secondary hover:border-hover hover:text-primary transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={createMutation.isPending || !clientId}
            className="flex-1 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-60"
          >
            {createMutation.isPending ? 'Creating…' : 'Create case'}
          </button>
        </div>
      </div>
    </div>
  )
}
