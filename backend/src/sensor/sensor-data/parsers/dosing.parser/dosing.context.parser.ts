import { Injectable, NotImplementedException } from '@nestjs/common';
import { DoseParamPayloadParser } from './heartbeat.payload.parser';
import { DoseOperationTypes } from './const';
import { DoseAlarmPayloadParser } from './alarm.payload.parser';
import { DoseSettingsPayloadParser } from './settings.payload.parser';
import { DoseBootPayloadParser } from './boot.payload.parser';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
export interface DosingContextParserStrategy<T> {
  process(data: T): Promise<void>;
}

export type DosingPayloadMap = {
  [DoseOperationTypes.HEARTBEAT]: SensorDataV2Payload;
  [DoseOperationTypes.BOOT]: SensorDataV2Payload;
  [DoseOperationTypes.ALARM]: SensorDataV2Payload;
  [DoseOperationTypes.SETTINGS]: SensorDataV2Payload;
};

@Injectable()
export class DosingPayloadParser {
  private parsers: {
    [K in keyof DosingPayloadMap]?: DosingContextParserStrategy<
      DosingPayloadMap[K]
    >;
  } = {};

  constructor(
    private readonly doseHeartBeatPayloadParser: DoseParamPayloadParser,
    private readonly doseBootPayloadParser: DoseBootPayloadParser,
    private readonly doseAlarmPayloadParser: DoseAlarmPayloadParser,
    private readonly doseSettingsPayloadParser: DoseSettingsPayloadParser,
  ) {
    this.parsers[DoseOperationTypes.HEARTBEAT] =
      this.doseHeartBeatPayloadParser;
    this.parsers[DoseOperationTypes.BOOT] = this.doseBootPayloadParser;
    this.parsers[DoseOperationTypes.ALARM] = this.doseAlarmPayloadParser;
    this.parsers[DoseOperationTypes.SETTINGS] = this.doseSettingsPayloadParser;
  }

  getStrategy<T extends keyof DosingPayloadMap>(
    type: T,
  ): DosingContextParserStrategy<DosingPayloadMap[T]> {
    const strategy = this.parsers[type];

    if (!strategy) {
      throw new NotImplementedException(
        `${type} operation is not implemented for dosing`,
      );
    }

    return strategy as DosingContextParserStrategy<DosingPayloadMap[T]>;
  }
}
