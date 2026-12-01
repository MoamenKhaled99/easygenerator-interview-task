import { User } from './user.aggregate';
import { UserId } from './value-objects/user-id.vo';
import { Email } from './value-objects/email.vo';

/** DI token for the repository port (interfaces have no runtime presence). */
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

/**
 * Outbound port: how the application persists and loads User aggregates.
 * The implementation lives in infrastructure (Mongoose).
 */
export interface UserRepository {
  save(user: User): Promise<void>;
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  existsByEmail(email: Email): Promise<boolean>;
}
