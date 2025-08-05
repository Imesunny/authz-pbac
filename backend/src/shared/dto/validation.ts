/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsValidTimestamp(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidTimestamp',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'number' || !Number.isInteger(value)) {
            return false;
          }

          const epoch = 0; // January 1, 1970
          const currentTimestamp = Math.ceil(Date.now() / 1000);

          return value >= epoch && value <= currentTimestamp;
        },
        defaultMessage(args: ValidationArguments) {
          return `the time must be a valid number between 0 and ${Math.floor(
            Date.now() / 1000,
          )}`;
        },
      },
    });
  };
}
