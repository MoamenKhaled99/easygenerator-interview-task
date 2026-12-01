import { describe, it, expect } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import { getApiErrorMessage } from './errors'
import type { ApiErrorBody } from './types'

function makeAxiosError(status: number, data: unknown): AxiosError {
  const error = new AxiosError('Request failed')
  error.response = {
    status,
    statusText: '',
    data,
    headers: {},
    config: { headers: new AxiosHeaders() },
  }
  return error
}

describe('getApiErrorMessage', () => {
  it('surfaces a string message from the backend error body', () => {
    const body: ApiErrorBody = {
      statusCode: 401,
      error: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
      timestamp: new Date().toISOString(),
    }
    expect(getApiErrorMessage(makeAxiosError(401, body))).toBe('Invalid email or password')
  })

  it('joins an array of validation messages', () => {
    const body: ApiErrorBody = {
      statusCode: 400,
      error: 'VALIDATION_ERROR',
      message: ['email must be an email', 'name is too short'],
      timestamp: new Date().toISOString(),
    }
    expect(getApiErrorMessage(makeAxiosError(400, body))).toBe(
      'email must be an email\nname is too short',
    )
  })

  it('returns a friendly message when there is no response (network error)', () => {
    const error = new AxiosError('Network Error')
    expect(getApiErrorMessage(error)).toMatch(/could not reach the server/i)
  })

  it('falls back for unknown thrown values', () => {
    expect(getApiErrorMessage('boom')).toBe('Something went wrong. Please try again.')
  })
})
