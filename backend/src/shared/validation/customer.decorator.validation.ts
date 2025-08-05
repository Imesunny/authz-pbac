/*eslint-disable*/
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

const ONE_SECOND = 1000;

export function IsValidTimestamp(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidTimestamp',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: number, args: ValidationArguments) {
          const epoch = 0; // January 1, 1970
          const currentTimestamp = Math.ceil(Date.now() / 1000);

          return value >= epoch && value <= currentTimestamp + 60 * ONE_SECOND;
        },
        defaultMessage(args: ValidationArguments) {
          return `the time must be a valid number between ${0} and ${Math.floor(
            Date.now() / 1000,
          )}`;
        },
      },
    });
  };
}
