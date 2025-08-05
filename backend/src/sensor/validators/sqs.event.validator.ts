import { plainToClass } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

export class SqsEventValidator {
  async validateEvent(
    dtoClass: any,
    obj: any,
  ): Promise<{ isValid: boolean; errors: ValidationError[] }> {
    const objInstance = plainToClass(dtoClass, obj);

    const errors = await validate(objInstance);
    // let errorFields;
    // if (errors.length > 0) {
    //   errorFields = errors.map(({ property }) => property).join(', ');
    //   //throw new TypeError(`Validation failed. Error fields: ${errorFields}`);
    // }
    // // return errors.length === 0;
    // console.log('err=====', errorFields);
    const isValid = errors.length === 0;
    return { isValid, errors };
  }

  // async isValidPayload(payload:any) {
  //   if (payload && payload.length) {

  //   }
  // }
  // async validateParameter(obj: any) {
  //   let isValid = false;
  //   if (
  //     obj &&
  //     obj.events &&
  //     obj.events[0] &&
  //     obj.events[0].payload &&
  //     obj.events[0].payload.length
  //   ) {

  //   }
  // }
}
