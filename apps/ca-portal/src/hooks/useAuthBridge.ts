import { useEffect } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useQuery } from '@tanstack/react-query'
import { api, setTokenGetter } from '@/services/api'
import type { MeResponse } from '@caflow/types'

export function useAuthBridge() {
  const { getToken, isSignedIn, isLoaded } = useAuth()
  const { user: clerkUser } = useUser()

  // Wire the Clerk token getter into our axios instance
  useEffect(() => {
    setTokenGetter(getToken)
  }, [getToken])

  // Fetch our internal user + workspace data
  const {
    data: me,
    isLoading: isMeLoading,
    error,
    refetch: refetchMe,
  } = useQuery<MeResponse & { needsOnboarding: boolean }>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await api.get('/api/auth/me')
      return res.data.data
    },
    enabled: isLoaded && !!isSignedIn,
    staleTime: 60_000,
    retry: false,
  })

  return {
    isLoaded,
    isSignedIn: !!isSignedIn,
    clerkUser,
    user: me?.user ?? null,
    workspace: me?.workspace ?? null,
    needsOnboarding: me?.needsOnboarding ?? false,
    isMeLoading,
    error,
    refetchMe,
  }
}
