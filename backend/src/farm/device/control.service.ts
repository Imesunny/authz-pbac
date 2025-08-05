import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ControlRepository } from './repo/control.repo';
import { Control, ControlDocument } from '@farm/entity/controls.entity';
import {
  CreateControlDTO,
  UpdateControlDTO,
  UpdateControlRequestDTO,
} from '@farm/dto/control.dto';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { GPIODTO } from '@farm/dto/device.config.dto.v2';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { DeviceV2Service } from './device.v2.service';
import { DeviceConfigurationService } from './device.config.service.v2';
import { ActionType } from 'rule/const';
import { RuleActionEventDTO } from 'rule/dto/rule.dto';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { AutomationActionConfig } from 'rule/entity/automation.action.entity';
import { getMongoID, toId } from '@shared/database/mng-utils';
import { GPIOHistoryService } from './gpio.history.service';
import {
  DOSE_UPLINK_OPERATION,
  SENSOR_EVENT_RECEIVED,
} from '@shared/utils/event.constant';
import { ParsedSensorData } from '@sensor/sensor-data/parsers/parser.strategy';
import { gpioNumberToGpioKeyMap } from '@farm/dto/const';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';
import { DeviceWorkflowRepository } from 'device-workflow/repo/device-workflow.repo';

@Injectable()
export class ControlService {
  private readonly ruleIdToTimerMap = new Map<string, NodeJS.Timeout>();
  constructor(
    private readonly controlRepo: ControlRepository,
    private readonly chirpStack: ChirpStackService,
    @Inject(forwardRef(() => DeviceV2Service))
    private readonly deviceService: DeviceV2Service,

    @Inject(forwardRef(() => DeviceConfigurationService))
    private readonly configService: DeviceConfigurationService,
    private readonly gpioHistoryService: GPIOHistoryService,
    private eventEmitter: EventEmitter2,
    private deviceWorkflowRepo: DeviceWorkflowRepository,
  ) {}

  async createControls(controls: Control[]): Promise<ControlDocument[]> {
    return this.controlRepo.createControls(controls);
  }

  async createControl(
    dto: GPIODTO,
    withDownlik = true,
  ): Promise<ControlDocument> {
    const controlDTO = dto.control as CreateControlDTO;
    controlDTO.startTime = dto.schedule?.startTime as string;
    controlDTO.endTime = dto.schedule?.endTime as string;
    const control = ControlsMapper.fromCreateControlDTOToControlEntity(
      controlDTO as CreateControlDTO,
    );
    const device = await this.deviceService.getDevice(
      controlDTO.deviceId as string,
    );
    if (withDownlik) {
      await this.chirpStack.enqueueDownlinks(
        device.networkDevice.devEUI as string,
        ControlsMapper.fromCreateControlToDownlinkCommand(dto),
      );
    }

    const result = await this.controlRepo.createControl(control);

    await this.configService.updateDeviceConfig(
      device.id,
      ControlsMapper.fromControlToUpdateConfigDTO(result),
      false,
    );

    return result;
  }

  async updateControlById(
    id: string,
    data: UpdateControlRequestDTO,
    withDownlik = true,
  ): Promise<{
    control: ControlDocument;
    queueItems: DownlinkCommandQueueItem[];
    errors: Error[];
  }> {
    const controlDTO = data.control as UpdateControlDTO;
    controlDTO.setTime = data.schedule?.startTime as string;
    controlDTO.resetTime = data.schedule?.endTime as string;
    if (data.control) data.control.gpio = controlDTO.gpio as string;
    const device = await this.deviceService.getDevice(
      controlDTO.deviceId as string,
    );
    let res: Record<string, any> = {};
    const control = await this.controlRepo.getControlById(id);
    const updatedControl = {
      ...control,
      ...data.control,
    } as ControlDocument;
    if (!withDownlik) {
      await this.controlRepo.updateControlById(
        id,
        data.control as UpdateControlDTO,
      );
    } else {
      const result = await this.chirpStack.enqueueDownlinks(
        device.networkDevice.devEUI as string,
        ControlsMapper.fromUpdateControlToDownlinkCommand(
          data,
          undefined,
          updatedControl,
        ),
      );
      res = result;
    }

    // await this.gpioHistoryService.createSwitchHistoryFromControl(data, id);

    if (res.queueItems && res.queueItems.length > 0) {
      res.queueItems[0].metadata = {
        control: ControlsMapper.fromControlEntityToControlDTO(updatedControl),
      };
    }
    if (updatedControl.workflow) {
      const workflow = await this.deviceWorkflowRepo.findById(
        updatedControl.workflow,
      );

      updatedControl.workflow = workflow;
    }
    return {
      control: updatedControl,
      queueItems: res?.queueItems || [],
      errors: res?.errors || [],
    };
  }
  @OnEvent(ActionType.AUTOMATION)
  async handleAutomationEvent(data: RuleActionEventDTO) {
    const { action, rule } = data;
    const config = action.config as AutomationActionConfig;
    if (config.duration && this.ruleIdToTimerMap.has(toId(rule._id))) return;
    await this.updateControlById(config.controlId, {
      control: { active: config.isOn },
    });
    if (config.duration) {
      const timer = setTimeout(() => {
        this.updateControlById(config.controlId, {
          control: { active: !config.isOn },
        });
        this.ruleIdToTimerMap.delete(toId(rule._id));
      }, config.duration * 1000);
      this.ruleIdToTimerMap.set(toId(rule._id), timer);
    }
  }

  async getControlsByArea(
    areaId: string,
    areaType: string,
  ): Promise<ControlDocument[]> {
    return this.controlRepo.getControlsByArea(areaId, areaType);
  }

  async getControlsByDeviceId(deviceId: string): Promise<ControlDocument[]> {
    return this.controlRepo.getControlsByDeviceId(deviceId);
  }

  async getControlById(id: string): Promise<ControlDocument> {
    return this.controlRepo.getControlById(id);
  }
  @OnEvent(SENSOR_EVENT_RECEIVED)
  async sensorEventProcessor(sensorData: ParsedSensorData) {
    if (sensorData.gpios) {
      const device = await this.deviceService.getDeviceByDevEUI(
        sensorData.devEUI as string,
      );
      if (!device) return;
      const controls = await this.controlRepo.getControlsByDeviceId(
        getMongoID(device._id),
      );
      const activeGPIOs =
        sensorData.gpios?.map((gpio: number) => gpioNumberToGpioKeyMap[gpio]) ||
        [];
      const changedControls: ControlDocument[] = [];
      for (const control of controls) {
        if (activeGPIOs.includes(control.gpio as string) && !control.active) {
          changedControls.push(control);
        } else {
          if (!activeGPIOs.includes(control.gpio as string) && control.active) {
            changedControls.push(control);
          }
        }
      }

      for (const control of changedControls) {
        await this.controlRepo.updateControlById(control._id.toString(), {
          active: !control.active,
        });
      }

      const deviceConfig = await this.configService.getDeviceConfig(
        getMongoID(device._id),
      );

      if (!deviceConfig && !changedControls.length) return;

      this.eventEmitter.emit(DOSE_UPLINK_OPERATION, {
        deviceId: getMongoID(device._id),
        deviceConfig: DeviceConfigurationMapper.toDto(deviceConfig),
      });
    }
  }
}
