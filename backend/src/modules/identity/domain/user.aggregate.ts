import { AggregateRoot } from '../../../shared/domain/aggregate-root.base';
import { UserId } from './value-objects/user-id.vo';
import { Email } from './value-objects/email.vo';
import { UserName } from './value-objects/user-name.vo';
import { HashedPassword } from './value-objects/hashed-password.vo';

interface UserProps {
  email: Email;
  name: UserName;
  passwordHash: HashedPassword;
  refreshTokenHash: HashedPassword | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * The User aggregate root — the consistency boundary for an account.
 * Constructed only through `register` (new accounts) or `rehydrate`
 * (loading from persistence), never via a public constructor.
 */
export class User extends AggregateRoot<UserId> {
  private props: UserProps;

  private constructor(id: UserId, props: UserProps) {
    super(id);
    this.props = props;
  }

  /** Create a new account. Password must already be hashed by the hasher port. */
  static register(params: {
    email: Email;
    name: UserName;
    passwordHash: HashedPassword;
  }): User {
    const now = new Date();
    return new User(UserId.generate(), {
      email: params.email,
      name: params.name,
      passwordHash: params.passwordHash,
      refreshTokenHash: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitute an existing account from stored state. No invariants re-run. */
  static rehydrate(id: UserId, props: UserProps): User {
    return new User(id, props);
  }

  get email(): Email {
    return this.props.email;
  }

  get name(): UserName {
    return this.props.name;
  }

  get passwordHash(): HashedPassword {
    return this.props.passwordHash;
  }

  get refreshTokenHash(): HashedPassword | null {
    return this.props.refreshTokenHash;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /** Record the hash of the currently-issued refresh token (sign-in / rotation). */
  attachRefreshToken(hash: HashedPassword): void {
    this.props.refreshTokenHash = hash;
    this.touch();
  }

  /** Invalidate the active refresh token (logout). */
  revokeRefreshToken(): void {
    this.props.refreshTokenHash = null;
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }
}
