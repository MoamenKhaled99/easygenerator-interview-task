import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { PageLoader } from '../components/PageLoader'

/**
 * Gates authenticated-only routes. The session itself is validated against
 * `GET /auth/me` once, in <AuthProvider>, so this guard just reacts to the
 * resolved status (no duplicate network calls).
 *
 * Unauthenticated users are redirected to /sign-in, and the location they
 * tried to reach is preserved so we can send them back after sign-in.
 */
export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader label="Checking your session…" />

  if (status === 'unauthenticated') {
    return <Navigate to="/sign-in" replace state={{ from: location }} />
  }

  return <Outlet />
}
