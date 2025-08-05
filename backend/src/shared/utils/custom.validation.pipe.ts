import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { IsString, IsNotEmpty } from 'class-validator';

export class ValidationErrorDto {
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

export class CustomValidationPipe extends ValidationPipe {
  constructor() {
    super({
      transform: true,
      exceptionFactory: (errors) => {
        return new BadRequestException({
          message: 'Validation failed',
          response: this.flattenValidationErrorsCustom(errors),
        });
      },
    });
  }

  private flattenValidationErrorsCustom(errors: ValidationError[]) {
    const flattenedErrors: Array<ValidationErrorDto> = [];
    const processErrors = (
      errorsArray: ValidationError[],
      parentKey: string = '',
    ) => {
      errorsArray.forEach((error) => {
        const propertyKey = parentKey
          ? `${parentKey}.${error.property}`
          : error.property;
        if (error && error.children && error.children.length > 0) {
          processErrors(error.children, propertyKey);
        }
        if (error.constraints) {
          const constraints: Record<string, string> = error.constraints;
          for (const key in constraints) {
            const errorDTO = {
              error: 'ERR_INVALID_FIELD_' + propertyKey.toUpperCase(),
              message: constraints[key],
              type: 'error',
              location: propertyKey,
            };
            flattenedErrors.push(errorDTO);
          }
        }
      });
    };
    processErrors(errors);
    return flattenedErrors;
  }
}
