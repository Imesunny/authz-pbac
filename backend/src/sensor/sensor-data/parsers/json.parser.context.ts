// src/modules/sensor-data/json-parser.context.ts
import { Injectable, NotImplementedException } from '@nestjs/common';
import { DeviceV1Parser } from './device.v1.parser';
import { DeviceV2Parser } from './device.v2.parser';
import { NetDeviceDataParserStrategy } from './parser.strategy';

@Injectable()
export class JsonParserContext {
  private parsers: Record<string, NetDeviceDataParserStrategy> = {};

  constructor(
    private readonly deviceV1Parser: DeviceV1Parser,
    private readonly deviceV2Parser: DeviceV2Parser,
  ) {
    this.parsers['v1'] = this.deviceV1Parser;
    this.parsers['v2'] = this.deviceV2Parser;
  }

  getStrategy(type: string): NetDeviceDataParserStrategy {
    const strategy = this.parsers[type];

    if (!strategy) {
      throw new NotImplementedException(type + ' strategy is not implemented');
    }

    return strategy;
  }
}
