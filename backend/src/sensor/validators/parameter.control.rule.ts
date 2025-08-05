import { Injectable } from '@nestjs/common';
import { ParameterDtoValidator } from '@sensor/validators/parameter.validation.strategy';
import { SensorParameter, ParameterDto } from '@sensor/dto/parameter.dto';
import { BadRequestHTTPException } from '@shared/error/error';

@Injectable()
export class ParameterValidationRule {
  static validate(parameter: SensorParameter, reqBody: ParameterDto) {
    if (!parameter.isWriteable) {
      throw BadRequestHTTPException(`Parameter is not writable`);
    }

    const validator = new ParameterDtoValidator(parameter, reqBody.value);

    //validator.validateDataType(reqBody.dataType);

    // validator.validateRange(
    //   reqBody.value,
    //   parameter.minValue,
    //   parameter.maxValue,
    // );

    validator.validate();
  }
}
