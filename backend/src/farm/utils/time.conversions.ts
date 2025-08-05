export const convertTimeFromStringFormat = (
  time: string,
  unit: TimeUnit,
  format: TimeFormat,
): number => {
  switch (format) {
    case TimeFormat.HH_MM_SS:
      return convertTimeFromHHMMSS(time, unit);
    case TimeFormat.HH_MM:
      return convertTimeFromHHMM(time, unit);
    case TimeFormat.MM_SS:
      return convertTimeFromMMSS(time, unit);
    case TimeFormat.DD_HH_MM:
      return convertTimeFromDDHHMM(time, unit);
  }
};

export const convertTimeFromHHMMSS = (time: string, unit: TimeUnit): number => {
  const [hours, minutes, seconds] = time.split(':').map(Number);
  switch (unit) {
    case TimeUnit.SECOND:
      return hours * 3600 + minutes * 60 + seconds;
    case TimeUnit.MINUTE:
      return hours * 60 + minutes + seconds / 60;
  }
};

export const convertTimeFromHHMM = (time: string, unit: TimeUnit): number => {
  const [hours, minutes] = time.split(':').map(Number);
  switch (unit) {
    case TimeUnit.SECOND:
      return hours * 3600 + minutes * 60;
    case TimeUnit.MINUTE:
      return hours * 60 + minutes;
  }
};

export const convertTimeFromMMSS = (time: string, unit: TimeUnit): number => {
  const [minutes, seconds] = time.split(':').map(Number);
  switch (unit) {
    case TimeUnit.SECOND:
      return minutes * 60 + seconds;
    case TimeUnit.MINUTE:
      return minutes + seconds / 60;
  }
};

export const convertTimeFromDDHHMM = (time: string, unit: TimeUnit): number => {
  const [days, hours, minutes] = time.split(':').map(Number);
  switch (unit) {
    case TimeUnit.SECOND:
      return days * 86400 + hours * 3600 + minutes * 60;
    case TimeUnit.MINUTE:
      return days * 1440 + hours * 60 + minutes;
  }
};

export const convertIntoTimeFormat = (
  time: number,
  format: TimeFormat,
): string => {
  switch (format) {
    case TimeFormat.HH_MM_SS:
      return convertIntoHHMMSS(time);
    case TimeFormat.HH_MM:
      return convertIntoHHMM(time);
    case TimeFormat.MM_SS:
      return convertIntoMMSS(time);
    case TimeFormat.DD_HH_MM:
      return convertIntoDDHHMM(time);
  }
};

export const convertIntoHHMMSS = (time: number): string => {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = Math.floor(time % 60);

  return `${hours}:${minutes}:${seconds}`;
};

export const convertIntoHHMM = (time: number): string => {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);

  return `${hours}:${minutes}`;
};

export const convertIntoMMSS = (time: number): string => {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${seconds}`;
};

export const convertIntoDDHHMM = (time: number): string => {
  const days = Math.floor(time / 86400);
  const hours = Math.floor((time % 86400) / 3600);
  const minutes = Math.floor((time % 3600) / 60);

  return `${days}:${hours}:${minutes}`;
};
export enum TimeUnit {
  SECOND = 'SECOND',
  MINUTE = 'MINUTE',
}

export enum TimeFormat {
  HH_MM_SS = 'HH:MM:SS',
  HH_MM = 'HH:MM',
  MM_SS = 'MM:SS',
  DD_HH_MM = 'DD:HH:MM',
}

interface TimeComponents {
  hours: number;
  minutes: number;
  seconds: number;
}

export const parseTimeComponents = (time: string): TimeComponents => {
  const [hours, minutes, seconds] = time?.split(':').map(Number);
  return {
    hours,
    minutes,
    seconds,
  };
};

export const concatToTimeString = (
  hour: number,
  minutes: number,
  seconds: number,
): string => {
  const formattedHour = hour.toString().padStart(2, '0');
  const formattedMinutes = minutes.toString().padStart(2, '0');
  const formattedSeconds = seconds.toString().padStart(2, '0');

  return `${formattedHour}:${formattedMinutes}:${formattedSeconds}`;
};
