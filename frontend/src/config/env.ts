/**
 * Centralised, typed access to Vite environment variables.
 *
 * `VITE_API_BASE_URL` is the only required variable. We fall back to the local
 * backend default so the app still boots if `.env` was not copied, but we warn
 * loudly in development so the misconfiguration is obvious.
 */
const DEFAULT_API_BASE_URL = 'http://localhost:3000'

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!rawBaseUrl && import.meta.env.DEV) {
  // eslint-disable-next-line no-console
  console.warn(
    `[env] VITE_API_BASE_URL is not set. Falling back to ${DEFAULT_API_BASE_URL}. ` +
      'Copy .env.example to .env to configure it.',
  )
}

/** Backend REST API base URL, without a trailing slash. */
export const API_BASE_URL = (rawBaseUrl ?? DEFAULT_API_BASE_URL).replace(/\/+$/, '')
