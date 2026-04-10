import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { Building2, User, Award, MapPin, Globe, ArrowRight, ArrowLeft, Upload } from 'lucide-react'
import { api } from '@/services/api'
import type { PreferredLang } from '@caflow/types'

interface FormData {
  firmName: string
  name: string
  icaiNumber: string
  gstin: string
  city: string
  state: string
  phone: string
  defaultLang: PreferredLang
}

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { isLoaded, isSignedIn } = useAuth()
  const { user: clerkUser } = useUser()
  const queryClient = useQueryClient()

  // Pre-fill name from Clerk if available
  const defaultName = clerkUser?.fullName ?? `${clerkUser?.firstName ?? ''} ${clerkUser?.lastName ?? ''}`.trim()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormData>({
    firmName: '',
    name: defaultName,
    icaiNumber: '',
    gstin: '',
    city: '',
    state: '',
    phone: clerkUser?.primaryPhoneNumber?.phoneNumber ?? '',
    defaultLang: 'en',
  })

  // Check if user already onboarded — if so, redirect to dashboard
  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await api.get('/api/auth/me')
      return res.data.data
    },
    enabled: isLoaded && !!isSignedIn,
    retry: false,
  })

  // ─── Guards ─────────────────────────────────────────────────────────────
  if (!isLoaded || meLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace />
  }

  // Already onboarded — go to dashboard
  if (meData && !meData.needsOnboarding) {
    return <Navigate to="/dashboard" replace />
  }

  // ─── Handlers ───────────────────────────────────────────────────────────
  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (error) setError('')
  }

  const nextStep = () => {
    if (step === 1) {
      if (!form.name.trim()) { setError('Your name is required'); return }
      if (!form.firmName.trim()) { setError('Firm name is required'); return }
    }
    setError('')
    setStep((s) => Math.min(s + 1, 3))
  }

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      const payload: Record<string, string> = {
        firmName: form.firmName.trim(),
        name: form.name.trim(),
        defaultLang: form.defaultLang,
      }
      // Only include optional fields if they have values
      if (form.icaiNumber.trim()) payload.icaiNumber = form.icaiNumber.trim()
      if (form.gstin.trim()) payload.gstin = form.gstin.trim()
      if (form.city.trim()) payload.city = form.city.trim()
      if (form.state.trim()) payload.state = form.state.trim()
      if (form.phone.trim()) payload.phone = form.phone.trim()

      await api.post('/api/auth/onboarding', payload)

      // Refresh /me so AuthGuard picks up the new workspace
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })

      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      const msg = err.response?.data?.error?.message ?? err.message ?? 'Something went wrong. Please try again.'
      setError(msg)
      console.error('[onboarding]', err)
    } finally {
      setLoading(false)
    }
  }

  // ─── UI ─────────────────────────────────────────────────────────────────
  const InputField = ({ icon: Icon, label, field, placeholder, optional = false, type = 'text' }: {
    icon: React.ElementType
    label: string
    field: keyof FormData
    placeholder: string
    optional?: boolean
    type?: string
  }) => (
    <div>
      <label className="block text-[12.5px] font-medium mb-1.5">
        {label} {optional && <span className="text-tertiary font-normal">(optional)</span>}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
        <input
          type={type}
          value={form[field]}
          onChange={set(field)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
        />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-[520px] animate-slide-up">
        <div className="flex items-center gap-2.5 mb-7">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-300 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 19c0 0 3-8 10-11s7 2 7 2" />
              <circle cx="21" cy="10" r="2" fill="white" stroke="none" />
            </svg>
          </div>
          <span className="font-display text-lg font-semibold">
            CA<span className="text-brand-500">Flow</span>
          </span>
        </div>

        <div className="flex gap-1.5 mb-7">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${s < step ? 'bg-brand-500' : s === step ? 'bg-brand-400' : 'bg-surface-3 border border-default'}`} />
          ))}
        </div>

        <div className="bg-surface-2 border border-default rounded-xl p-8 shadow-sm">
          {step === 1 && (
            <>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-full text-[11px] font-semibold font-mono uppercase tracking-[0.06em] mb-4">
                Step 1 of 3 — Your details
              </div>
              <h2 className="font-display text-2xl font-light tracking-tight mb-1">
                Welcome to <em className="italic text-brand-500">CAFlow</em>
              </h2>
              <p className="text-sm text-secondary mb-7">Let's start with your basic information.</p>
              <div className="space-y-4">
                <InputField icon={User} label="Your full name" field="name" placeholder="e.g. Rajesh Shah" />
                <InputField icon={Building2} label="Firm / Practice name" field="firmName" placeholder="e.g. Shah & Associates" />
                <InputField icon={Award} label="ICAI membership no." field="icaiNumber" placeholder="e.g. 123456" optional />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-full text-[11px] font-semibold font-mono uppercase tracking-[0.06em] mb-4">
                Step 2 of 3 — Firm details
              </div>
              <h2 className="font-display text-2xl font-light tracking-tight mb-1">
                Set up your <em className="italic text-brand-500">practice</em>
              </h2>
              <p className="text-sm text-secondary mb-7">This info appears on invoices and the client portal.</p>
              <div className="space-y-4">
                <InputField icon={Award} label="GSTIN" field="gstin" placeholder="e.g. 24AABCS1234H1Z5" optional />
                <div className="grid grid-cols-2 gap-3">
                  <InputField icon={MapPin} label="City" field="city" placeholder="e.g. Bhavnagar" optional />
                  <InputField icon={MapPin} label="State" field="state" placeholder="e.g. Gujarat" optional />
                </div>
                <InputField icon={User} label="Phone number" field="phone" placeholder="+91 98765 43210" optional />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-full text-[11px] font-semibold font-mono uppercase tracking-[0.06em] mb-4">
                Step 3 of 3 — Preferences
              </div>
              <h2 className="font-display text-2xl font-light tracking-tight mb-1">
                Almost <em className="italic text-brand-500">there</em>
              </h2>
              <p className="text-sm text-secondary mb-7">Configure how your client portal looks.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-[12.5px] font-medium mb-1.5">Default client portal language</label>
                  <div className="relative">
                    <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary pointer-events-none" strokeWidth={1.5} />
                    <select
                      value={form.defaultLang}
                      onChange={set('defaultLang')}
                      className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-default rounded-lg text-sm outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 appearance-none cursor-pointer"
                    >
                      <option value="en">English</option>
                      <option value="gu">ગુજરાતી (Gujarati)</option>
                      <option value="hi">हिन्दी (Hindi)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium mb-1.5">
                    Firm logo <span className="text-tertiary font-normal">(optional — you can add later)</span>
                  </label>
                  <div className="border-2 border-dashed border-default rounded-lg py-8 text-center cursor-pointer hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/5 transition-all">
                    <div className="h-10 w-10 mx-auto mb-2 rounded-lg bg-surface-3 border border-default flex items-center justify-center text-tertiary">
                      <Upload className="h-4 w-4" />
                    </div>
                    <p className="text-sm text-secondary">Click to upload or drag and drop</p>
                    <p className="text-[11px] text-tertiary mt-1">PNG or JPG, max 2MB</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="mt-4 px-4 py-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-[12.5px] border border-red-200 dark:border-red-500/20">
              {error}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                disabled={loading}
                className="px-5 py-2.5 border border-default rounded-lg text-sm font-medium text-secondary hover:border-hover hover:text-primary transition-all disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4 inline mr-1" />
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                onClick={nextStep}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm transition-all"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-60"
              >
                {loading ? (
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                  </div>
                ) : (
                  <>Launch my workspace <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
