import { PipeTransform, Injectable } from '@nestjs/common';
import { BadRequestHTTPException } from '@shared/error/error';
import { Types } from 'mongoose';

@Injectable()
export class InValidMongoId implements PipeTransform {
  transform(value: string) {
    if (!Types.ObjectId.isValid(value)) {
      throw BadRequestHTTPException('invalid document id: ' + value);
    }
    return value;
  }
}
