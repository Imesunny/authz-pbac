import { Prisma } from '.prisma/client';

export function handleMongoRawQueryError(error: Prisma.JsonObject) {
  if (error.writeErrors || error.writeConcernError) {
    throw error;
  }
}
