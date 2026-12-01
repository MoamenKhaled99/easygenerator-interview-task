import { ValueObject } from '../../../../shared/domain/value-object.base';
import { Result } from '../../../../shared/application/result';
import { WeakPasswordError } from '../errors/identity.errors';

const MIN_LENGTH = 8;
const HAS_LETTER = /[A-Za-z]/;
const HAS_NUMBER = /\d/;
const HAS_SPECIAL = /[^A-Za-z0-9]/;

/**
 * A raw (plaintext) password that satisfies the account password policy.
 * This VO is the single source of truth for the policy; it exists only
 * transiently in memory and is never persisted — only its hash is stored.
 */
export class Password extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }

  static isStrong(value: string): boolean {
    return (
      typeof value === 'string' &&
      value.length >= MIN_LENGTH &&
      HAS_LETTER.test(value) &&
      HAS_NUMBER.test(value) &&
      HAS_SPECIAL.test(value)
    );
  }

  static create(raw: string): Result<Password, WeakPasswordError> {
    if (!Password.isStrong(raw)) {
      return Result.fail(new WeakPasswordError());
    }
    return Result.ok(new Password(raw));
  }
}
