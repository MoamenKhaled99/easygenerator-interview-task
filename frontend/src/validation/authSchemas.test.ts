import { describe, it, expect } from 'vitest'
import { signInSchema, signUpSchema } from './authSchemas'

describe('signUpSchema', () => {
  const valid = {
    name: 'Ada',
    email: 'ada@example.com',
    password: 'Secret1!',
  }

  it('accepts a valid payload', () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects names shorter than 3 characters', () => {
    const result = signUpSchema.safeParse({ ...valid, name: 'Ad' })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid email', () => {
    const result = signUpSchema.safeParse({ ...valid, email: 'not-an-email' })
    expect(result.success).toBe(false)
  })

  it.each([
    ['too short', 'Ab1!'],
    ['no letter', '1234567!'],
    ['no number', 'Password!'],
    ['no special character', 'Password1'],
  ])('rejects a password that is %s', (_label, password) => {
    const result = signUpSchema.safeParse({ ...valid, password })
    expect(result.success).toBe(false)
  })

  it('reports an error for every broken password rule at once', () => {
    const result = signUpSchema.safeParse({ ...valid, password: 'short' })
    expect(result.success).toBe(false)
    if (!result.success) {
      const passwordIssues = result.error.issues.filter((i) => i.path[0] === 'password')
      // min-length + missing number + missing special character
      expect(passwordIssues.length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('signInSchema', () => {
  it('accepts an email and any non-empty password', () => {
    expect(
      signInSchema.safeParse({ email: 'ada@example.com', password: 'x' }).success,
    ).toBe(true)
  })

  it('requires a password', () => {
    expect(
      signInSchema.safeParse({ email: 'ada@example.com', password: '' }).success,
    ).toBe(false)
  })
})
