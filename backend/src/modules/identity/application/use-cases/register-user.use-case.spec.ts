import { RegisterUserUseCase } from './register-user.use-case';
import { UserRepository } from '../../domain/user.repository';
import { PasswordHasher } from '../../domain/password-hasher.port';
import { HashedPassword } from '../../domain/value-objects/hashed-password.vo';
import {
  EmailAlreadyInUseError,
  WeakPasswordError,
} from '../../domain/errors/identity.errors';

describe('RegisterUserUseCase', () => {
  let users: jest.Mocked<UserRepository>;
  let hasher: jest.Mocked<PasswordHasher>;
  let useCase: RegisterUserUseCase;

  const validInput = { email: 'jane@example.com', name: 'Jane Doe', password: 'Str0ng!pass' };

  beforeEach(() => {
    users = {
      save: jest.fn().mockResolvedValue(undefined),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsByEmail: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<UserRepository>;

    hasher = {
      hash: jest.fn().mockResolvedValue(HashedPassword.fromHash('hashed-password')),
      compare: jest.fn(),
    } as unknown as jest.Mocked<PasswordHasher>;

    useCase = new RegisterUserUseCase(users, hasher);
  });

  it('registers a user, hashes the password, and persists the aggregate', async () => {
    const result = await useCase.execute(validInput);

    expect(result.isSuccess).toBe(true);
    expect(result.value).toMatchObject({ email: 'jane@example.com', name: 'Jane Doe' });
    expect(hasher.hash).toHaveBeenCalledWith('Str0ng!pass');
    expect(users.save).toHaveBeenCalledTimes(1);
  });

  it('fails with WeakPasswordError and never persists when the password is weak', async () => {
    const result = await useCase.execute({ ...validInput, password: 'weak' });

    expect(result.isFailure).toBe(true);
    expect(result.error).toBeInstanceOf(WeakPasswordError);
    expect(users.save).not.toHaveBeenCalled();
    expect(hasher.hash).not.toHaveBeenCalled();
  });

  it('fails with EmailAlreadyInUseError when the email is taken', async () => {
    users.existsByEmail.mockResolvedValue(true);

    const result = await useCase.execute(validInput);

    expect(result.isFailure).toBe(true);
    expect(result.error).toBeInstanceOf(EmailAlreadyInUseError);
    expect(users.save).not.toHaveBeenCalled();
  });
});
