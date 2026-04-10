import { ClerkProvider } from '@clerk/clerk-react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { Toaster } from 'sonner'
import { ClerkTokenBridge } from '@/components/ClerkTokenBridge'

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!CLERK_KEY) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in environment variables')
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export function App() {
  return (
    <ClerkProvider publishableKey={CLERK_KEY} afterSignOutUrl="/login">
      <QueryClientProvider client={queryClient}>
        <ClerkTokenBridge>
          <RouterProvider router={router} />
        </ClerkTokenBridge>
        <Toaster
          position="top-right"
          richColors
          toastOptions={{ style: { fontFamily: '"DM Sans", sans-serif' } }}
        />
      </QueryClientProvider>
    </ClerkProvider>
  )
}
