import { ValueObject } from '../../../../shared/domain/value-object.base';

/**
 * A one-way hash of a password (or refresh token). The domain treats it as
 * an opaque string; the specific algorithm lives behind the hasher port.
 */
export class HashedPassword extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }

  /** Wrap an already-computed hash (from the hasher or from persistence). */
  static fromHash(hash: string): HashedPassword {
    return new HashedPassword(hash);
  }
}
