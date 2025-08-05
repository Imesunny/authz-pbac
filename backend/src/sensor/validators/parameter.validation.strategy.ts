import { BadRequestHTTPException } from '@shared/error/error';
import { SensorParameter, ParameterDataType } from '@sensor/dto/parameter.dto';
import { PH_PARAMETERID, EC_PARAMETERID } from '@shared/utils/constants';

interface RangeValidationStrategy {
  validate(value: string, minValue: string, maxValue: string): void;
}

class IntegerValidationStrategy implements RangeValidationStrategy {
  private value: string;
  private minValue: string;
  private maxValue: string;

  constructor(value: string, minValue: string, maxValue: string) {
    this.value = value;
    this.maxValue = maxValue;
    this.minValue = minValue;
  }

  validate() {
    const intValue = parseInt(this.value);
    const min = parseInt(this.minValue);
    const max = parseInt(this.maxValue);

    if (intValue < min || intValue > max) {
      throw BadRequestHTTPException('Value not lies in the range');
    }
  }
}

class FloatValidationStrategy implements RangeValidationStrategy {
  private value: string;
  private minValue: string;
  private maxValue: string;

  constructor(value: string, minValue: string, maxValue: string) {
    this.value = value;
    this.maxValue = maxValue;
    this.minValue = minValue;
  }

  validate() {
    const floatValue = parseFloat(this.value);
    const min = parseFloat(this.minValue);
    const max = parseFloat(this.maxValue);

    if (floatValue < min || floatValue > max) {
      throw BadRequestHTTPException('Value not lies in the range');
    }
  }
}

class StringValidationStrategy {
  validate(value: string) {
    return value;
  }
}

class ObjectValidationStrategy {
  private prameter: SensorParameter;
  private value: any;

  constructor(parameter: SensorParameter, value: any) {
    this.prameter = parameter;
    this.value = value;
  }

  validate() {
    if (this.prameter.parameterId === PH_PARAMETERID) {
      if (
        typeof this.value !== 'object' ||
        this.value === null ||
        !this.value.hasOwnProperty('desired') ||
        typeof this.value.desired !== 'number' ||
        !this.value.hasOwnProperty('cycle') ||
        typeof this.value.cycle !== 'string' ||
        (this.value.cycle !== 'up' && this.value.cycle !== 'down')
      ) {
        throw BadRequestHTTPException('ph write object validation error');
      }
    } else if (this.prameter.parameterId === EC_PARAMETERID) {
    }
  }
}

export class ParameterDtoValidator {
  private validationStrategy: any;

  constructor(parameter: SensorParameter, value: any) {
    switch (parameter.writeDataType) {
      case ParameterDataType.Integer:
        this.validationStrategy = new IntegerValidationStrategy(
          value,
          parameter.minValue,
          parameter.maxValue,
        );
        break;
      case ParameterDataType.Float:
        this.validationStrategy = new FloatValidationStrategy(
          value,
          parameter.minValue,
          parameter.maxValue,
        );
        break;
      case ParameterDataType.String:
        this.validationStrategy = new StringValidationStrategy();
        break;
      case ParameterDataType.Object:
        this.validationStrategy = new ObjectValidationStrategy(
          parameter,
          value,
        );
        break;
      default:
        throw BadRequestHTTPException('Unsupported data type');
    }
  }

  validateDataType(dataType: string) {
    const isValid =
      dataType === ParameterDataType.Integer ||
      dataType === ParameterDataType.Float ||
      dataType === ParameterDataType.String;

    if (!isValid) {
      throw BadRequestHTTPException('Unsupported data type');
    }
  }

  validateRange(value: string, minValue: string, maxValue: string) {
    this.validationStrategy.validate(value, minValue, maxValue);
  }

  validate() {
    this.validationStrategy.validate();
  }
}
