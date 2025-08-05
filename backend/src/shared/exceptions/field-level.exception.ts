import { HttpException, HttpStatus } from '@nestjs/common';

export interface FieldError {
  error: string;
  message: string;
  type: 'error' | 'warning' | 'info';
  location: string;
}

export interface FieldLevelExceptionResponse {
  errors: FieldError[];
  exception: string;
  path: string;
  code: number;
  timestamp: number;
}

export class FieldLevelException extends HttpException {
  private readonly responseBody: FieldLevelExceptionResponse;

  constructor(errors: FieldError[], path?: string) {
    const response: FieldLevelExceptionResponse = {
      errors: errors.map((error) => ({
        error: error.error,
        message: error.message,
        type: error.type,
        location: error.location,
      })),
      exception: 'FieldLevelException',
      path: path || '',
      code: HttpStatus.BAD_REQUEST,
      timestamp: Date.now(),
    };

    super(response, HttpStatus.BAD_REQUEST);
    this.responseBody = response;
  }

  getResponse(): FieldLevelExceptionResponse {
    return this.responseBody;
  }
}

export function createFieldError(
  error: string,
  message: string,
  location: string,
  type: 'error' | 'warning' | 'info' = 'error',
): FieldError {
  return {
    error,
    message,
    type,
    location,
  };
}
