import { DomainError } from '../domain/domain-error.base';

/**
 * Explicit success/failure wrapper. Use cases return `Result` instead of
 * throwing for expected domain failures, so error handling is type-checked
 * and control flow stays obvious.
 */
export class Result<T, E extends DomainError = DomainError> {
  private constructor(
    public readonly isSuccess: boolean,
    private readonly _value?: T,
    private readonly _error?: E,
  ) {}

  get isFailure(): boolean {
    return !this.isSuccess;
  }

  static ok<T, E extends DomainError = DomainError>(value: T): Result<T, E> {
    return new Result<T, E>(true, value, undefined);
  }

  static fail<T, E extends DomainError = DomainError>(error: E): Result<T, E> {
    return new Result<T, E>(false, undefined, error);
  }

  get value(): T {
    if (!this.isSuccess) {
      throw new Error('Cannot read value of a failed Result.');
    }
    return this._value as T;
  }

  get error(): E {
    if (this.isSuccess) {
      throw new Error('Cannot read error of a successful Result.');
    }
    return this._error as E;
  }
}

/**
 * Combines many results — returns the first failure, or ok(void) if all pass.
 * Handy when constructing several value objects at once.
 */
export function combine(results: Result<unknown>[]): Result<void> {
  for (const result of results) {
    if (result.isFailure) {
      return Result.fail(result.error);
    }
  }
  return Result.ok<void>(undefined);
}
