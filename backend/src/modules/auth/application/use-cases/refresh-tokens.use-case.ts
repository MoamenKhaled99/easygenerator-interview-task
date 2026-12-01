import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../../shared/application/result';
import { UseCase } from '../../../../shared/application/use-case.interface';
import { IDENTITY_PORT, IdentityPort } from '../../../identity/application/identity.port';
import { TOKEN_SERVICE, TokenService, TokenPair } from '../../domain/token-service.port';
import { InvalidRefreshTokenError } from '../../domain/errors/auth.errors';

export interface RefreshTokensCommand {
  refreshToken: string;
}

export interface RefreshResult {
  tokens: TokenPair;
}

/**
 * Validates a refresh token (signature + stored-hash match), then rotates:
 * a new pair is issued and the stored hash is replaced, so a used refresh
 * token cannot be replayed.
 */
@Injectable()
export class RefreshTokensUseCase implements UseCase<RefreshTokensCommand, Result<RefreshResult>> {
  constructor(
    @Inject(IDENTITY_PORT) private readonly identity: IdentityPort,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
  ) {}

  async execute(command: RefreshTokensCommand): Promise<Result<RefreshResult>> {
    const payload = await this.tokens.verifyRefreshToken(command.refreshToken);
    if (!payload) {
      return Result.fail(new InvalidRefreshTokenError());
    }

    const matches = await this.identity.matchesRefreshToken(payload.sub, command.refreshToken);
    if (!matches) {
      return Result.fail(new InvalidRefreshTokenError());
    }

    const user = await this.identity.findById(payload.sub);
    if (!user) {
      return Result.fail(new InvalidRefreshTokenError());
    }

    const tokens = await this.tokens.issueTokens({ id: user.id, email: user.email });
    await this.identity.setRefreshToken(user.id, tokens.refreshToken);

    return Result.ok({ tokens });
  }
}
