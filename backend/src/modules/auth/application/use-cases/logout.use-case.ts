import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { IDENTITY_PORT, IdentityPort } from '../../../identity/application/identity.port';

export interface LogoutCommand {
  userId: string;
}

/** Ends the session by revoking the stored refresh token. */
@Injectable()
export class LogoutUseCase implements UseCase<LogoutCommand, Result<void>> {
  constructor(@Inject(IDENTITY_PORT) private readonly identity: IdentityPort) {}

  async execute(command: LogoutCommand): Promise<Result<void>> {
    await this.identity.clearRefreshToken(command.userId);
    return Result.ok<void>(undefined);
  }
}
