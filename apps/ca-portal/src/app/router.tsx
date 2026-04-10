import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AuthGuard } from '@/components/layout/AuthGuard'

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const SignupPage = lazy(() => import('@/pages/auth/SignupPage'))
const SSOCallbackPage = lazy(() => import('@/pages/auth/SSOCallbackPage'))
const OnboardingPage = lazy(() => import('@/pages/auth/OnboardingPage'))
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'))
const ClientsPage = lazy(() => import('@/pages/clients/ClientsPage'))
const ClientDetailPage = lazy(() => import('@/pages/clients/ClientDetailPage'))
const CasesPage = lazy(() => import('@/pages/cases/CasesPage'))
const CaseDetailPage = lazy(() => import('@/pages/cases/CaseDetailPage'))
const PlaceholderPage = lazy(() => import('@/pages/PlaceholderPage'))

function Loading() {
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

const wrap = (el: React.ReactNode) => <Suspense fallback={<Loading />}>{el}</Suspense>

export const router = createBrowserRouter([
  // Public
  { path: '/login', element: wrap(<LoginPage />) },
  { path: '/login/*', element: wrap(<LoginPage />) },
  { path: '/signup', element: wrap(<SignupPage />) },
  { path: '/signup/*', element: wrap(<SignupPage />) },
  { path: '/sso-callback', element: wrap(<SSOCallbackPage />) },
  { path: '/onboarding', element: wrap(<OnboardingPage />) },

  // Protected
  {
    element: (
      <AuthGuard>
        <AppShell />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: '/dashboard', element: wrap(<DashboardPage />) },
      { path: '/tasks', element: wrap(<PlaceholderPage />) },
      { path: '/clients', element: wrap(<ClientsPage />) },
      { path: '/clients/:id', element: wrap(<ClientDetailPage />) },
      { path: '/cases', element: wrap(<CasesPage />) },
      { path: '/cases/:id', element: wrap(<CaseDetailPage />) },
      { path: '/documents', element: wrap(<PlaceholderPage />) },
      { path: '/fees/invoices', element: wrap(<PlaceholderPage />) },
      { path: '/fees/payments', element: wrap(<PlaceholderPage />) },
      { path: '/calendar', element: wrap(<PlaceholderPage />) },
      { path: '/team', element: wrap(<PlaceholderPage />) },
      { path: '/settings/firm', element: wrap(<PlaceholderPage />) },
      { path: '/settings/notifications', element: wrap(<PlaceholderPage />) },
      { path: '/communications', element: wrap(<PlaceholderPage />) },
    ],
  },

  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
