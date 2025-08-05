import moment from "moment";

export const isConfigureForNursery = (name: string | undefined) => {
  return name ? ["Germination", "Nursery"].includes(name) : false;
};

export const formatArrayForOptions = <
  T extends { name: string; [key: string]: any }
>(
  entities: T[] | undefined,
  idKey: keyof T
): { label: string; value: string }[] => {
  if (!entities) return [];

  return entities.map((entity) => ({
    label: entity.name,
    value: entity[idKey] as string,
  }));
};

export function isWithinHoursUTC(dateTime: Date, hours: number): boolean {
  const currentDate = moment.utc();
  const givenDate = moment.utc(dateTime);

  const hoursDifference = Math.abs(currentDate.diff(givenDate, "hours"));

  return hoursDifference <= hours;
}
