import { createContext } from 'react'
import type { SignInPayload, SignUpPayload, User } from '../api/types'

/**
 * `loading`  – bootstrapping: we have tokens and are validating them.
 * `authenticated`   – `user` is populated.
 * `unauthenticated` – no valid session.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  signIn: (payload: SignInPayload) => Promise<void>
  signUp: (payload: SignUpPayload) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
