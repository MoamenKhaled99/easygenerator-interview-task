import { DomainError, DomainErrorCategory } from '../../../../shared/domain/domain-error.base';

export class InvalidUserIdError extends DomainError {
  readonly code = 'INVALID_USER_ID';
  readonly category = DomainErrorCategory.Validation;
  constructor() {
    super('User id must be a non-empty string.');
  }
}

export class InvalidEmailError extends DomainError {
  readonly code = 'INVALID_EMAIL';
  readonly category = DomainErrorCategory.Validation;
  constructor(value: string) {
    super(`"${value}" is not a valid email address.`);
  }
}

export class InvalidUserNameError extends DomainError {
  readonly code = 'INVALID_NAME';
  readonly category = DomainErrorCategory.Validation;
  constructor() {
    super('Name must be at least 3 characters long.');
  }
}

export class WeakPasswordError extends DomainError {
  readonly code = 'WEAK_PASSWORD';
  readonly category = DomainErrorCategory.Validation;
  constructor() {
    super(
      'Password must be at least 8 characters and include at least one letter, one number, and one special character.',
    );
  }
}

export class EmailAlreadyInUseError extends DomainError {
  readonly code = 'EMAIL_ALREADY_IN_USE';
  readonly category = DomainErrorCategory.Conflict;
  constructor() {
    super('An account with this email already exists.');
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = 'USER_NOT_FOUND';
  readonly category = DomainErrorCategory.NotFound;
  constructor() {
    super('User not found.');
  }
}
