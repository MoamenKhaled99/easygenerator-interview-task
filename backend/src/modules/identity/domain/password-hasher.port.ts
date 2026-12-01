import { HashedPassword } from './value-objects/hashed-password.vo';

/** DI token for the password hasher port. */
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

/**
 * Outbound port for one-way hashing and verification.
 * Implemented with bcrypt in infrastructure; swappable (e.g. argon2).
 */
export interface PasswordHasher {
  hash(plain: string): Promise<HashedPassword>;
  compare(plain: string, hash: HashedPassword): Promise<boolean>;
}
