import { User } from '../../domain/user.aggregate';
import { UserId } from '../../domain/value-objects/user-id.vo';
import { Email } from '../../domain/value-objects/email.vo';
import { UserName } from '../../domain/value-objects/user-name.vo';
import { HashedPassword } from '../../domain/value-objects/hashed-password.vo';
import { UserModel } from './user.schema';

export interface UserPersistence {
  _id: string;
  email: string;
  name: string;
  passwordHash: string;
  refreshTokenHash: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Translates between the User aggregate and its persistence representation.
 * Keeps Mongoose concerns out of the domain and vice versa.
 */
export class UserMapper {
  static toPersistence(user: User): UserPersistence {
    return {
      _id: user.id.value,
      email: user.email.value,
      name: user.name.value,
      passwordHash: user.passwordHash.value,
      refreshTokenHash: user.refreshTokenHash ? user.refreshTokenHash.value : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  static toDomain(doc: UserModel): User {
    // Values are already-validated persisted data; `.value` would throw only
    // on genuine data corruption, which is the correct fail-fast behaviour.
    return User.rehydrate(UserId.create(doc._id).value, {
      email: Email.create(doc.email).value,
      name: UserName.create(doc.name).value,
      passwordHash: HashedPassword.fromHash(doc.passwordHash),
      refreshTokenHash: doc.refreshTokenHash
        ? HashedPassword.fromHash(doc.refreshTokenHash)
        : null,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}
