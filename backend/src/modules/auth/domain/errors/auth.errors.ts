import { DomainError, DomainErrorCategory } from '../../../../shared/domain/domain-error.base';

export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';
  readonly category = DomainErrorCategory.Unauthorized;
  constructor() {
    // Deliberately vague — never reveal whether the email or the password was wrong.
    super('Invalid email or password.');
  }
}

export class InvalidRefreshTokenError extends DomainError {
  readonly code = 'INVALID_REFRESH_TOKEN';
  readonly category = DomainErrorCategory.Unauthorized;
  constructor() {
    super('Refresh token is invalid or has expired.');
  }
}
