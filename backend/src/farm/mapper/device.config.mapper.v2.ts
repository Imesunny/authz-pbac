import { TimeZoneEnum, TimeZones } from '@farm/device/const';
import {
  gpioToSubComponentMap,
  channelToChannelConfigSubCommandIdMap,
  alarmComponentKeyToAlarmTypeMap,
  gpioKeyToAddressMap,
  channelToChannelDoseSubCommandIdMap,
  nutrientTypeSubCommandIdMap,
} from '@farm/device/strategies/config.map';
import { DosingCommonStatus, GPIOKeys, TemperatureUnit } from '@farm/dto/const';
import { CreateControlDTO, UpdateControlDTO } from '@farm/dto/control.dto';
import {
  AlarmSettings,
  AlarmsDTO,
  ChannelConfig,
  ChannelsDoseSettings,
  CreateDeviceConfigurationDto,
  DeviceConfigurationV2DTO,
  DoseCountAlarm,
  DosingDTO,
  DownlinkCommandsDTO,
  GPIOConfig,
  GPIOSwitchDTO,
  GPIODTO,
  EncoderPreferences,
  ConfigurationsDTO,
  SetPoints,
  TimeRelatedPrferences,
  ChannelResponseDTO,
  DosingResponseDTO,
  GPIOResponseDTO,
  AlarmsResponseDTO,
  IrrigationStationResponseDTO,
  OverrideDTO,
  AlarmPropertiesDto,
  SetRTCNode,
  SetRTCDose,
  IrrigationStationDTO,
  ChannelDosingDTO,
  AlarmHoldTime,
  DoseCountPropertiesDto,
  TasksDTO,
} from '@farm/dto/device.config.dto.v2';
import { DeviceType } from '@farm/dto/device.v2.dto';
import {
  Alarms,
  DeviceConfiguration,
  DeviceConfigurationWithControls,
  Dosing,
  DosingChannels,
  ECDayNightTimeConfig,
  GPIO,
  IrrigationStation,
  PopulatedGPIO,
  Preferences,
} from '@farm/entity/device.config.entity.v2';
import { Logger } from '@nestjs/common';
import {
  DoseAlarmSubTypes,
  DoseUplinkDosingChannelKeyMap,
  DoseUplinkDosingSubMenu,
  DoseUplinkGPIOsKeyMap,
  DoseUplinkMenus,
  DoseUplinkConfigSubMenu,
  DoseNutrientType,
  TaskType,
} from '@sensor/sensor-data/parsers/dosing.parser/const';
import {
  AlarmMenuPayloadDTO,
  CalibrationMenuPayloadDTO,
  ConfigureMenuPayloadDTO,
  DoseAlarmPayloadDTO,
  DoseSettingsPayloadDTO,
  DosingMenuPayloadDTO,
  DosingSettingsPayloadDTO,
  GpioSettingsPayloadDTO,
  ScreenLockSettingsPayloadDTO,
  TaskCompletePayloadDTO,
} from '@sensor/sensor-data/parsers/dto/parser.dto';
import { LoggerService } from '@shared/logger/logger';
import {
  TimeFormat,
  TimeUnit,
  concatToTimeString,
  convertTimeFromStringFormat,
  parseTimeComponents,
} from '@farm/utils/time.conversions';
import { BadRequestHTTPException } from '@shared/error/error';
import { DateTime } from 'luxon';
import { ObjectId } from 'mongodb';
import { ControlsMapper } from './contols.mapper';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';

export class DeviceConfigurationMapper {
  private readonly logger = new LoggerService(DeviceConfigurationMapper.name);

  static fromDosingDTOToDosingEntity(
    dto: DosingDTO | null | undefined,
    override: OverrideDTO | null | undefined,
    preferences: ConfigurationsDTO | null | undefined,
  ): Dosing {
    const dosing: Dosing = new Dosing();
    dosing.EC = {};
    dosing.PH = {};
    const channels: Record<string, DosingChannels> = {};
    const channelsDTO = dto?.channels;
    if (channelsDTO) {
      for (const key in channelsDTO) {
        const channelConfig = channelsDTO[key];
        channels[key] = {
          nutrientType: channelConfig.nutrientType,
          label: channelConfig.label,
          status: channelConfig.status,
          time: channelConfig.time,
          interval: channelConfig.interval,
        };
      }
    }

    dosing.channels = channels;
    if (dto?.EC) {
      dosing.EC = {
        dayPoint: dto.EC.daySetPoint,
        nightPoint: dto.EC.nightSetPoint,
      };
    }
    if (dto?.PH) {
      dosing.PH.setPoint = dto.PH.setPoint;
    }
    if (override && (override.EC === true || override.EC === false)) {
      dosing.EC.override = override.EC;
    }
    if (override && (override.PH === true || override.PH === false)) {
      dosing.PH.override = override.PH;
    }
    if (preferences?.dosingType) {
      dosing.type = preferences.dosingType;
    }
    if (preferences?.dosingMode) {
      dosing.mode = preferences.dosingMode;
    }
    if (preferences?.ecLockout === true || preferences?.ecLockout === false) {
      dosing.EC.lockout = preferences.ecLockout;
    }
    if (preferences?.phLockout === true || preferences?.phLockout === false) {
      dosing.PH.lockout = preferences.phLockout;
    }
    return dosing;
  }

  static fromGPIOsDTOToGPIOsEntity(
    gpios: Record<GPIOKeys, GPIODTO> | null | undefined,
  ): Record<GPIOKeys, GPIO> {
    const gpioEnties: Record<GPIOKeys, GPIO> = {} as Record<GPIOKeys, GPIO>;
    if (gpios) {
      for (const key in gpios) {
        const gpio = gpios[key as GPIOKeys];
        gpioEnties[key as GPIOKeys] = {
          schedule: gpio.schedule,
          control: gpio.control as ObjectId,
        };
      }
    }
    return gpioEnties;
  }

  static fromAlarmsDTOToAlarmsEntity(dto: AlarmsDTO): Alarms {
    const alarms = new Alarms();
    if (dto.EC) {
      alarms.EC = {
        status: dto.EC.status,
        minimum: dto.EC.min,
        maximum: dto.EC.max,
      };
    }
    if (dto.PH) {
      alarms.PH = {
        status: dto.PH.status,
        minimum: dto.PH.min,
        maximum: dto.PH.max,
      };
    }
    if (dto.temperature) {
      alarms.temperature = {
        status: dto.temperature.status,
        minimum: dto.temperature.min,
        maximum: dto.temperature.max,
      };
    }
    if (dto.doseCountAlarm) {
      alarms.doseCountAlarm = {
        status: dto.doseCountAlarm.status,
        maximum: dto.doseCountAlarm.max,
      };
    }
    if (dto.alarmHoldTime) {
      alarms.alarmHoldTime = dto.alarmHoldTime;
    }

    return alarms;
  }

  static fromIrrigationDTOToIrrigationEntity(
    dto: Record<string, IrrigationStationDTO>,
  ): Record<string, IrrigationStation> {
    const irrigation: Record<string, IrrigationStation> = {};
    for (const key in dto) {
      const station = dto[key];
      irrigation[key] = {
        duration: convertTimeFromStringFormat(
          station.duration,
          TimeUnit.MINUTE,
          TimeFormat.DD_HH_MM,
        ),
        interval: convertTimeFromStringFormat(
          station.interval,
          TimeUnit.SECOND,
          TimeFormat.HH_MM_SS,
        ),
      };
    }
    return irrigation;
  }

  static fromConfigurationToPreferences(dto: ConfigurationsDTO): Preferences {
    const preferences = new Preferences();
    if (dto.zone) {
      preferences.timezone = dto.zone;
    }
    if (dto.offlogTime) {
      preferences.offlineLogTime = dto.offlogTime;
    }
    if (dto.uplinkInterval) {
      preferences.intervalTime = dto.uplinkInterval;
    }
    if (dto.brightNess) {
      preferences.brightNess = dto.brightNess;
    }
    if (dto.dateFormat) {
      preferences.dateFormat = dto.dateFormat;
    }
    if (dto.irrigationStatus === true || dto.irrigationStatus === false) {
      preferences.irrigationStatus = dto.irrigationStatus;
    }
    if (dto.stationMode) {
      preferences.stationMode = dto.stationMode;
    }
    if (
      dto.samplingIntervalStatus === true ||
      dto.samplingIntervalStatus === false
    ) {
      preferences.samplingIntervalStatus = dto.samplingIntervalStatus;
    }
    if (dto.samplingInterval) {
      preferences.samplingIntervalTime = dto.samplingInterval;
    }
    if (dto.temperatureUnit) {
      preferences.tempUnit = dto.temperatureUnit;
    }
    if (dto.nutrientUnit) {
      preferences.nutrientUnit = dto.nutrientUnit;
    }
    if (dto.externalAlarm === true || dto.externalAlarm === false) {
      preferences.externalAlarm = dto.externalAlarm;
    }

    if (dto.zone) {
      preferences.timezone = dto.zone;
    }

    if (dto.buzzerStatus === true || dto.buzzerStatus === false) {
      preferences.buzzerStatus = dto.buzzerStatus;
    }
    if (dto.screenLock === true || dto.screenLock === false) {
      preferences.screenLock = dto.screenLock;
    }
    const ecDayNightTime = new ECDayNightTimeConfig();
    if (dto.ecDayNightTime?.dayStartTime) {
      ecDayNightTime.dayTime = dto.ecDayNightTime.dayStartTime;
    }
    if (dto.ecDayNightTime?.nightStartTime) {
      ecDayNightTime.nightTime = dto.ecDayNightTime.nightStartTime;
    }
    preferences.ECDayNightTimeConfig = ecDayNightTime;
    if (dto.relayLogic === true || dto.relayLogic === false) {
      preferences.relayLogic = dto.relayLogic;
    }
    return preferences;
  }
  static toEntity(
    dto: CreateDeviceConfigurationDto,
    deviceId: string,
  ): DeviceConfiguration {
    const deviceConfig = new DeviceConfiguration();
    deviceConfig.deviceId = deviceId;
    if (dto.dosing || dto.overrides || dto.preferences) {
      deviceConfig.dosing = this.fromDosingDTOToDosingEntity(
        dto.dosing,
        dto.overrides,
        dto.preferences,
      );
    }

    if (dto.gpios) {
      deviceConfig.gpios = this.fromGPIOsDTOToGPIOsEntity(dto.gpios);
    }

    if (dto.alarms) {
      deviceConfig.alarms = this.fromAlarmsDTOToAlarmsEntity(dto.alarms);
    }

    if (dto.preferences) {
      deviceConfig.preferences = this.fromConfigurationToPreferences(
        dto.preferences,
      );
    }
    if (dto.calibration) {
      deviceConfig.calibration = dto.calibration;
    }

    if (dto.dosingChannelsSetting) {
      deviceConfig.dosingChannelsSetting = dto.dosingChannelsSetting;
    }

    if (dto.screenLockValue) {
      deviceConfig.screenLockValue = dto.screenLockValue;
    }

    if (dto.tasks) {
      deviceConfig.tasks = dto.tasks;
    }

    if (dto.irrigationStations) {
      deviceConfig.irrigation = this.fromIrrigationDTOToIrrigationEntity(
        dto.irrigationStations,
      );
    }

    return deviceConfig;
  }

  static fromDosingToDosingDTO(dosing: Dosing): DosingResponseDTO {
    const channelConfigs: Record<string, ChannelResponseDTO> = {};
    for (const key in dosing?.channels) {
      const channel = dosing?.channels[key];
      channelConfigs[key] = {
        nutrientType: channel?.nutrientType ?? '',
        label: channel?.label ?? '',
        status: channel?.status ?? '',
        time: channel?.time ?? 0,
        interval: channel?.interval ?? 0,
      };
    }

    return {
      channels: channelConfigs,
      EC: {
        daySetPoint: dosing?.EC?.dayPoint as number,
        nightSetPoint: dosing?.EC?.nightPoint as number,
      },
      PH: {
        setPoint: dosing?.PH?.setPoint as number,
      },
    };
  }

  static fromGPIOsToGPIOResponseDTO(
    entity: Record<GPIOKeys, PopulatedGPIO>,
  ): Record<string, GPIOResponseDTO> {
    const gpios: Record<string, GPIOResponseDTO> = {};
    for (const key in entity) {
      const gpio = entity[key as GPIOKeys];
      gpios[key as GPIOKeys] = {
        control: ControlsMapper.fromControlEntityToControlDTO(gpio.control),
      };
    }

    return gpios;
  }

  static fromAlarmsToAlarmsResponseDTO(alarms: Alarms): AlarmsResponseDTO {
    return {
      EC: {
        status: alarms?.EC?.status ?? '',
        min: alarms?.EC?.minimum ?? 0,
        max: alarms?.EC?.maximum ?? 0,
      },
      PH: {
        status: alarms?.PH?.status ?? '',
        min: alarms?.PH?.minimum ?? 0,
        max: alarms?.PH?.maximum ?? 0,
      },
      temperature: {
        status: alarms?.temperature?.status ?? '',
        min: alarms?.temperature?.minimum ?? 0,
        max: alarms?.temperature?.maximum ?? 0,
      },
      doseCountAlarm: {
        status: alarms?.doseCountAlarm?.status ?? '',
        max: alarms?.doseCountAlarm?.maximum ?? 0,
      },

      alarmHoldTime: alarms?.alarmHoldTime ?? 0,
    };
  }

  static fromIrrigationEnityToIrrigationResponseDTO(
    entity: Record<string, IrrigationStation>,
  ): Record<string, IrrigationStationResponseDTO> {
    const resul: Record<string, IrrigationStationResponseDTO> = {};
    for (const key in entity) {
      resul[key] = {
        duration: formatToDDHHMM(entity[key]?.duration),
        interval: formatHHMMSS(entity[key]?.interval),
        status: entity[key]?.status ?? '',
        mode: entity[key]?.mode ?? '',
      };
    }

    return resul;
  }

  static toDto(
    entity: DeviceConfigurationWithControls,
    queueItems?: DownlinkCommandQueueItem[],
    errors?: Error[],
  ): DeviceConfigurationV2DTO {
    return {
      overrides: {
        EC: entity?.dosing?.EC?.override ?? false,
        PH: entity?.dosing?.PH?.override ?? false,
      },
      dosing: this.fromDosingToDosingDTO(entity?.dosing),
      gpios: this.fromGPIOsToGPIOResponseDTO(entity?.gpios),
      alarms: this.fromAlarmsToAlarmsResponseDTO(entity?.alarms),
      configurations: {
        offlogTime: entity?.preferences?.offlineLogTime ?? 0,
        uplinkInterval: entity?.preferences?.intervalTime ?? 0,
        brightNess: entity?.preferences?.brightNess ?? 0,
        dateFormat: entity?.preferences?.dateFormat ?? '',
        irrigationStatus: entity?.preferences?.irrigationStatus ?? false,
        stationMode: entity?.preferences?.stationMode ?? '',
        samplingIntervalStatus:
          entity?.preferences?.samplingIntervalStatus ?? false,
        samplingInterval: entity?.preferences?.samplingIntervalTime ?? 0,
        temperatureUnit: entity?.preferences?.tempUnit ?? '',
        nutrientUnit: entity?.preferences?.nutrientUnit ?? '',
        externalAlarm: entity?.preferences?.externalAlarm ?? false,
        buzzerStatus: entity?.preferences?.buzzerStatus ?? false,
        timezone:
          (entity?.preferences?.timezone as TimeZoneEnum) ?? TimeZoneEnum.UTC,
        ecLockout: entity?.dosing?.EC?.lockout === true ? true : false,
        phLockout: entity?.dosing?.PH?.lockout ?? false,
        dosingMode: entity?.dosing?.mode ?? '',
        dosingType: entity?.dosing?.type ?? '',
        screenLock: entity.preferences.screenLock ?? false,
        ecDayNightTime: {
          dayStartTime: entity?.preferences?.ECDayNightTimeConfig?.dayTime,
          nightStartTime: entity?.preferences?.ECDayNightTimeConfig?.nightTime,
        },
        relayLogic: entity?.preferences?.relayLogic ?? false,
      },
      irrigation: this.fromIrrigationEnityToIrrigationResponseDTO(
        entity?.irrigation,
      ),
      downlinkCommandQueueItems: {
        queueItems: queueItems ?? [],
        errors: errors,
      },
    };
  }

  static fromGpioDtosToGPIOConfigs(
    gpioDtos: Record<GPIOKeys, GPIODTO>,
  ): GPIOConfig[] {
    const gpioConfigs: GPIOConfig[] = [];

    for (const key in gpioDtos) {
      if (gpioDtos[key as GPIOKeys]) {
        const control = gpioDtos[key as GPIOKeys].control as CreateControlDTO;
        // const gpio = gpioDtos[key as GPIOKeys];
        const setTime = parseTimeComponents(control.startTime as string);
        const stopTime = parseTimeComponents(control.endTime as string);
        const gpioConfig = new GPIOConfig();
        gpioConfig.gpio = gpioToSubComponentMap[key];
        gpioConfig.label = 'abcd' as string;
        gpioConfig.enable = 1;
        gpioConfig.setTimeHour = setTime.hours;
        gpioConfig.setTimeMin = setTime.minutes;
        gpioConfig.setTimeSec = setTime.seconds;
        gpioConfig.resetTimeHour = stopTime.hours;
        gpioConfig.resetTimeMin = stopTime.minutes;
        gpioConfig.resetTimeSec = stopTime.seconds;
        (gpioConfig.component = control.componentId ?? 1),
          gpioConfigs.push(gpioConfig);
      }
    }

    return gpioConfigs;
  }

  static fromDosingToChannelsSettings(dosing: DosingDTO): {
    channelDoseSetting: ChannelsDoseSettings[];
    setPoints: SetPoints[];
    channelConfigs: ChannelConfig[];
  } {
    const channelDoseSetting: ChannelsDoseSettings[] = [];
    const setPoints: SetPoints[] = [];
    const channelConfigs: ChannelConfig[] = [];
    if (dosing.channels) {
      for (const key in dosing.channels) {
        if (dosing.channels[key]) {
          const channelConfig = new ChannelConfig();
          channelConfig.channel = channelToChannelConfigSubCommandIdMap[key];
          channelConfig.label = dosing.channels[key].label as string;
          channelConfig.enable =
            dosing.channels[key].status === DosingCommonStatus.ENABLED ? 1 : 0;
          channelConfig.nutrientType = nutrientTypeSubCommandIdMap[
            dosing.channels[key].nutrientType as string
          ] as number;
          channelConfigs.push(channelConfig);
        }
      }
    }
    if (dosing.channels) {
      for (const key in dosing.channels) {
        if (dosing.channels[key]) {
          const channelDoseSettingDto = new ChannelsDoseSettings();
          channelDoseSettingDto.channel =
            channelToChannelDoseSubCommandIdMap[key];
          channelDoseSettingDto.doseTime = dosing.channels[key].time as number;
          (channelDoseSettingDto.doseInterval =
            dosing.channels[key].interval ?? 0),
            channelDoseSetting.push(channelDoseSettingDto);
        }
      }
    }
    if (dosing.PH) {
      const setPoint = new SetPoints();
      setPoint.subCommandId = 0x09;
      setPoint.setPoint = dosing.PH.setPoint as number;
      setPoints.push(setPoint);
    }
    if (dosing.EC) {
      const setPoint = new SetPoints();
      setPoint.subCommandId = 0x07;
      setPoint.setPoint = dosing.EC.daySetPoint as number;
      setPoints.push(setPoint);
      if (dosing.EC.nightSetPoint) {
        const setPoint = new SetPoints();
        setPoint.subCommandId = 0x08;
        setPoint.setPoint = dosing.EC.nightSetPoint;
        setPoints.push(setPoint);
      }
    }
    return { channelDoseSetting, setPoints, channelConfigs };
  }

  static fromAlamsToAlarmSettings(alarms: AlarmsDTO): {
    alarmSettings: AlarmSettings[];
    doseCountAlarms: DoseCountAlarm[];
    alarmHoldTimes: AlarmHoldTime[];
  } {
    const alarmSettings: AlarmSettings[] = [];
    const doseCountAlarms: DoseCountAlarm[] = [];
    const alarmHoldTimes: AlarmHoldTime[] = [];
    if (alarms) {
      (Object.keys(alarms) as Array<keyof AlarmsDTO>).forEach((key) => {
        if (alarms[key] && key === 'alarmHoldTime') {
          return;
        }
        if (alarms[key] && key === 'doseCountAlarm') {
          const doseCountAlarm = new DoseCountAlarm();
          doseCountAlarm.alarmType = alarmComponentKeyToAlarmTypeMap[key];
          doseCountAlarm.status =
            alarms[key]?.status === DosingCommonStatus.ENABLED ? 1 : 0;
          doseCountAlarm.maxCount = alarms[key]?.max;
          doseCountAlarms.push(doseCountAlarm);
        } else {
          const alarm = alarms[key] as AlarmPropertiesDto;
          const alarmSetting = new AlarmSettings();
          alarmSetting.alarmType = alarmComponentKeyToAlarmTypeMap[key];
          alarmSetting.status =
            alarm.status === DosingCommonStatus.ENABLED ? 1 : 0;
          alarmSetting.minValue = alarm.min;
          alarmSetting.maxValue = alarm.max;
          alarmSettings.push(alarmSetting);
        }
      });
    }
    if (alarms.alarmHoldTime) {
      const alarmHoldTime = new AlarmHoldTime();
      alarmHoldTime.time = alarms.alarmHoldTime as number;
      alarmHoldTimes.push(alarmHoldTime);
    }

    return { alarmSettings, doseCountAlarms, alarmHoldTimes };
  }

  static fromConfigureToPreferences(config: ConfigurationsDTO): {
    preferences: EncoderPreferences[];
    timeRelatedPrferences: TimeRelatedPrferences[];
  } {
    const preferences: EncoderPreferences[] = [];
    const timeRelatedPrferences: TimeRelatedPrferences[] = [];
    if (config.offlogTime) {
      const preference = new TimeRelatedPrferences();
      preference.subCommandId = 1;
      preference.time = config.offlogTime;
      timeRelatedPrferences.push(preference);
    }

    if (config.nutrientUnit) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 2;
      preference.value = config.nutrientUnit === 'EC' ? 0 : 1;
      preferences.push(preference);
    }

    if (config.temperatureUnit) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 3;
      preference.value =
        config.temperatureUnit === TemperatureUnit.CELSIUS ? 0 : 1;
      preferences.push(preference);
    }

    if (config.buzzerStatus === true || config.buzzerStatus === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 4;
      preference.value = config.buzzerStatus ? 1 : 0;
      preferences.push(preference);
    }

    if (config.dosingType) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 5;
      preference.value = config.dosingType === 'simple' ? 0 : 1;
      preferences.push(preference);
    }

    if (config.dosingMode) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 6;
      preference.value = config.dosingMode === 'Sequential' ? 0 : 1;
      preferences.push(preference);
    }

    if (config.ecLockout === true || config.ecLockout === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 7;
      preference.value = config.ecLockout ? 1 : 0;
      preferences.push(preference);
    }

    if (config.phLockout === true || config.phLockout === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 8;
      preference.value = config.phLockout ? 1 : 0;
      preferences.push(preference);
    }

    if (config.irrigationStatus === true || config.irrigationStatus === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 9;
      preference.value = config.irrigationStatus ? 1 : 0;
      preferences.push(preference);
    }

    if (config.stationMode) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 10;
      preference.value = config.stationMode === 'Independent' ? 1 : 0;
      preferences.push(preference);
    }

    if (config.samplingInterval) {
      const preference = new TimeRelatedPrferences();
      preference.subCommandId = 11;
      preference.time = config.samplingInterval;
      timeRelatedPrferences.push(preference);
    }

    if (config.uplinkInterval) {
      const preference = new TimeRelatedPrferences();
      preference.subCommandId = 12;
      preference.time = config.uplinkInterval;
      timeRelatedPrferences.push(preference);
    }

    if (config.externalAlarm === true || config.externalAlarm === false) {
      const preference = new TimeRelatedPrferences();
      preference.subCommandId = 13;
      preference.time = config.externalAlarm ? 1 : 0;
      timeRelatedPrferences.push(preference);
    }
    if (config.screenLock === true || config.screenLock === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 14;
      preference.value = config.screenLock ? 1 : 0;
      preferences.push(preference);
    }
    if (config.relayLogic === true || config.relayLogic === false) {
      const preference = new EncoderPreferences();
      preference.subCommandId = 45;
      preference.value = config.relayLogic ? 1 : 0;
      preferences.push(preference);
    }

    return { preferences, timeRelatedPrferences };
  }

  static fromGPIOSwitchesToManualSwitches(
    switches: Record<string, UpdateControlDTO>,
  ): GPIOSwitchDTO[] {
    const manualSwitches: GPIOSwitchDTO[] = [];
    for (const key in switches) {
      const gpioSwitch = new GPIOSwitchDTO();
      gpioSwitch.switchAddress = gpioKeyToAddressMap[key];
      gpioSwitch.switchValue =
        switches[key as GPIOKeys].active === true ? 1 : 0;
      manualSwitches.push(gpioSwitch);
    }

    return manualSwitches;
  }
  static fromCreateDeviceConfigToDownlinkCommandsDTO(
    config: CreateDeviceConfigurationDto,
    deviceType?: string,
  ): DownlinkCommandsDTO {
    const channelDoseSetting: ChannelsDoseSettings[] = [];
    const setPoints: SetPoints[] = [];
    const alarmSettings: AlarmSettings[] = [];
    const doseCountAlarm: DoseCountAlarm[] = [];
    const alarmHoldTime: AlarmHoldTime[] = [];
    const channelConfig: ChannelConfig[] = [];
    const gpioConfig: GPIOConfig[] = [];
    const preferences: EncoderPreferences[] = [];
    const timeRelatedPrferences: TimeRelatedPrferences[] = [];
    const setRTCNode: SetRTCNode[] = [];
    const setRTCDose: SetRTCDose[] = [];
    const dto = new DownlinkCommandsDTO();

    if (config.gpios) {
      gpioConfig.push(...this.fromGpioDtosToGPIOConfigs(config.gpios));
    }
    if (config.dosing) {
      const {
        channelDoseSetting: channelDoseSettingDto,
        setPoints: setPointsDto,
        channelConfigs,
      } = this.fromDosingToChannelsSettings(config.dosing);
      channelDoseSetting.push(...channelDoseSettingDto);
      setPoints.push(...setPointsDto);
      channelConfig.push(...channelConfigs);
    }
    if (config.alarms) {
      const {
        alarmSettings: alarmSettingsDto,
        doseCountAlarms: doseCountAlarmsDto,
        alarmHoldTimes: alarmHoldTimesDto,
      } = this.fromAlamsToAlarmSettings(config.alarms);
      alarmSettings.push(...alarmSettingsDto);
      doseCountAlarm.push(...doseCountAlarmsDto);
      alarmHoldTime.push(...alarmHoldTimesDto);
    }
    if (config.preferences) {
      const {
        preferences: preferencesDto,
        timeRelatedPrferences: timeRelatedPrferencesDto,
      } = this.fromConfigureToPreferences(config.preferences);
      preferences.push(...preferencesDto);
      timeRelatedPrferences.push(...timeRelatedPrferencesDto);
    }
    if (config.preferences?.zone) {
      if (deviceType !== DeviceType.CLIMATE_SOIL_NODE) {
        const setRTCDoseDto = new SetRTCDose();
        setRTCDoseDto.currentTime = getCurrentDateTimeInEpochByTimezone(
          config.preferences.zone,
        );
        setRTCDose.push(setRTCDoseDto);
      } else {
        const setRTCNodeDto = new SetRTCNode();
        setRTCNodeDto.currentTime = getCurrentDateTimeInEpochByTimezone(
          config.preferences.zone,
        );
        setRTCNode.push(setRTCNodeDto);
      }
    }
    if (channelDoseSetting.length > 0) {
      dto.channelDoseSetting = channelDoseSetting;
    }
    if (setPoints.length > 0) {
      dto.setPoints = setPoints;
    }
    if (alarmSettings.length > 0) {
      dto.alarmSettings = alarmSettings;
    }
    if (doseCountAlarm.length > 0) {
      dto.doseCountAlarm = doseCountAlarm;
    }
    if (channelConfig.length > 0) {
      dto.channelConfig = channelConfig;
    }
    // temporarily commented
    // if (gpioConfig.length > 0) {
    //   dto.gpioConfig = gpioConfig;
    // }
    if (preferences.length > 0) {
      dto.preferences = preferences;
    }
    if (timeRelatedPrferences.length > 0) {
      dto.timeRelatedPrferences = timeRelatedPrferences;
    }
    if (setRTCDose.length > 0) {
      dto.setRTCDose = setRTCDose;
    }
    if (setRTCNode.length > 0) {
      dto.setRTCNode = setRTCNode;
    }
    if (alarmHoldTime.length > 0) {
      dto.alarmHoldTime = alarmHoldTime;
    }
    return dto;
  }

  static doseUplinkAlarmToDeviceAlarmConfigDTO(
    doseUplinkAlarm: DoseAlarmPayloadDTO,
  ): AlarmsDTO {
    const alarmType: string = doseUplinkAlarm.alarmType;
    const alarmDTO = new AlarmsDTO();
    const subType = doseUplinkAlarm.subType;

    const minValue: number = doseUplinkAlarm.minValue ?? 0,
      maxValue: number = doseUplinkAlarm.maxValue ?? 0;

    switch (subType) {
      case DoseAlarmSubTypes.EC:
        alarmDTO.EC = new AlarmPropertiesDto();
        alarmDTO.EC.max = maxValue;
        alarmDTO.EC.min = minValue;

        break;

      case DoseAlarmSubTypes.PH:
        alarmDTO.PH = new AlarmPropertiesDto();
        alarmDTO.PH.max = maxValue;
        alarmDTO.PH.min = minValue;

        break;

      case DoseAlarmSubTypes.TEMPERATURE:
        alarmDTO.temperature = new AlarmPropertiesDto();
        alarmDTO.temperature.max = maxValue;
        alarmDTO.temperature.min = minValue;

        break;

      case DoseAlarmSubTypes.DOSE_COUNT:
        alarmDTO.doseCountAlarm = new DoseCountPropertiesDto();
        alarmDTO.doseCountAlarm.max = doseUplinkAlarm.alarmHoldTime;

        break;

      default:
        Logger.log(alarmType + ' is not handled');
    }

    return alarmDTO;
  }

  static handleDoseUplinkDosingMenu(dto: DoseSettingsPayloadDTO): DosingDTO {
    const dosingDTO = new DosingDTO();

    const subMenu = dto.subMenu;

    if (
      ![
        DoseUplinkDosingSubMenu.DOSE_TIME,
        DoseUplinkDosingSubMenu.EC_DAY_SET_POINT,
        DoseUplinkDosingSubMenu.PH_SET_POINT,
      ].includes(subMenu)
    ) {
      Logger.log('dose device dosing sub menu is not implemented: ' + subMenu);

      return dosingDTO;
    }

    if (dto.subMenu === DoseUplinkDosingSubMenu.EC_DAY_SET_POINT) {
      dosingDTO.EC = { daySetPoint: dto.value };
    }

    if (dto.subMenu === DoseUplinkDosingSubMenu.EC_NIGHT_SET_POINT) {
      dosingDTO.EC = { nightSetPoint: dto.value };
    }

    if (dto.subMenu === DoseUplinkDosingSubMenu.PH_SET_POINT) {
      dosingDTO.PH = { setPoint: dto.value };
    }

    if (dto.subMenu === DoseUplinkDosingSubMenu.DOSE_TIME) {
      if (!dto.channelNumber || dto.channelNumber > 6) {
        Logger.log(
          'channel number is not support for dosing, channel number: ' +
            dto.channelNumber,
        );

        return dosingDTO;
      }

      if (
        ![DoseNutrientType.EC, DoseNutrientType.PH].includes(dto.nutrientType)
      ) {
        Logger.log(
          'channel nutrient type is not support for dosing, channel type: ' +
            dto.nutrientType,
        );

        return dosingDTO;
      }

      const channels: Record<string, ChannelDosingDTO> = {};
      const chanDosDTO = new ChannelDosingDTO();

      if (dto.doseTime) {
        chanDosDTO.time = dto.doseTime;
      }

      if (dto.interval) {
        chanDosDTO.interval;
      }

      if (dto.nutrientType) {
        chanDosDTO.nutrientType = dto.nutrientType;
      }

      channels[DoseUplinkDosingChannelKeyMap[dto.channelNumber.toString()]] =
        chanDosDTO;

      // dosingDTO.channels = channels;

      return dosingDTO;
    }

    return dosingDTO;
  }

  static handleDoseUplinkAlarmMenu(dto: DoseSettingsPayloadDTO): AlarmsDTO {
    const dosingAlarmDTO = new AlarmsDTO();

    const subMenu = dto.subMenu;

    if (![DoseAlarmSubTypes.ALARM_HOLD_TIME].includes(subMenu)) {
      Logger.log('dose device alarm sub menu is not implemented: ' + subMenu);

      return dosingAlarmDTO;
    }

    // if (dto.subMenu === DoseAlarmSubTypes.ALARM_HOLD_TIME) {
    //   dosingAlarmDTO.alarmHoldTime = convertIntoTimeFormat(
    //     dto.holdTime,
    //     TimeFormat.HH_MM_SS,
    //   );
    // }

    return dosingAlarmDTO;
  }

  static handleDoseSettingsConfigSubMenu(
    dto: DoseSettingsPayloadDTO,
  ): ConfigurationsDTO {
    const preference = new ConfigurationsDTO();

    const subMenu = dto.subMenu;

    Logger.log('value of the dto: ', { dto });

    if (
      ![
        DoseUplinkConfigSubMenu.OFFLINE_LOG_TIME,
        DoseUplinkConfigSubMenu.NUTRIENT_UNIT,
        DoseUplinkConfigSubMenu.TEMP_UNIT,
        DoseUplinkConfigSubMenu.BUZZER_SETTINGS,
        DoseUplinkConfigSubMenu.DOSING_TYPE,
        DoseUplinkConfigSubMenu.DOSING_MODE,
        DoseUplinkConfigSubMenu.EC_LOCKOUT,
        DoseUplinkConfigSubMenu.PH_LOCKOUT,
        DoseUplinkConfigSubMenu.IRRIGATION_STATUS,
        DoseUplinkConfigSubMenu.STATION_MODE,
        DoseUplinkConfigSubMenu.SAMPLING_INTERVAL,
        DoseUplinkConfigSubMenu.UPLINK_INTERVAL,
        DoseUplinkConfigSubMenu.EXTERNAL_ALARM,
      ].includes(subMenu)
    ) {
      Logger.log('settings sub menu is not valid: ' + subMenu);
      return preference;
    }

    if (DoseUplinkConfigSubMenu.OFFLINE_LOG_TIME) {
      preference.offlogTime = dto.offlogTime;
    }
    if (DoseUplinkConfigSubMenu.NUTRIENT_UNIT) {
      preference.nutrientUnit = dto.nutrientUnit;
    }

    if (DoseUplinkConfigSubMenu.TEMP_UNIT) {
      preference.temperatureUnit = dto.temperatureUnit;
    }

    if (DoseUplinkConfigSubMenu.BUZZER_SETTINGS) {
      preference.buzzerStatus = dto.buzzerStatus;
    }

    if (DoseUplinkConfigSubMenu.DOSING_TYPE) {
      preference.dosingType = dto.dosingType;
    }

    if (DoseUplinkConfigSubMenu.DOSING_MODE) {
      preference.dosingMode = dto.dosingMode;
    }

    if (DoseUplinkConfigSubMenu.EC_LOCKOUT) {
      preference.ecLockout = dto.ecLockout;
    }

    if (DoseUplinkConfigSubMenu.PH_LOCKOUT) {
      preference.phLockout = dto.phLockout;
    }

    if (DoseUplinkConfigSubMenu.IRRIGATION_STATUS) {
      preference.irrigationStatus = dto.irrigationStatus;
    }

    if (DoseUplinkConfigSubMenu.STATION_MODE) {
      preference.stationMode = dto.stationMode;
    }

    if (DoseUplinkConfigSubMenu.SAMPLING_INTERVAL) {
      preference.samplingInterval = dto.samplingInterval;
    }

    if (DoseUplinkConfigSubMenu.UPLINK_INTERVAL) {
      preference.uplinkInterval = dto.uplinkInterval;
    }

    if (DoseUplinkConfigSubMenu.EXTERNAL_ALARM) {
      preference.externalAlarm = dto.externalAlarm;
    }

    return preference;
  }

  static handleUplinkDosingMenu(dto: DosingMenuPayloadDTO): DosingDTO {
    const dosingDTO = new DosingDTO();

    const subMenu = dto.subMenu;

    switch (subMenu) {
      case DoseUplinkDosingSubMenu.EC_NIGHT_SET_POINT:
        dosingDTO.EC = { nightSetPoint: dto.value };
        break;

      case DoseUplinkDosingSubMenu.EC_DAY_SET_POINT:
        dosingDTO.EC = { daySetPoint: dto.value };
        break;

      case DoseUplinkDosingSubMenu.PH_SET_POINT:
        dosingDTO.PH = { setPoint: dto.value };
        break;

      case DoseUplinkDosingSubMenu.DOSE_TIME:
        dosingDTO.channels = {
          [dto.doseChannel]: {
            time: dto.doseTime,
            interval: dto.doseInterval,
          },
        };
        break;

      default:
        Logger.log(subMenu + 'sub menu is not handled in dosing uplink');
    }
    return dosingDTO;
  }

  static dosingUplinkingMenuToDeviceConfigDTO(
    dto: DosingMenuPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const deviceConfigDTO = new CreateDeviceConfigurationDto();

    deviceConfigDTO.dosing =
      DeviceConfigurationMapper.handleUplinkDosingMenu(dto);
    return deviceConfigDTO;
  }

  static calibrationUplinkingMenuToDeviceConfigDTO(
    dto: CalibrationMenuPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const deviceConfigDTO = new CreateDeviceConfigurationDto();

    const subMenu = dto.subMenu;
    switch (subMenu) {
      case DoseNutrientType.EC:
        deviceConfigDTO.calibration = { EC: dto.calibrationValue };
        break;

      case DoseNutrientType.PH:
        deviceConfigDTO.calibration = { PH: dto.calibrationValue };
        break;

      default:
        Logger.log(subMenu + 'sub menu is not handled in dosing uplink');
    }

    return deviceConfigDTO;
  }

  static alarmUplinkingMenuToDeviceConfigDTO(
    doseUplinkAlarm: AlarmMenuPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const alarmDTO = new AlarmsDTO();
    const subType = doseUplinkAlarm.subMenu;

    const minValue: number = doseUplinkAlarm.minValue ?? 0,
      maxValue: number = doseUplinkAlarm.maxValue ?? 0;

    switch (subType) {
      case DoseAlarmSubTypes.EC:
        alarmDTO.EC = new AlarmPropertiesDto();
        alarmDTO.EC.max = maxValue;
        alarmDTO.EC.min = minValue;
        alarmDTO.EC.status = doseUplinkAlarm.alarmStatus;
        break;

      case DoseAlarmSubTypes.PH:
        alarmDTO.PH = new AlarmPropertiesDto();
        alarmDTO.PH.max = maxValue;
        alarmDTO.PH.min = minValue;
        alarmDTO.PH.status = doseUplinkAlarm.alarmStatus;

        break;

      case DoseAlarmSubTypes.TEMPERATURE:
        alarmDTO.temperature = new AlarmPropertiesDto();
        alarmDTO.temperature.max = maxValue;
        alarmDTO.temperature.min = minValue;
        alarmDTO.temperature.status = doseUplinkAlarm.alarmStatus;
        break;

      case DoseAlarmSubTypes.DOSE_COUNT:
        alarmDTO.doseCountAlarm = new DoseCountPropertiesDto();
        alarmDTO.doseCountAlarm.max = doseUplinkAlarm.doseCountMaxValue;
        alarmDTO.doseCountAlarm.status = doseUplinkAlarm.alarmStatus;
        break;

      case DoseAlarmSubTypes.ALARM_HOLD_TIME:
        alarmDTO.doseCountAlarm = new DoseCountPropertiesDto();
        alarmDTO.alarmHoldTime = doseUplinkAlarm.alarmHoldTime;

        break;

      default:
        Logger.log(subType + ' is not handled');
    }

    return { alarms: alarmDTO };
  }

  static configureUplinkingMenuToDeviceConfigDTO(
    dto: ConfigureMenuPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const preference = new ConfigurationsDTO();

    switch (dto.subMenu) {
      case DoseUplinkConfigSubMenu.OFFLINE_LOG_TIME:
        preference.offlogTime = dto.offlineLogTime;
        break;
      case DoseUplinkConfigSubMenu.NUTRIENT_UNIT:
        preference.nutrientUnit = dto.nutrientUnit;
        break;
      case DoseUplinkConfigSubMenu.TEMP_UNIT:
        preference.temperatureUnit = dto.temperatureUnit;
        break;
      case DoseUplinkConfigSubMenu.BUZZER_SETTINGS:
        preference.buzzerStatus = dto.buzzerStatus === 'ENABLED';
        break;
      case DoseUplinkConfigSubMenu.DOSING_TYPE:
        preference.dosingType = dto.dosingType;
        break;
      case DoseUplinkConfigSubMenu.DOSING_MODE:
        preference.dosingMode = dto.dosingMode;
        break;
      case DoseUplinkConfigSubMenu.EC_LOCKOUT:
        preference.ecLockout = dto.ecLockout;
        break;
      case DoseUplinkConfigSubMenu.PH_LOCKOUT:
        preference.phLockout = dto.phLockout;
        break;
      case DoseUplinkConfigSubMenu.IRRIGATION_STATUS:
        preference.irrigationStatus = dto.irrigationStatus;
        break;
      case DoseUplinkConfigSubMenu.STATION_MODE:
        preference.stationMode = dto.stationMode;
        break;
      case DoseUplinkConfigSubMenu.SAMPLING_INTERVAL:
        preference.samplingInterval = dto.samplingInterval;
        break;
      case DoseUplinkConfigSubMenu.UPLINK_INTERVAL:
        preference.uplinkInterval = dto.uplinkInterval;
        break;
      case DoseUplinkConfigSubMenu.EXTERNAL_ALARM:
        preference.externalAlarm = dto.externalAlarm;
        break;
      case DoseUplinkConfigSubMenu.EC_DAY_NIGHT_TIME:
        preference.ecDayNightTime = {
          dayStartTime: concatToTimeString(
            dto.dayStartHour as number,
            dto.dayStartMinute as number,
            dto.dayStartSecond as number,
          ),
          nightStartTime: concatToTimeString(
            dto.nightStartHour as number,
            dto.nightStartMinute as number,
            dto.nightStartSecond as number,
          ),
        };
        break;
      default:
        break;
    }

    return { preferences: preference };
  }

  static doseSettingsUplinkingMenuToDeviceConfigDTO(
    dto: DosingSettingsPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const dosingDTO = new DosingDTO();
    dosingDTO.channels = {
      [dto.subMenu]: {
        nutrientType: dto.nutrientType,
        status: dto.channelStatus,
        label: dto.channelName,
      },
    };

    return { dosing: dosingDTO };
  }

  static screenLockSettingUplinkingMenuToDeviceConfigDTO(
    dto: ScreenLockSettingsPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const screenLockDto = new CreateDeviceConfigurationDto();

    screenLockDto.screenLockValue = dto.value;

    return screenLockDto;
  }

  static taskCompleteUplinkingMenuToDeviceConfigDTO(
    dto: TaskCompletePayloadDTO,
  ): CreateDeviceConfigurationDto {
    const taskDto = new TasksDTO();

    const subMenu = dto.taskType;
    switch (subMenu) {
      case TaskType.EC:
        if (dto.subTaskType === TaskType.EC_DAY) {
          taskDto.ec = {
            ecDayTask: {
              dosingMode: dto.dosingMode,
              dosingType: dto.dosingType,
              setPoint: dto?.ecSetPoint,
              maxDoseCount: dto?.maxDoseCount,
            },
          };
        }
        if (dto.subTaskType === TaskType.EC_NIGHT) {
          taskDto.ec = {
            ecNightTask: {
              dosingMode: dto.dosingMode,
              dosingType: dto.dosingType,
              setPoint: dto?.ecSetPoint,
              maxDoseCount: dto?.maxDoseCount,
            },
          };
        }

        break;

      case TaskType.PH:
        taskDto.ph = {
          dosingMode: dto.dosingMode,
          dosingType: dto.dosingType,
          setPoint: dto?.ecSetPoint,
          maxDoseCount: dto?.maxDoseCount,
        };
        break;

      default:
        Logger.log(subMenu + 'sub menu is not handled in dosing uplink');
    }

    return { tasks: taskDto };
  }

  static GpioUplinkingMenuToDeviceConfigDTO(
    dto: GpioSettingsPayloadDTO,
  ): CreateControlDTO {
    const controlDto = new CreateControlDTO();
    controlDto.label = dto.channelName;
    controlDto.componentId = dto.componentId;
    controlDto.gpio = dto.gpio;
    controlDto.startTime = concatToTimeString(
      dto.setTimeHour,
      dto.setTimeMinute,
      dto.setTimeSecond,
    );
    controlDto.endTime = concatToTimeString(
      dto.resetTimeHour,
      dto.resetTimeMinute,
      dto.resetTimeSecond,
    );
    controlDto.status = dto.gpioStatus;
    return controlDto;
  }

  static doesUplinkMenuToDeviceUpdateV2DTO(
    dto: DoseSettingsPayloadDTO,
  ): CreateDeviceConfigurationDto {
    const deviceConfigDTO = new CreateDeviceConfigurationDto();

    const menu = dto.menu;

    switch (menu) {
      case DoseUplinkMenus.ALARM:
        deviceConfigDTO.alarms = this.handleDoseUplinkAlarmMenu(dto);
        break;

      case DoseUplinkMenus.CALIBRATION:
        break;

      case DoseUplinkMenus.CLOCK_SETTINGS:
        break;

      case DoseUplinkMenus.IRRIGATION:
        break;

      case DoseUplinkMenus.OVERRIDES:
        break;

      case DoseUplinkMenus.MANUAL_SW:
        deviceConfigDTO.gpios = this.doseSwitchMenuToGPIOSMenu(dto);
        break;

      case DoseUplinkMenus.CONFIGURE:
        deviceConfigDTO.preferences = this.handleDoseSettingsConfigSubMenu(dto);
        break;

      case DoseUplinkMenus.DOSING:
        deviceConfigDTO.dosing = this.handleDoseUplinkDosingMenu(dto);
        break;

      default:
        Logger.log(menu + ' menu is not handled in dosing uplink');
    }

    return deviceConfigDTO;
  }

  static doseSwitchMenuToGPIOSMenu(
    dto: DoseSettingsPayloadDTO,
  ): Record<GPIOKeys, GPIODTO> {
    const gpioDTOs = {} as Record<GPIOKeys, GPIODTO>;

    const gpioDTO = new GPIODTO();

    const gpio = DoseUplinkGPIOsKeyMap[dto.gpioKey];
    if (!gpio) {
      Logger.log('gpio key is not valid, key: ' + dto.gpioKey);

      return gpioDTOs;
    }

    const controlDTO = new CreateControlDTO();
    // controlDTO.active = dto.gpioActive;
    gpioDTO.control = controlDTO;

    return gpioDTOs;
  }
}

function getCurrentDateTimeInEpochByTimezone(
  timeZone: string = TimeZoneEnum.UTC,
): number {
  if (!TimeZones.includes(timeZone)) {
    throw BadRequestHTTPException('time zone is not valid');
  }
  return Math.round(DateTime.now().setZone(timeZone).toSeconds());
}

function formatHHMMSS(seconds: number | undefined): string {
  if (!seconds) {
    return '00:00:00';
  }

  const sec = Math.floor(seconds) % 60;
  const minutes = Math.floor(seconds / 60) % 60;
  const hours = Math.floor(seconds / 3600);

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
    2,
    '0',
  )}:${String(sec).padStart(2, '0')}`;
}

export const formatToDDHHMM = (seconds: number | undefined): string => {
  if (!seconds) return '00:00:00';

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${String(days).padStart(2, '0')}:${String(hours).padStart(
    2,
    '0',
  )}:${String(minutes).padStart(2, '0')}`;
};
