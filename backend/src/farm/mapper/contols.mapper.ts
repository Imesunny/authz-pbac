import {
  gpioKeyToAddressMap,
  gpioToSubComponentMap,
} from '@farm/device/strategies/config.map';
import { AreaType, GPIOKeys } from '@farm/dto/const';
import {
  ControlDTO,
  CreateControlDTO,
  UpdateControlRequestDTO,
} from '@farm/dto/control.dto';
import {
  CreateDeviceConfigurationDto,
  DownlinkCommandsDTO,
  GPIOConfig,
  GPIODTO,
  GPIOSwitchDTO,
} from '@farm/dto/device.config.dto.v2';
import { Control, ControlDocument } from '@farm/entity/controls.entity';
import {
  DeviceConfiguration,
  GPIO,
} from '@farm/entity/device.config.entity.v2';
import { parseTimeComponents } from '@farm/utils/time.conversions';
import { DeviceWorkflowDocument } from 'device-workflow/entity/device-workflow.entity';
import { DeviceWorkflowMapper } from 'device-workflow/mapper/device-workflow.mapper';
import { Types } from 'mongoose';

export class ControlsMapper {
  static fromGPIOsDTOToControlEnties(
    gpios: Record<GPIOKeys, GPIODTO> | undefined,
  ): Control[] {
    const entities: Control[] = [];
    for (const key in gpios) {
      const gpio = gpios[key as GPIOKeys];
      if (!gpio.control) continue;
      const control = gpio.control as CreateControlDTO;
      entities.push({
        areaType: control.areaType as AreaType,
        componentId: control.componentId as number,
        gpio: key,
        areaId: control.areaId as string,
        polyhouseId: control.polyhouseId as string,
        active: true,
        label: control.label,
        description: control.description,
        deviceId: control.deviceId,
        areaName: control.areaName,
      });
    }

    return entities;
  }

  static fromControlEntitiesToGPIOs(
    controls: ControlDocument[],
    gpios: Record<GPIOKeys, GPIO> | undefined,
  ): Record<GPIOKeys, GPIO> {
    if (!gpios) return {} as Record<GPIOKeys, GPIO>;
    for (const key in gpios) {
      const gpio = gpios[key as GPIOKeys];
      const control = controls.find((c) => c.gpio === key);
      if (control) {
        gpios[key as GPIOKeys] = {
          ...gpio,
          control: control._id,
        };
      }
    }

    return gpios;
  }

  static fromCreateControlDTOToControlEntity(dto: CreateControlDTO): Control {
    return {
      areaType: dto.areaType,
      componentId: Number(dto.componentId),
      gpio: dto.gpio,
      areaId: dto.areaId,
      polyhouseId: dto.polyhouseId,
      label: dto.label,
      description: dto.description,
      deviceId: dto.deviceId,
      areaName: dto.areaName,
      setTime: dto.startTime,
      resetTime: dto.endTime,
      workflow: dto.workflow ? new Types.ObjectId(dto.workflow) : undefined,
    };
  }

  static fromControlEntityToControlDTO(control: ControlDocument): ControlDTO {
    return {
      controlId: control._id.toString(),
      areaType: control.areaType,
      componentId: control.componentId,
      gpio: control.gpio,
      areaId: control.areaId,
      polyhouseId: control.polyhouseId,
      farmId: control.farmId,
      active: control.active ?? false,
      label: control.label ?? '',
      description: control.description ?? '',
      deviceId: control.deviceId ?? '',
      areaName: control.areaName ?? '',
      startTime: control.setTime ?? '',
      endTime: control.resetTime ?? '',
      workflow: control.workflow
        ? DeviceWorkflowMapper.toSingleResponseDto(
            control.workflow as DeviceWorkflowDocument,
          )
        : null,
      // configId: control.configId as string,
    };
  }

  static fromCreateControlToDownlinkCommand(dto: GPIODTO): DownlinkCommandsDTO {
    const gpioConfigs: GPIOConfig[] = [];
    const control = dto.control as CreateControlDTO;
    const setTime = parseTimeComponents(control.startTime as string);
    const stopTime = parseTimeComponents(control.endTime as string);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gpioConfig: GPIOConfig = {
      gpio: gpioToSubComponentMap[control.gpio as GPIOKeys],
      component: Number(control.componentId),
      label: control.label as string,
      enable: 1,
      setTimeHour: setTime.hours,
      setTimeMin: setTime.minutes,
      setTimeSec: setTime.seconds,
      resetTimeHour: stopTime.hours,
      resetTimeMin: stopTime.minutes,
      resetTimeSec: stopTime.seconds,
    };
    // gpioConfigs.push(gpioConfig);

    return {
      gpioConfig: gpioConfigs,
    };
  }

  static fromUpdateControlToDownlinkCommand(
    dto: UpdateControlRequestDTO,
    config?: DeviceConfiguration,
    control?: ControlDocument,
    downlinkId?: string,
  ): DownlinkCommandsDTO {
    const gpioConfigs: GPIOConfig[] = [];
    const switches: GPIOSwitchDTO[] = [];
    if (dto.control?.active !== undefined) {
      const gpioConfig: GPIOSwitchDTO = {
        switchAddress: gpioKeyToAddressMap[dto.control?.gpio as GPIOKeys],
        switchValue: dto.control?.active === true ? 1 : 0,
        control: control,
        downlinkId: downlinkId,
      };
      switches.push(gpioConfig);
    }
    if (dto?.control?.componentId || dto?.control?.componentId === 0) {
      const setTime = parseTimeComponents(dto.control?.setTime as string);
      const stopTime = parseTimeComponents(dto.control?.resetTime as string);
      const gpioConfig: GPIOConfig = {
        gpio: gpioToSubComponentMap[dto.control?.gpio as GPIOKeys] || 20,
        component: Number(dto.control?.componentId),
        label: dto.control?.label as string,
        enable: 1,
        control: control,
        setTimeHour: setTime.hours,
        setTimeMin: setTime.minutes,
        setTimeSec: setTime.seconds,
        resetTimeHour: stopTime.hours,
        resetTimeMin: stopTime.minutes,
        resetTimeSec: stopTime.seconds,
      };
      gpioConfigs.push(gpioConfig);
    }

    return {
      gpioConfig: gpioConfigs,
      manualSwitch: switches,
    };
  }

  static fromControlToUpdateConfigDTO(
    control: ControlDocument,
  ): CreateDeviceConfigurationDto {
    return {
      gpios: <Record<GPIOKeys, GPIODTO>>{
        [control.gpio as GPIOKeys]: {
          control: control._id,
        },
      },
    };
  }

  static fromControlEntitiesToControlDTOs(
    controls: ControlDocument[],
  ): ControlDTO[] {
    return controls.map((control) => {
      return {
        controlId: control._id.toString(),
        areaType: control.areaType,
        componentId: control.componentId,
        gpio: control.gpio,
        areaId: control.areaId,
        polyhouseId: control.polyhouseId,
        active: control.active ?? false,
        label: control.label ?? '',
        description: control.description ?? '',
        deviceId: control.deviceId ?? '',
        areaName: control.areaName ?? '',
        // configId: control.configId as string,
      };
    });
  }

  static fromControlEntityToUpdateControlDTO(
    control: ControlDocument,
  ): UpdateControlRequestDTO {
    return {
      control: {
        areaType: control.areaType,
        componentId: control.componentId,
        gpio: control.gpio,
        areaId: control.areaId,
        polyhouseId: control.polyhouseId,
        active: control.active ?? false,
        label: control.label ?? '',
        description: control.description ?? '',
        deviceId: control.deviceId ?? '',
        areaName: control.areaName ?? '',
        workflow: control.workflow ?? null,
      },
      schedule: {
        startTime: control.setTime,
        endTime: control.resetTime,
      },
    } as UpdateControlRequestDTO;
  }
}
