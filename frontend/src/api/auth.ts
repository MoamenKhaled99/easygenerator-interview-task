import { apiClient } from './client'
import type {
  AuthResponse,
  MeResponse,
  SignInPayload,
  SignUpPayload,
} from './types'

/**
 * Typed wrappers around the auth endpoints. Components call these instead of
 * touching axios directly, so the REST contract lives in exactly one place.
 */
export const authApi = {
  async signUp(payload: SignUpPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/sign-up', payload)
    return data
  },

  async signIn(payload: SignInPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/sign-in', payload)
    return data
  },

  async me(): Promise<MeResponse> {
    const { data } = await apiClient.get<MeResponse>('/auth/me')
    return data
  },

  /**
   * Ends the session server-side. We swallow failures: the client clears its
   * own tokens regardless, so a logout must always succeed from the user's
   * point of view even if the network call does not.
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout')
    } catch {
      /* best-effort — local tokens are cleared by the caller */
    }
  },
}
