/**
 * Shapes of the backend REST contract. These mirror the API exactly so the
 * rest of the app never has to reach for `any`.
 */

/** A user as returned by the backend. */
export interface User {
  id: string
  email: string
  name: string
}

/** Access + refresh token pair. */
export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

/** Response body for `POST /auth/sign-up` and `POST /auth/sign-in`. */
export interface AuthResponse {
  user: User
  tokens: AuthTokens
}

/** Response body for `POST /auth/refresh`. */
export interface RefreshResponse {
  tokens: AuthTokens
}

/** `GET /auth/me` returns the user directly. */
export type MeResponse = User

/** Request payloads. */
export interface SignUpPayload {
  email: string
  name: string
  password: string
}

export interface SignInPayload {
  email: string
  password: string
}

/**
 * Canonical error shape returned by the backend's global exception filter:
 * `{ statusCode, error, message, timestamp }`.
 *
 * `message` may be a single string or an array of strings (e.g. validation
 * errors), and `error` is a stable machine-readable code.
 */
export interface ApiErrorBody {
  statusCode: number
  error: string
  message: string | string[]
  timestamp: string
}
