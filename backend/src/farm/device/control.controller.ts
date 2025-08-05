import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ControlService } from './control.service';
import { ControlDTO, UpdateControlRequestDTO } from '@farm/dto/control.dto';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { GPIODTO } from '@farm/dto/device.config.dto.v2';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';

@Controller('/controls')
export class ControlController {
  constructor(private readonly controlService: ControlService) {}
  @Post()
  async createControl(@Body() dto: GPIODTO): Promise<ControlDTO> {
    const createdControl = await this.controlService.createControl(dto);

    return ControlsMapper.fromControlEntityToControlDTO(createdControl);
  }
  @Patch('/:controlId')
  async patchControl(
    @Body() update: UpdateControlRequestDTO,
    @Param('controlId') controlId: string,
  ): Promise<{
    control: ControlDTO;
    queueItems: DownlinkCommandQueueItem[];
    errors: Error[];
  }> {
    const control = await this.controlService.updateControlById(
      controlId,
      update,
    );

    const updatedControl = ControlsMapper.fromControlEntityToControlDTO(
      control.control,
    );

    return {
      control: updatedControl,
      queueItems: control.queueItems,
      errors: control.errors,
    };
  }
}
