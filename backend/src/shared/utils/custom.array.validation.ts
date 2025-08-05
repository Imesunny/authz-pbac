import {
  PipeTransform,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { ValidationError, validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class ValidationErrorDto {
  error: string;
  message: string;
  type: string;
  location: string;
}

export class CustomArrayValidationPipe<T> implements PipeTransform<any> {
  constructor(private readonly dto: new () => T) {}

  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type == 'param') {
      return value;
    }

    if (!Array.isArray(value)) {
      throw new BadRequestException('Invalid input: expected an array.');
    }

    let customErrors: ValidationErrorDto[] = [];

    for (let i = 0; i < value.length; i++) {
      const val = value[i];
      const arrayItem: any = plainToClass(this.dto, val);
      const errors = await validate(arrayItem);
      if (errors && errors.length) {
        const err = this.flattenValidationErrorsCustom(errors, i);
        customErrors = [...customErrors, ...err];
      }
    }

    if (customErrors && customErrors.length) {
      throw new BadRequestException({
        message: 'Validation failed',
        response: customErrors,
      });
    }

    return value;
  }

  private flattenValidationErrorsCustom(
    errors: ValidationError[],
    idx: number,
  ) {
    const flattenedErrors: Array<ValidationErrorDto> = [];
    const processErrors = (
      errorsArray: ValidationError[],
      parentKey: string = String(idx),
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
