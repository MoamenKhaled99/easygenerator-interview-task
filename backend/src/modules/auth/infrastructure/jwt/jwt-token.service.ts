import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppConfigService } from '../../../../shared/infrastructure/config/app-config.service';
import {
  RefreshPayload,
  TokenPair,
  TokenService,
  TokenSubject,
} from '../../domain/token-service.port';

interface RefreshClaims {
  sub: string;
}

/**
 * JWT implementation of the token port. Access and refresh tokens are signed
 * with separate secrets so a leaked access secret cannot mint refresh tokens.
 */
@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: AppConfigService,
  ) {}

  async issueTokens(subject: TokenSubject): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { email: subject.email },
        {
          subject: subject.id,
          secret: this.config.jwtAccessSecret,
          expiresIn: this.config.jwtAccessTtl,
        },
      ),
      this.jwt.signAsync(
        {},
        {
          subject: subject.id,
          // Unique id per refresh token: guarantees rotation yields a fresh
          // token and enables per-token revocation if sessions are added.
          jwtid: randomUUID(),
          secret: this.config.jwtRefreshSecret,
          expiresIn: this.config.jwtRefreshTtl,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  async verifyRefreshToken(token: string): Promise<RefreshPayload | null> {
    try {
      const claims = await this.jwt.verifyAsync<RefreshClaims>(token, {
        secret: this.config.jwtRefreshSecret,
      });
      return { sub: claims.sub };
    } catch {
      return null;
    }
  }
}
