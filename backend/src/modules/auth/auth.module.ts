import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { IdentityModule } from '../identity/identity.module';
import { TOKEN_SERVICE } from './domain/token-service.port';
import { SignUpUseCase } from './application/use-cases/sign-up.use-case';
import { SignInUseCase } from './application/use-cases/sign-in.use-case';
import { RefreshTokensUseCase } from './application/use-cases/refresh-tokens.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { GetProfileUseCase } from './application/use-cases/get-profile.use-case';
import { JwtTokenService } from './infrastructure/jwt/jwt-token.service';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { AuthController } from './interface/http/auth.controller';

/**
 * Auth bounded context — the HTTP entry point for all authentication flows.
 * Depends on Identity only through its inbound port (`IDENTITY_PORT`).
 * Secrets are supplied per-sign call by `JwtTokenService`, so `JwtModule`
 * is registered empty.
 */
@Module({
  imports: [IdentityModule, PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    SignUpUseCase,
    SignInUseCase,
    RefreshTokensUseCase,
    LogoutUseCase,
    GetProfileUseCase,
    JwtStrategy,
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
  ],
})
export class AuthModule {}
