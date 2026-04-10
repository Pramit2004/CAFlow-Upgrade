import { Navigate, useLocation } from 'react-router-dom'
import { useAuthBridge } from '@/hooks/useAuthBridge'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2.5">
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
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, needsOnboarding, isMeLoading } = useAuthBridge()
  const location = useLocation()

  if (!isLoaded || isMeLoading) {
    return <LoadingScreen />
  }

  if (!isSignedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (needsOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}
