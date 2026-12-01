/**
 * Categories let the HTTP layer map a domain error to a status code
 * without the domain knowing anything about HTTP.
 */
export enum DomainErrorCategory {
  Validation = 'VALIDATION',
  Conflict = 'CONFLICT',
  NotFound = 'NOT_FOUND',
  Unauthorized = 'UNAUTHORIZED',
  Forbidden = 'FORBIDDEN',
}

/**
 * Base class for all domain/application errors.
 * These are returned inside a `Result`, not thrown for control flow.
 */
export abstract class DomainError extends Error {
  /** Stable, machine-readable code (e.g. `EMAIL_ALREADY_IN_USE`). */
  abstract readonly code: string;
  /** Drives HTTP status mapping in the presentation layer. */
  abstract readonly category: DomainErrorCategory;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
