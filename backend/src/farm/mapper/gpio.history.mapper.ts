import { GPIOHistoryType, GPIOKeys } from '@farm/dto/const';
import { ControlDocument } from '@farm/entity/controls.entity';
import { GPIOHistory } from '@farm/entity/gpio.history';

export class GPIOHistoryMapper {
  static fromControlToSwtichHistory(
    state: boolean,
    control: ControlDocument,
    createdBy: string,
  ): GPIOHistory {
    return {
      type: GPIOHistoryType.SWITCH,
      gpio: control.gpio as GPIOKeys,
      deviceId: control.deviceId as string,
      value: state,
      createdBy: createdBy,
    };
  }
}
