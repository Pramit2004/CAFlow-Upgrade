import { SignIn, useAuth } from '@clerk/clerk-react'
import { Navigate, useLocation } from 'react-router-dom'

export default function LoginPage() {
  const { isSignedIn, isLoaded } = useAuth()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname ?? '/dashboard'

  if (isLoaded && isSignedIn) {
    return <Navigate to={from} replace />
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left hero */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-sidebar-bg relative overflow-hidden px-12">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at 30% 20%, rgba(109,187,138,0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(45,97,71,0.2) 0%, transparent 50%)',
        }} />
        <div className="relative text-center max-w-[420px]">
          <div className="inline-flex items-center gap-2.5 mb-10">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-300 flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M4 19c0 0 3-8 10-11s7 2 7 2" />
                <path d="M7 22c0 0 2.5-7 8.5-9.5 3-1.5 5-.5 5-.5" opacity="0.5" />
                <circle cx="21" cy="10" r="2" fill="white" stroke="none" />
              </svg>
            </div>
            <span className="font-display text-[28px] font-semibold text-white tracking-tight">
              CA<span className="text-brand-300">Flow</span>
            </span>
          </div>
          <h1 className="font-display text-[36px] font-light text-white leading-[1.2] tracking-tight mb-4">
            Practice management,<br /><em className="italic text-brand-300">reimagined</em>
          </h1>
          <p className="text-[15px] text-white/50 leading-relaxed max-w-[360px] mx-auto">
            Replace WhatsApp chaos with structured document collection, case tracking, and client management — built for Indian CAs.
          </p>
          <div className="flex gap-8 mt-12 pt-8 border-t border-white/[0.08] justify-center">
            {[
              { num: '500+', label: 'CA firms' },
              { num: '50K+', label: 'Cases filed' },
              { num: '99.9%', label: 'Uptime' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-[28px] font-semibold text-brand-300">{s.num}</div>
                <div className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/35 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center px-6 py-12 bg-surface">
        <div className="w-full max-w-[400px] animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-brand-600 to-brand-300 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M4 19c0 0 3-8 10-11s7 2 7 2" />
                <circle cx="21" cy="10" r="2" fill="white" stroke="none" />
              </svg>
            </div>
            <span className="font-display text-xl font-semibold">
              CA<span className="text-brand-500">Flow</span>
            </span>
          </div>

          <SignIn
            routing="path"
            path="/login"
            signUpUrl="/signup"
            forceRedirectUrl={from}
            appearance={{
              elements: {
                rootBox: 'w-full',
                cardBox: 'w-full shadow-none',
                card: 'w-full shadow-none bg-transparent p-0',
                headerTitle: 'font-display text-[26px] font-light tracking-tight',
                headerSubtitle: 'text-secondary text-sm',
                socialButtonsBlockButton: 'border-default bg-surface-2 hover:bg-surface-3 text-primary font-medium',
                formFieldLabel: 'text-primary text-[12.5px] font-medium',
                formFieldInput: 'border-default bg-surface-2 focus:border-brand-500 focus:ring-brand-500/10 rounded-lg text-sm',
                formButtonPrimary: 'bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm',
                footerActionLink: 'text-brand-500 hover:text-brand-600 font-medium',
                dividerLine: 'bg-[var(--border-default)]',
                dividerText: 'text-tertiary',
              },
            }}
          />
        </div>
      </div>
    </div>
  )
}
