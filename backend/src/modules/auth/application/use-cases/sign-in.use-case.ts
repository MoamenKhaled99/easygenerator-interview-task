import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { IDENTITY_PORT, IdentityPort } from '../../../identity/application/identity.port';
import { TOKEN_SERVICE, TokenService } from '../../domain/token-service.port';
import { InvalidCredentialsError } from '../../domain/errors/auth.errors';
import { AuthResult } from '../auth-result';

export interface SignInCommand {
  email: string;
  password: string;
}

/** Verifies credentials and starts a session on success. */
@Injectable()
export class SignInUseCase implements UseCase<SignInCommand, Result<AuthResult>> {
  constructor(
    @Inject(IDENTITY_PORT) private readonly identity: IdentityPort,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
  ) {}

  async execute(command: SignInCommand): Promise<Result<AuthResult>> {
    const user = await this.identity.verifyCredentials(command.email, command.password);
    if (!user) {
      return Result.fail(new InvalidCredentialsError());
    }

    const tokens = await this.tokens.issueTokens({ id: user.id, email: user.email });
    await this.identity.setRefreshToken(user.id, tokens.refreshToken);

    return Result.ok({ user, tokens });
  }
}
