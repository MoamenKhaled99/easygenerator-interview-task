import { randomUUID } from 'node:crypto';
import { ValueObject } from '../../../../shared/domain/value-object.base';
import { Result } from '../../../../shared/application/result';
import { InvalidUserIdError } from '../errors/identity.errors';

/**
 * Identity of the User aggregate. A UUID string so the domain owns identity
 * from creation and stays decoupled from any database id scheme.
 */
export class UserId extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }

  equals(other?: UserId): boolean {
    return !!other && other.value === this.value;
  }

  /** Generate a brand-new identity for a user being registered. */
  static generate(): UserId {
    return new UserId(randomUUID());
  }

  /** Rebuild from a persisted value (repository hydration). */
  static create(value: string): Result<UserId, InvalidUserIdError> {
    if (!value || value.trim().length === 0) {
      return Result.fail(new InvalidUserIdError());
    }
    return Result.ok(new UserId(value));
  }
}
