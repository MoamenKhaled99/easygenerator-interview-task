import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { IDENTITY_PORT, IdentityPort } from '../../../identity/application/identity.port';
import { TOKEN_SERVICE, TokenService } from '../../domain/token-service.port';
import { AuthResult } from '../auth-result';

export interface SignUpCommand {
  email: string;
  name: string;
  password: string;
}

/** Registers an account (delegated to Identity) then starts a session. */
@Injectable()
export class SignUpUseCase implements UseCase<SignUpCommand, Result<AuthResult>> {
  constructor(
    @Inject(IDENTITY_PORT) private readonly identity: IdentityPort,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
  ) {}

  async execute(command: SignUpCommand): Promise<Result<AuthResult>> {
    const registration = await this.identity.register(command);
    if (registration.isFailure) {
      return Result.fail(registration.error);
    }

    const user = registration.value;
    const tokens = await this.tokens.issueTokens({ id: user.id, email: user.email });
    await this.identity.setRefreshToken(user.id, tokens.refreshToken);

    return Result.ok({ user, tokens });
  }
}
