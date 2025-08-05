export type bsonDateType = {
  $date: string;
};

export function currentBSONDate(): bsonDateType {
  return { $date: new Date().toISOString() };
}

export function toBSONDate(date: Date): bsonDateType {
  return { $date: date.toISOString() };
}
