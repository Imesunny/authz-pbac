import { Logger } from '@nestjs/common';

class Device {
  farm: { farmName: string; farmId: string };
  id: string;
  name: string;
  status: string;
}

const device: Device = {
  farm: { farmName: '', farmId: '' },
  id: '',
  name: '',
  status: '',
};

Logger.log(device);

export interface Channel {
  sendMessage(
    notificationMessage: string,
    notificationDestination: object,
  ): Promise<void>;
}
