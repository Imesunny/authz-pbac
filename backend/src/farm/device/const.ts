export enum TimeZoneEnum {
  UTC = 'UTC',
  IST = 'Asia/Kolkata',
  EST = 'America/New_York',
  CST = 'America/Chicago',
  PST = 'America/Los_Angeles',
  MST = 'America/Denver',
  GMT = 'Europe/London',
  CET = 'Europe/Paris',
  JST = 'Asia/Tokyo',
  AEST = 'Australia/Sydney',
}

export const TimeZones = [
  TimeZoneEnum.UTC as string,
  TimeZoneEnum.IST as string,
  TimeZoneEnum.EST as string,
  TimeZoneEnum.CST as string,
  TimeZoneEnum.PST as string,
  TimeZoneEnum.MST as string,
  TimeZoneEnum.GMT as string,
  TimeZoneEnum.CET as string,
  TimeZoneEnum.JST as string,
  TimeZoneEnum.AEST as string,
];
