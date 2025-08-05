import { GPIOHistoryType, GPIOKeys } from './const';

export class GPIOHistoryDTO {
  type: GPIOHistoryType;
  gpio: GPIOKeys;
  deviceId: string;
  value: any;
  createdBy: string;
}
