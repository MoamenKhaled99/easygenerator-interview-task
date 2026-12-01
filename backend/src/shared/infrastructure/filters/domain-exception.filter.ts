import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { DomainError, DomainErrorCategory } from '../../domain/domain-error.base';

const CATEGORY_TO_STATUS: Record<DomainErrorCategory, HttpStatus> = {
  [DomainErrorCategory.Validation]: HttpStatus.BAD_REQUEST,
  [DomainErrorCategory.Unauthorized]: HttpStatus.UNAUTHORIZED,
  [DomainErrorCategory.Forbidden]: HttpStatus.FORBIDDEN,
  [DomainErrorCategory.NotFound]: HttpStatus.NOT_FOUND,
  [DomainErrorCategory.Conflict]: HttpStatus.CONFLICT,
};

/**
 * Translates any `DomainError` that reaches the HTTP boundary into a
 * consistent JSON error response. Keeps controllers free of mapping logic.
 */
@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(error: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = CATEGORY_TO_STATUS[error.category] ?? HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(`${error.code}: ${error.message}`, error.stack);
    }

    response.status(status).json({
      statusCode: status,
      error: error.code,
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }
}
