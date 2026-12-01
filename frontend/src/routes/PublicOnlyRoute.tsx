import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { PageLoader } from '../components/PageLoader'

interface LocationState {
  from?: { pathname?: string }
}

/**
 * Gates the sign-in / sign-up pages. Authenticated users are bounced to the
 * app, returning to wherever they were originally headed if we have it.
 */
export function PublicOnlyRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader label="Checking your session…" />

  if (status === 'authenticated') {
    const state = location.state as LocationState | null
    const redirectTo = state?.from?.pathname ?? '/'
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}
