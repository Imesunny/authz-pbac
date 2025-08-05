import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { GPIOHistoryRepository } from './repo/gpio.history.repo';
import { GPIOHistory } from '@farm/entity/gpio.history';
import { GPIOHistoryType } from '@farm/dto/const';
import { UpdateControlRequestDTO } from '@farm/dto/control.dto';
import { ControlService } from './control.service';
import { GPIOHistoryMapper } from '@farm/mapper/gpio.history.mapper';
import { RequestContext } from '@shared/context/context.request';

@Injectable()
export class GPIOHistoryService {
  constructor(
    private readonly gpioHistoryRepo: GPIOHistoryRepository,
    @Inject(forwardRef(() => ControlService))
    private readonly controlService: ControlService,
    private readonly requestContext: RequestContext,
  ) {}

  async createGPIOHistory(data: GPIOHistory): Promise<GPIOHistory> {
    return this.gpioHistoryRepo.createGPIOHistory(data);
  }

  async createSwitchHistoryFromControl(
    update: UpdateControlRequestDTO,
    controlId: string,
  ): Promise<void> {
    const contol = await this.controlService.getControlById(controlId);
    if (update.control?.active === false || update.control?.active === true) {
      await this.createGPIOHistory(
        GPIOHistoryMapper.fromControlToSwtichHistory(
          update.control.active,
          contol,
          this.requestContext.getUserId(),
        ),
      );
    }
  }

  async getSwitchHistory(
    deviceId: string,
    gpio: string,
  ): Promise<GPIOHistory[]> {
    return this.gpioHistoryRepo.getGPIOHistory({
      deviceId,
      gpio,
      type: GPIOHistoryType.SWITCH,
    });
  }

  async getScheduleHistory(
    deviceId: string,
    gpio: string,
  ): Promise<GPIOHistory[]> {
    return this.gpioHistoryRepo.getGPIOHistory({
      deviceId,
      gpio,
      type: GPIOHistoryType.SCHEDULE,
    });
  }
}
