import { User } from '../domain/user.aggregate';

/** A safe read-model of a user that crosses module boundaries (no VOs, no hashes). */
export interface UserSnapshot {
  id: string;
  email: string;
  name: string;
}

export function toUserSnapshot(user: User): UserSnapshot {
  return {
    id: user.id.value,
    email: user.email.value,
    name: user.name.value,
  };
}
