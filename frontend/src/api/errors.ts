import { AxiosError } from 'axios'
import type { ApiErrorBody } from './types'

/** Type guard: does this value look like the backend's error body? */
export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null) return false
  const body = value as Record<string, unknown>
  return (
    typeof body.statusCode === 'number' &&
    typeof body.error === 'string' &&
    (typeof body.message === 'string' || Array.isArray(body.message))
  )
}

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.'
const NETWORK_MESSAGE =
  'Could not reach the server. Check your connection and that the API is running.'

/**
 * Turn any thrown value from an API call into a single human-readable string
 * suitable for display. Handles the backend's `{ message: string | string[] }`
 * contract, network failures, and unknown shapes — never returns `undefined`.
 */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    // No response => network/CORS/timeout error.
    if (!error.response) {
      return error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : NETWORK_MESSAGE
    }

    const data: unknown = error.response.data
    if (isApiErrorBody(data)) {
      return Array.isArray(data.message)
        ? data.message.join('\n')
        : data.message || DEFAULT_MESSAGE
    }

    return error.message || DEFAULT_MESSAGE
  }

  if (error instanceof Error) return error.message || DEFAULT_MESSAGE

  return DEFAULT_MESSAGE
}
