import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'
import { onAuthFailure } from '../api/client'
import { tokenStorage } from './tokenStorage'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'
import type { SignInPayload, SignUpPayload, User } from '../api/types'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  /** Bootstrap: if we hold tokens, validate them via /auth/me. */
  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      if (!tokenStorage.get()) {
        setStatus('unauthenticated')
        return
      }
      try {
        const me = await authApi.me()
        if (cancelled) return
        setUser(me)
        setStatus('authenticated')
      } catch {
        // /auth/me failed even after the interceptor's refresh attempt.
        if (cancelled) return
        tokenStorage.clear()
        setUser(null)
        setStatus('unauthenticated')
      }
    }

    void bootstrap()
    return () => {
      cancelled = true
    }
  }, [])

  /** React to an unrecoverable 401 surfaced by the axios interceptor. */
  useEffect(() => {
    return onAuthFailure(() => {
      setUser(null)
      setStatus('unauthenticated')
    })
  }, [])

  const signIn = useCallback(async (payload: SignInPayload) => {
    const { user: signedInUser, tokens } = await authApi.signIn(payload)
    tokenStorage.set(tokens)
    setUser(signedInUser)
    setStatus('authenticated')
  }, [])

  const signUp = useCallback(async (payload: SignUpPayload) => {
    const { user: newUser, tokens } = await authApi.signUp(payload)
    tokenStorage.set(tokens)
    setUser(newUser)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    tokenStorage.clear()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, signIn, signUp, logout }),
    [status, user, signIn, signUp, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
