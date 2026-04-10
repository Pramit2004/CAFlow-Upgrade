import { useState } from 'react'
import { X, User, Phone, Mail, FileText, Building2, MapPin } from 'lucide-react'
import { useCreateClient } from './useClients'
import type { CreateClientInput, EntityType, PreferredLang } from '@caflow/types'

const ENTITY_OPTIONS: { value: EntityType; label: string }[] = [
  { value: 'individual', label: 'Individual' },
  { value: 'huf', label: 'HUF' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'llp', label: 'LLP' },
  { value: 'pvt_ltd', label: 'Private Limited' },
  { value: 'public_ltd', label: 'Public Limited' },
  { value: 'trust', label: 'Trust' },
  { value: 'other', label: 'Other' },
]

interface Props {
  open: boolean
  onClose: () => void
  onCreated?: () => void
}

export function AddClientModal({ open, onClose, onCreated }: Props) {
  const createMutation = useCreateClient()
  const [form, setForm] = useState<CreateClientInput>({
    name: '',
    phone: '',
    email: '',
    pan: '',
    entityType: 'individual',
    businessName: '',
    preferredLang: 'en',
    city: '',
    state: '',
  })

  const set = (key: keyof CreateClientInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name?.trim()) return

    const payload: CreateClientInput = {
      name: form.name.trim(),
      entityType: form.entityType,
      preferredLang: form.preferredLang,
    }
    if (form.phone?.trim()) payload.phone = form.phone.trim()
    if (form.email?.trim()) payload.email = form.email.trim()
    if (form.pan?.trim()) payload.pan = form.pan.trim().toUpperCase()
    if (form.businessName?.trim()) payload.businessName = form.businessName.trim()
    if (form.city?.trim()) payload.city = form.city.trim()
    if (form.state?.trim()) payload.state = form.state.trim()

    try {
      await createMutation.mutateAsync(payload)
      setForm({
        name: '', phone: '', email: '', pan: '',
        entityType: 'individual', businessName: '', preferredLang: 'en',
        city: '', state: '',
      })
      onCreated?.()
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
        className="w-full max-w-[520px] bg-surface-2 border border-default rounded-xl shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-default">
          <div>
            <h2 className="font-display text-xl font-light tracking-tight">
              Add new <em className="italic text-brand-500">client</em>
            </h2>
            <p className="text-xs text-secondary mt-0.5">Just the basics — you can add more details later.</p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-tertiary hover:bg-surface-3 hover:text-primary transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name + Entity */}
          <div>
            <label className="block text-[12.5px] font-medium mb-1.5">
              Full name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Rahul Sharma"
                required
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={set('phone')}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="rahul@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">PAN</label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="text"
                  value={form.pan}
                  onChange={set('pan')}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  style={{ textTransform: 'uppercase' }}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Entity type</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <select
                  value={form.entityType}
                  onChange={set('entityType')}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 appearance-none cursor-pointer"
                >
                  {ENTITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {form.entityType !== 'individual' && form.entityType !== 'huf' && (
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">Business name</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="text"
                  value={form.businessName}
                  onChange={set('businessName')}
                  placeholder="e.g. Sharma Trading Co."
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">City</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="text"
                  value={form.city}
                  onChange={set('city')}
                  placeholder="Bhavnagar"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1.5">State</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                <input
                  type="text"
                  value={form.state}
                  onChange={set('state')}
                  placeholder="Gujarat"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1.5">Preferred language</label>
            <select
              value={form.preferredLang}
              onChange={set('preferredLang')}
              className="w-full px-3.5 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 appearance-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="gu">ગુજરાતી (Gujarati)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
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
            disabled={createMutation.isPending || !form.name?.trim()}
            className="flex-1 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-60"
          >
            {createMutation.isPending ? 'Creating…' : 'Create client'}
          </button>
        </div>
      </div>
    </div>
  )
}
