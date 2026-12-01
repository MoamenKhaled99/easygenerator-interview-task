import { ValueObject } from '../../../../shared/domain/value-object.base';
import { Result } from '../../../../shared/application/result';
import { InvalidUserNameError } from '../errors/identity.errors';

const MIN_LENGTH = 3;
const MAX_LENGTH = 100;

/**
 * A user's display name. Minimum 3 characters per the task requirements.
 */
export class UserName extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }

  static create(raw: string): Result<UserName, InvalidUserNameError> {
    const trimmed = (raw ?? '').trim();
    if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
      return Result.fail(new InvalidUserNameError());
    }
    return Result.ok(new UserName(trimmed));
  }
}
