export const DEVICE_DOWN_CONFIG_NAME = 'Device Down';
export enum DeviceStatus {
  DEVICE_DOWN = 'down',
  DEVICE_UP = 'up',
}

export enum NotificationChannel {
  EMAIL = 'EMAIL',
  WHATSAPP = 'WHATSAPP',
  SMS = 'SMS',
}

export enum PeriodicityUnit {
  MINUTES = 'MINUTES',
  HOURS = 'HOURS',
  DAYS = 'DAYS',
}

export enum AlertConfigType {
  DEVICE_STATUS = 'DEVICE_STATUS',
}

export enum ActionType {
  NOTIFICATION = 'NOTIFICATION',
  AUTOMATION = 'AUTOMATION',
}
