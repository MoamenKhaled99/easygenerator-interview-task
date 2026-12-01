import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios'
import { API_BASE_URL } from '../config/env'
import { tokenStorage } from '../auth/tokenStorage'
import type { AuthTokens, RefreshResponse } from './types'

/** Endpoints that must never carry a (possibly stale) access token header. */
const AUTH_FREE_PATHS = ['/auth/sign-in', '/auth/sign-up', '/auth/refresh']

/** Extra per-request flags we set internally. */
interface RetriableConfig extends InternalAxiosRequestConfig {
  /** Set once we have already attempted a token refresh for this request. */
  _retry?: boolean
  /** Opt a request out of the Authorization header + 401-refresh handling. */
  skipAuthRefresh?: boolean
}

/**
 * Subscribers notified when the session can no longer be recovered (refresh
 * failed or there was no refresh token). The auth layer uses this to clear
 * state and bounce the user to the sign-in page, keeping navigation concerns
 * out of the HTTP layer.
 */
type AuthFailureListener = () => void
const authFailureListeners = new Set<AuthFailureListener>()

export function onAuthFailure(listener: AuthFailureListener): () => void {
  authFailureListeners.add(listener)
  return () => authFailureListeners.delete(listener)
}

function emitAuthFailure(): void {
  tokenStorage.clear()
  authFailureListeners.forEach((listener) => listener())
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// --- Request interceptor: attach the access token -------------------------
apiClient.interceptors.request.use((config) => {
  const typed = config as RetriableConfig
  const url = config.url ?? ''
  const isAuthFree = AUTH_FREE_PATHS.some((path) => url.includes(path))

  if (!typed.skipAuthRefresh && !isAuthFree) {
    const accessToken = tokenStorage.getAccessToken()
    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`)
    }
  }
  return config
})

// --- Single-flight refresh ------------------------------------------------
// If several requests 401 at once we must refresh only once and have the rest
// await that same promise, then retry with the rotated token.
let refreshPromise: Promise<AuthTokens> | null = null

async function refreshTokens(): Promise<AuthTokens> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) throw new Error('No refresh token available')

  // Use a bare axios call so this request is not itself intercepted.
  const { data } = await axios.post<RefreshResponse>(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken },
    { headers: { 'Content-Type': 'application/json' }, timeout: 15_000 },
  )

  tokenStorage.set(data.tokens)
  return data.tokens
}

// --- Response interceptor: refresh-and-retry on 401 -----------------------
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined
    const status = error.response?.status

    const canRetry =
      status === 401 &&
      original != null &&
      !original._retry &&
      !original.skipAuthRefresh &&
      !AUTH_FREE_PATHS.some((path) => (original.url ?? '').includes(path))

    if (!canRetry || original == null) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      refreshPromise = refreshPromise ?? refreshTokens()
      const tokens = await refreshPromise
      original.headers.set('Authorization', `Bearer ${tokens.accessToken}`)
      return apiClient(original)
    } catch (refreshError) {
      emitAuthFailure()
      return Promise.reject(refreshError)
    } finally {
      refreshPromise = null
    }
  },
)
