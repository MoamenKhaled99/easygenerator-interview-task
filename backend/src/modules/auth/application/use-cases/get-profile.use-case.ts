import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { IDENTITY_PORT, IdentityPort } from '../../../identity/application/identity.port';
import { UserSnapshot } from '../../../identity/application/user-snapshot';
import { UserNotFoundError } from '../../../identity/domain/errors/identity.errors';

export interface GetProfileQuery {
  userId: string;
}

/** Returns the authenticated user's profile — backs the protected `/auth/me`. */
@Injectable()
export class GetProfileUseCase implements UseCase<GetProfileQuery, Result<UserSnapshot>> {
  constructor(@Inject(IDENTITY_PORT) private readonly identity: IdentityPort) {}

  async execute(query: GetProfileQuery): Promise<Result<UserSnapshot>> {
    const user = await this.identity.findById(query.userId);
    if (!user) {
      return Result.fail(new UserNotFoundError());
    }
    return Result.ok(user);
  }
}
