import { BadRequestException } from '@nestjs/common';
import {
  BadRequestHTTPException,
  InternalServerHTTPException,
} from '@shared/error/error';
import { Error } from 'mongoose';

export function handleMongooseError(error: any): never {
  if (error instanceof Error.ValidationError) {
    const errors = Object.values(error.errors).map((err: any) => ({
      field: err.path,
      message: err.message,
    }));

    throw BadRequestHTTPException(errors[0].message);
  }

  if (error instanceof Error.CastError) {
    // Handle invalid ObjectId or type mismatches
    throw new BadRequestException({
      message: `Invalid value for field: ${error.path}`,
      field: error.path,
      value: error.value,
    });
  }

  if (error.code === 11000) {
    // Handle duplicate key errors
    const field = Object.keys(error.keyPattern)[0];
    throw new BadRequestException({
      message: `${field} must be unique`,
      field,
      value: error.keyValue[field],
    });
  }

  throw InternalServerHTTPException('an unexpected error occurred');
}
