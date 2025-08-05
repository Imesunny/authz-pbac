import { GPIOKeys } from '@farm/dto/const';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ControlDocument } from './controls.entity';

export type DeviceConfigurationDocument = HydratedDocument<DeviceConfiguration>;

export type DeviceConfigurationWithControls =
  HydratedDocument<PopulatedDeviceConfiguration>;

export type PopulatedGPIO = Omit<GPIO, 'control'> & {
  control: ControlDocument; // Replace ObjectId with actual Control document
};

// Populated Device Configuration type

export type PopulatedDeviceConfiguration = Omit<
  DeviceConfiguration,
  'gpios'
> & {
  gpios: Record<GPIOKeys, PopulatedGPIO>;
};
@Schema({ _id: false })
export class AlarmProperties {
  @Prop() status?: string;
  @Prop({
    type: Number,
    min: 0.1,
    max: 20.0,
    validate: [(val: number) => val > 0, 'EC minimum must be greater than 0'],
  })
  minimum?: number;
  @Prop({
    type: Number,
    min: 0.1,
    max: 20.0,
    validate: [
      {
        validator: function (value: number) {
          return value > 0 && value > (this.minimum || 0);
        },
        message: 'EC maximum must be greater than minimum and greater than 0',
      },
    ],
  })
  maximum?: number;
}
export const AlarmPropertiesSchema =
  SchemaFactory.createForClass(AlarmProperties);

@Schema({ _id: false })
export class ExternalAlarm {
  @Prop() status: string;
}
export const ExternalAlarmSchema = SchemaFactory.createForClass(ExternalAlarm);

@Schema({ _id: false })
export class DosingChannels {
  @Prop() time?: number;
  @Prop() interval?: number;
  @Prop() nutrientType?: string;
  @Prop() label?: string;
  @Prop() status?: string;
}
export const DosingChannelsSchema =
  SchemaFactory.createForClass(DosingChannels);

@Schema({ _id: false })
export class EC {
  @Prop() dayPoint?: number;
  @Prop() nightPoint?: number;
  @Prop() override?: boolean;
  @Prop() lockout?: boolean;
}
export const ECSchema = SchemaFactory.createForClass(EC);

@Schema({ _id: false })
export class PH {
  @Prop() setPoint?: number;
  @Prop() override?: boolean;
  @Prop() lockout?: boolean;
}
export const PHSchema = SchemaFactory.createForClass(PH);

@Schema({ _id: false })
export class AlarmComponent {
  @Prop({ type: AlarmPropertiesSchema })
  EC?: AlarmProperties;
  @Prop({ type: AlarmPropertiesSchema })
  PH?: AlarmProperties;
  @Prop({ type: AlarmPropertiesSchema })
  temperature?: AlarmProperties;
  @Prop({ type: AlarmPropertiesSchema })
  doseCountAlarm?: AlarmProperties;

  @Prop({ type: String })
  alarmHoldTime?: string;
}
export const AlarmComponentSchema =
  SchemaFactory.createForClass(AlarmComponent);

@Schema({ _id: false })
export class Dosing {
  @Prop({ type: Map, of: DosingChannelsSchema })
  channels?: Record<string, DosingChannels>;
  @Prop() nutritionParts?: number;
  @Prop({ type: EC }) EC?: EC;
  @Prop({ type: PH }) PH?: PH;
  @Prop() type?: string;
  @Prop() mode?: string;
}
export const DosingSchema = SchemaFactory.createForClass(Dosing);

@Schema({ _id: false })
export class IrrigationTime {
  @Prop() on: Date;
  @Prop() interval: string;
}
export const IrrigationTimeSchema =
  SchemaFactory.createForClass(IrrigationTime);

@Schema({ _id: false })
export class IrrigationStation {
  // @Prop({ type: IrrigationTimeSchema }) time: IrrigationTime;
  @Prop() status?: string;
  @Prop() mode?: string;
  @Prop() duration?: number;
  @Prop() interval?: number;
}
export const IrrigationStationSchema =
  SchemaFactory.createForClass(IrrigationStation);

@Schema({ _id: false })
export class Schedule {
  @Prop({ required: true })
  startTime: string;

  @Prop({ required: true })
  endTime: string;
}
@Schema({ _id: false })
export class GPIO {
  @Prop({ type: Types.ObjectId, ref: 'Control', required: true })
  control?: Types.ObjectId;

  @Prop({ type: Schedule, required: true })
  schedule?: Schedule;
}
export const GpioSchema = SchemaFactory.createForClass(GPIO);

@Schema({ _id: false })
export class UnitConfig {
  @Prop() nutrientUnit: string;
  @Prop() tempUnit: string;
}
export const UnitConfigSchema = SchemaFactory.createForClass(UnitConfig);

export class ECDayNightTimeConfig {
  dayTime?: string;
  nightTime?: string;
}

@Schema({ _id: false })
export class Preferences {
  @Prop({ type: String }) timezone?: string | null;
  @Prop({ type: String }) offlineLogTime?: number;
  @Prop({ type: String }) time: string | null;
  @Prop({
    type: Number,
    min: 3,
    max: 120,
    default: 5,
    validate: [
      {
        validator: function (value: number) {
          return value >= 3 && value <= 120;
        },
        message: 'Uplink interval time must be between 3 and 120 minutes',
      },
    ],
  })
  intervalTime: number;
  @Prop({
    type: Number,
    min: 10,
    max: 120,
    validate: [
      {
        validator: function (value: number) {
          return value >= 10 && value <= 120;
        },
        message: 'Sampling interval time must be between 10 and 120 seconds',
      },
    ],
  })
  samplingIntervalTime?: number;
  @Prop() samplingIntervalStatus?: boolean;
  @Prop() brightNess?: number;
  @Prop() dateFormat?: string;
  @Prop() irrigationStatus?: boolean;
  @Prop() stationMode?: string;
  @Prop() externalAlarm?: boolean;
  @Prop() buzzerStatus?: boolean;
  @Prop() nutrientUnit?: string;
  @Prop() tempUnit?: string;
  @Prop({ type: ECDayNightTimeConfig }) ECDayNightTimeConfig?: {
    dayTime?: string;
    nightTime?: string;
  };
  @Prop() screenLock?: boolean;
  @Prop() screenLockPassword?: number;
  @Prop() relayLogic?: boolean;
}

export const PreferencesSchema = SchemaFactory.createForClass(Preferences);
export class Calibration {
  @Prop() EC?: number;
  @Prop() PH?: number;
}
export const CalibrationSchema = SchemaFactory.createForClass(Calibration);

export class ChannelsDoseSettings {
  channel: number;
  doseTime: number;
  doseInterval: number;
}
export const ChannelsDoseSettingsSchema =
  SchemaFactory.createForClass(ChannelsDoseSettings);

export class SubTaskDto {
  dosingMode: string;
  dosingType: string;
  setPoint?: number;
  maxDoseCount?: number;
}

export class ECTaskDto {
  ecDayTask?: SubTaskDto;
  ecNightTask?: SubTaskDto;
}

export class TasksDTO {
  ec?: ECTaskDto;
  ph?: SubTaskDto;
}

export const TasksSchema = SchemaFactory.createForClass(TasksDTO);

@Schema({ _id: false })
export class Configuration {
  @Prop({ type: Date }) holdTime: Date | null;
}
export const ConfigurationSchema = SchemaFactory.createForClass(Configuration);

@Schema({ _id: false })
export class ECAlarmProperties {
  @Prop() status?: string;
  @Prop({
    type: Number,
    min: 0.1,
    max: 20.0,
    validate: [(val: number) => val > 0, 'EC minimum must be greater than 0'],
  })
  minimum?: number;
  @Prop({
    type: Number,
    min: 0.1,
    max: 20.0,
    validate: [
      {
        validator: function (value: number) {
          return value > 0 && value > (this.minimum || 0);
        },
        message: 'EC maximum must be greater than minimum and greater than 0',
      },
    ],
  })
  maximum?: number;
}

@Schema({ _id: false })
export class PHAlarmProperties {
  @Prop() status?: string;
  @Prop({
    type: Number,
    min: 0.0,
    max: 14.0,
    validate: [
      (val: number) => val >= 0,
      'pH minimum must be greater than or equal to 0',
    ],
  })
  minimum?: number;
  @Prop({
    type: Number,
    min: 0.0,
    max: 14.0,
    validate: [
      {
        validator: function (value: number) {
          return value >= 0 && value > (this.minimum || 0);
        },
        message:
          'pH maximum must be greater than minimum and greater than or equal to 0',
      },
    ],
  })
  maximum?: number;
}

@Schema({ _id: false })
export class TemperatureAlarmProperties {
  @Prop() status?: string;
  @Prop({
    type: Number,
    min: 5.0,
    max: 150.0,
    validate: [
      (val: number) => val !== undefined,
      'Temperature minimum is required',
    ],
  })
  minimum?: number;
  @Prop({
    type: Number,
    min: 5.0,
    max: 150.0,
    validate: [
      {
        validator: function (value: number) {
          return value > (this.minimum || -Infinity);
        },
        message: 'Temperature maximum must be greater than minimum',
      },
    ],
  })
  maximum?: number;
}

export const ECAlarmPropertiesSchema =
  SchemaFactory.createForClass(ECAlarmProperties);
export const PHAlarmPropertiesSchema =
  SchemaFactory.createForClass(PHAlarmProperties);
export const TemperatureAlarmPropertiesSchema = SchemaFactory.createForClass(
  TemperatureAlarmProperties,
);

@Schema({ _id: false })
export class Alarms {
  @Prop({ type: ECAlarmPropertiesSchema })
  EC: ECAlarmProperties;
  @Prop({ type: PHAlarmPropertiesSchema })
  PH: PHAlarmProperties;
  @Prop({ type: TemperatureAlarmPropertiesSchema })
  temperature: TemperatureAlarmProperties;
  @Prop({ type: AlarmPropertiesSchema })
  doseCountAlarm: AlarmProperties;
  @Prop({ type: Number, min: 15, max: 120 })
  alarmHoldTime: number;
}
export const AlarmsSchema = SchemaFactory.createForClass(Alarms);

@Schema({ timestamps: true, collection: 'DeviceConfig' })
export class DeviceConfiguration {
  @Prop() deviceId: string;
  @Prop({ type: DosingSchema }) dosing: Dosing;
  @Prop({ type: Object, default: {} })
  irrigation: Record<string, IrrigationStation>;
  @Prop({ type: Map, of: GpioSchema })
  gpios: Record<GPIOKeys, GPIO>;
  @Prop({ type: PreferencesSchema })
  preferences: Preferences;
  @Prop({ type: AlarmsSchema }) alarms: Alarms;
  @Prop({ type: CalibrationSchema }) calibration: Calibration;

  @Prop({ type: ChannelsDoseSettingsSchema })
  dosingChannelsSetting: ChannelsDoseSettings;

  @Prop() screenLockValue: string;

  @Prop({ type: TasksSchema })
  tasks: TasksDTO;
}
export const DeviceConfigurationSchema =
  SchemaFactory.createForClass(DeviceConfiguration);
