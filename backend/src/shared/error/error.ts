import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { RequestTimeoutException } from '@nestjs/common/exceptions/request-timeout.exception';
import { ServiceUnavailableException } from '@nestjs/common/exceptions/service-unavailable.exception';
import { IsString, IsNotEmpty } from 'class-validator';
import { FieldLevelException } from '@shared/exceptions/field-level.exception';

export const NotFoundError = 'ERROR_NOT_FOUND';
export const InternalServerError = 'ERROR_INTERNAL_SERVER';
export const RequestTimedOut = 'ERROR_REQUEST_TIMEDOUT';
export const ServiceUnavailableError = 'ERROR_SERVICE_UNAVAILABLE';
export const BadRequestError = 'ERROR_BAD_REQUEST';
export const DuplicateResourceError = 'ERROR_DUPLICATE_RESORUCE';
export const UnauthorizedError = 'ERROR_UNAUTHORIZED';
export const ForbiddenError = 'ERROR_FORBIDDEN';
export const ConflictError = 'CONFLICT';

export class ErrorDto {
  @IsString()
  @IsNotEmpty()
  error: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  location: string;
}

export function NewHTTPException(
  statusCode: number,
  response: string | Record<string, unknown> | [],
): HttpException {
  return new HttpException(response, statusCode);
}

export function NotFoundHTTPException(message: string): NotFoundException {
  return new NotFoundException({
    error: NotFoundError,
    message: message,
  });
}

export function BadRequestHTTPException(message: string): BadRequestException {
  return new BadRequestException({
    error: BadRequestError,
    message: message,
  });
}

export function ConflictRequestHttpException(
  message: string,
): ConflictException {
  return new ConflictException({
    error: ConflictError,
    message: message,
  });
}

export function RequestTimeoutHTTPException(
  message: string,
): RequestTimeoutException {
  return new RequestTimeoutException({
    error: RequestTimedOut,
    message: message,
  });
}

export function InternalServerHTTPException(
  message = 'internal server occurred',
): InternalServerErrorException {
  return new InternalServerErrorException({
    error: InternalServerError,
    message: message,
  });
}

export function ServiceUnavailableHTTPException(
  message = 'service unavailable',
): ServiceUnavailableException {
  return new ServiceUnavailableException({
    error: ServiceUnavailableError,
    message: message,
  });
}

export function ConflictHTTPException(
  message: string | object | any = 'resource already exist',
): ConflictException {
  return new ConflictException({
    error: DuplicateResourceError,
    message: message,
  });
}

export function ForbiddenHTTPException(message: string): ForbiddenException {
  return new ForbiddenException({
    error: ForbiddenError,
    message: message,
  });
}

export function NoContentHTTPException(message: string): HttpException {
  return new HttpException(message, HttpStatus.NO_CONTENT);
}

@Catch()
export class CustomExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const traceId = response.getHeader('X-Trace-Id');
    Logger.error(
      `unchecked exception: ${JSON.stringify(exception)}`,
      exception.stack,
      request.url,
      CustomExceptionFilter.name,
    );

    //const resp = exception.message;
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const errors: ErrorDto[] = [];
    const errorResponse = {
      errors: errors,
      exception: exception.constructor.name,
      path: request.url,
      code: status,
      timestamp: new Date().getTime(),
      traceId: traceId, // Make sure you have a header to provide the traceId
    };
    switch (exception instanceof HttpException) {
      case true:
        const exceptionResponse = exception.getResponse() as Record<
          string,
          any
        >;

        if (exception instanceof FieldLevelException) {
          const fieldExceptionResponse = exception.getResponse();
          errorResponse.errors = fieldExceptionResponse.errors;
          errorResponse.exception = fieldExceptionResponse.exception;
          errorResponse.code = fieldExceptionResponse.code;
          errorResponse.timestamp = fieldExceptionResponse.timestamp;
          break;
        }
        const { message, error, response } = exceptionResponse;
        switch (Array.isArray(response)) {
          case true:
            // validation errors
            errorResponse.exception = 'FieldLevelException';
            for (const err of response) {
              errorResponse.errors.push({
                error: err.error,
                message: err.message,
                type: 'error',
                location: err.location,
              });
            }
            break;
          default:
            errorResponse.errors.push({
              error: error || 'Undefined',
              message: message || 'An error occurred',
              type: 'error',
              location: '',
            });
            break;
        }
        break;
      default:
        errorResponse.errors.push({
          error: 'Internal Server Error',
          message: 'internal server error occurred',
          type: 'error',
          location: '',
        });
    }
    response.status(status).json(errorResponse);
  }
}
