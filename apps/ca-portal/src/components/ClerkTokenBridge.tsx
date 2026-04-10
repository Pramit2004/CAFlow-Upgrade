import { useEffect } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { setTokenGetter } from '@/services/api'

/**
 * Wires the Clerk session token into our axios instance.
 * MUST be mounted at the top of the app tree, OUTSIDE of any auth guards,
 * so that pages like /onboarding (which run before AuthGuard) can make
 * authenticated API calls.
 */
export function ClerkTokenBridge({ children }: { children: React.ReactNode }) {
  const { getToken, isLoaded } = useAuth()

  useEffect(() => {
    setTokenGetter(getToken)
  }, [getToken])

  // Don't render until Clerk has loaded — prevents race conditions
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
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
    )
  }

  return <>{children}</>
}
