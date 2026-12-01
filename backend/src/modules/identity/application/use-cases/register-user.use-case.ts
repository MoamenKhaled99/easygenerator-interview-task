import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { Email } from '../../domain/value-objects/email.vo';
import { UserName } from '../../domain/value-objects/user-name.vo';
import { Password } from '../../domain/value-objects/password.vo';
import { User } from '../../domain/user.aggregate';
import { USER_REPOSITORY, UserRepository } from '../../domain/user.repository';
import { PASSWORD_HASHER, PasswordHasher } from '../../domain/password-hasher.port';
import { EmailAlreadyInUseError } from '../../domain/errors/identity.errors';
import { RegisterUserInput } from '../identity.port';
import { UserSnapshot, toUserSnapshot } from '../user-snapshot';

/**
 * Registers a new account: validates inputs through value objects, enforces
 * email uniqueness, hashes the password, and persists the aggregate.
 */
@Injectable()
export class RegisterUserUseCase implements UseCase<RegisterUserInput, Result<UserSnapshot>> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: RegisterUserInput): Promise<Result<UserSnapshot>> {
    const email = Email.create(input.email);
    if (email.isFailure) return Result.fail(email.error);

    const name = UserName.create(input.name);
    if (name.isFailure) return Result.fail(name.error);

    const password = Password.create(input.password);
    if (password.isFailure) return Result.fail(password.error);

    if (await this.users.existsByEmail(email.value)) {
      return Result.fail(new EmailAlreadyInUseError());
    }

    const passwordHash = await this.hasher.hash(password.value.value);
    const user = User.register({ email: email.value, name: name.value, passwordHash });
    await this.users.save(user);

    return Result.ok(toUserSnapshot(user));
  }
}
