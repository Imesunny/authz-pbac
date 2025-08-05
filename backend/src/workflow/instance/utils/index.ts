import * as moment from 'moment';

export function isDatePercentageCompleted(
  startDate: string,
  daysCount: number,
  currentDate: string,
  percentage: number,
): boolean {
  const targetDays = Math.ceil((daysCount * percentage) / 100);

  const start = new Date(startDate);

  const targetDate = new Date(start);
  targetDate.setDate(start.getDate() + targetDays);

  const current = new Date(currentDate);

  return current >= targetDate;
}

export function getPercentageTargetDate(
  startDate: Date,
  daysCount: number,
  percentage: number,
): Date {
  const targetDays = Math.ceil((daysCount * percentage) / 100);

  const start = new Date(startDate);

  const targetDate = new Date(start);
  targetDate.setDate(start.getDate() + targetDays);

  return targetDate;
}

export function isWithinHoursUTC(dateTime: Date, hours: number): boolean {
  const currentDate = moment.utc();
  const givenDate = moment.utc(dateTime);

  const hoursDifference = Math.abs(currentDate.diff(givenDate, 'hours'));

  return hoursDifference <= hours;
}

export const isEmptyObject = (obj: any) => Object.keys(obj).length === 0;
