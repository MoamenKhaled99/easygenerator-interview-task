import { Result } from '../../../shared/application/result';
import { UserSnapshot } from './user-snapshot';

/** DI token for the Identity module's inbound port. */
export const IDENTITY_PORT = Symbol('IDENTITY_PORT');

export interface RegisterUserInput {
  email: string;
  name: string;
  password: string;
}

/**
 * Inbound port exposed by the Identity module and consumed by the Auth module.
 * This is the ONLY surface other modules may use — the User aggregate,
 * repositories and hasher stay private to Identity.
 */
export interface IdentityPort {
  register(input: RegisterUserInput): Promise<Result<UserSnapshot>>;
  verifyCredentials(email: string, password: string): Promise<UserSnapshot | null>;
  findById(userId: string): Promise<UserSnapshot | null>;
  setRefreshToken(userId: string, refreshToken: string): Promise<void>;
  matchesRefreshToken(userId: string, refreshToken: string): Promise<boolean>;
  clearRefreshToken(userId: string): Promise<void>;
}
