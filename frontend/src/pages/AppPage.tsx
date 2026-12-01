import { useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/Button'

export function AppPage() {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      // On success the auth status flips to `unauthenticated`, and
      // <ProtectedRoute> redirects to /sign-in automatically.
      await logout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-4xl items-center justify-end px-4 py-4">
          <div className="flex items-center gap-4">
            {user && (
              <span className="hidden text-sm text-slate-600 sm:inline dark:text-slate-400">
                {user.email}
              </span>
            )}
            <Button
              onClick={handleLogout}
              isLoading={isLoggingOut}
              className="bg-slate-800 hover:bg-slate-700 active:bg-slate-900"
            >
              {isLoggingOut ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 dark:border-slate-800 dark:bg-slate-900">
          {user && (
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Hello, {user.name} 👋
            </p>
          )}
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Welcome to the application.
          </h1>
          <p className="mt-3 max-w-prose text-slate-600 dark:text-slate-400">
            You are signed in. This page is protected — it is only reachable with a
            valid session, and your access token is refreshed automatically in the
            background.
          </p>
        </div>
      </main>
    </div>
  )
}
