import type { AuthTokens } from '../api/types'

/**
 * Token persistence.
 *
 * Tokens are kept in `localStorage`. This is a deliberate, documented
 * trade-off (see README): it keeps the session across reloads and tabs and
 * keeps the implementation simple, at the cost of being readable by any
 * script that runs on the page — so it is vulnerable to XSS token theft. The
 * production-grade alternative is httpOnly, Secure, SameSite cookies set by
 * the backend, which this frontend could adopt without touching UI code.
 *
 * All access goes through this module so storage is easy to swap and so reads
 * never throw (private mode / disabled storage degrade gracefully).
 */
const ACCESS_TOKEN_KEY = 'moca.accessToken'
const REFRESH_TOKEN_KEY = 'moca.refreshToken'

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* storage unavailable — session simply won't persist */
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export const tokenStorage = {
  getAccessToken(): string | null {
    return safeGet(ACCESS_TOKEN_KEY)
  },

  getRefreshToken(): string | null {
    return safeGet(REFRESH_TOKEN_KEY)
  },

  get(): AuthTokens | null {
    const accessToken = safeGet(ACCESS_TOKEN_KEY)
    const refreshToken = safeGet(REFRESH_TOKEN_KEY)
    if (!accessToken || !refreshToken) return null
    return { accessToken, refreshToken }
  },

  set(tokens: AuthTokens): void {
    safeSet(ACCESS_TOKEN_KEY, tokens.accessToken)
    safeSet(REFRESH_TOKEN_KEY, tokens.refreshToken)
  },

  clear(): void {
    safeRemove(ACCESS_TOKEN_KEY)
    safeRemove(REFRESH_TOKEN_KEY)
  },
}
