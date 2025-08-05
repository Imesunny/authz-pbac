import { ObjectId } from 'mongodb';
import { Types } from 'mongoose';

export type mongoIDType = {
  $oid: string;
};

export type mongoDateType = {
  $date: string;
};

export function newMongoID(): mongoIDType {
  return {
    $oid: new ObjectId().toHexString(),
  };
}

export function isValidMongoID(id: string): boolean {
  return ObjectId.isValid(id);
}

export function getMongoID(mngIdTyp: mongoIDType): string {
  return mngIdTyp['$oid'];
}

export function getMongoIDs(mngIds: mongoIDType[]): string[] {
  return mngIds.map((id) => getMongoID(id));
}

export function toMongoId(id: string): mongoIDType {
  return {
    $oid: id,
  };
}

export function toId(id: ObjectId): string {
  return id.toString();
}

export function getDateFromMongoDate(date: mongoDateType) {
  return date['$date'];
}

export const generateObjectId = (): string =>
  new Types.ObjectId().toHexString();
