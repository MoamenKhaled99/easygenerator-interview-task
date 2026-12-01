import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/application/result';
import { Email } from '../domain/value-objects/email.vo';
import { UserId } from '../domain/value-objects/user-id.vo';
import { User } from '../domain/user.aggregate';
import { USER_REPOSITORY, UserRepository } from '../domain/user.repository';
import { PASSWORD_HASHER, PasswordHasher } from '../domain/password-hasher.port';
import { RegisterUserUseCase } from './use-cases/register-user.use-case';
import { IdentityPort, RegisterUserInput } from './identity.port';
import { UserSnapshot, toUserSnapshot } from './user-snapshot';

/**
 * Concrete implementation of the Identity inbound port.
 * Orchestrates domain + infrastructure and exposes only safe read-models.
 */
@Injectable()
export class IdentityFacade implements IdentityPort {
  constructor(
    private readonly registerUser: RegisterUserUseCase,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  register(input: RegisterUserInput): Promise<Result<UserSnapshot>> {
    return this.registerUser.execute(input);
  }

  async verifyCredentials(email: string, password: string): Promise<UserSnapshot | null> {
    const emailVo = Email.create(email);
    if (emailVo.isFailure) return null;

    const user = await this.users.findByEmail(emailVo.value);
    if (!user) return null;

    const matches = await this.hasher.compare(password, user.passwordHash);
    return matches ? toUserSnapshot(user) : null;
  }

  async findById(userId: string): Promise<UserSnapshot | null> {
    const user = await this.loadUser(userId);
    return user ? toUserSnapshot(user) : null;
  }

  async setRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const user = await this.loadUser(userId);
    if (!user) return;
    const hash = await this.hasher.hash(this.digest(refreshToken));
    user.attachRefreshToken(hash);
    await this.users.save(user);
  }

  async matchesRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
    const user = await this.loadUser(userId);
    if (!user || !user.refreshTokenHash) return false;
    return this.hasher.compare(this.digest(refreshToken), user.refreshTokenHash);
  }

  async clearRefreshToken(userId: string): Promise<void> {
    const user = await this.loadUser(userId);
    if (!user) return;
    user.revokeRefreshToken();
    await this.users.save(user);
  }

  private async loadUser(userId: string): Promise<User | null> {
    const id = UserId.create(userId);
    if (id.isFailure) return null;
    return this.users.findById(id.value);
  }

  /**
   * bcrypt silently truncates inputs beyond 72 bytes; a JWT is longer, so we
   * fold the token into a fixed-length, high-entropy SHA-256 digest first.
   */
  private digest(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
