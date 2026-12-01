import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfigService } from '../../../../shared/infrastructure/config/app-config.service';

export interface JwtAccessPayload {
  sub: string;
  email: string;
}

/** Shape attached to `request.user` on authenticated requests. */
export interface AuthenticatedUser {
  id: string;
  email: string;
}

/**
 * Validates the access JWT on protected routes. Passport verifies the
 * signature and expiry before `validate` runs; we just shape the principal.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: AppConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwtAccessSecret,
    });
  }

  validate(payload: JwtAccessPayload): AuthenticatedUser {
    return { id: payload.sub, email: payload.email };
  }
}
