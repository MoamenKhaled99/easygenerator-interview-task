import { ValueObject } from '../../../../shared/domain/value-object.base';
import { Result } from '../../../../shared/application/result';
import { InvalidEmailError } from '../errors/identity.errors';

// Pragmatic RFC-5322-ish check; the real authority on deliverability is a
// verification email, which is out of scope here.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * A normalized, structurally valid email address.
 * Stored lower-cased so uniqueness checks are case-insensitive.
 */
export class Email extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }

  static create(raw: string): Result<Email, InvalidEmailError> {
    const normalized = (raw ?? '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalized) || normalized.length > 254) {
      return Result.fail(new InvalidEmailError(raw));
    }
    return Result.ok(new Email(normalized));
  }
}
