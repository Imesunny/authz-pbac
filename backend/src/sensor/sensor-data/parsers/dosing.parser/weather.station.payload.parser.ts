import { Injectable } from '@nestjs/common';
import { DosingContextParserStrategy } from './dosing.context.parser';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class WeatherStationPayloadParser
  implements DosingContextParserStrategy<SensorDataV2Payload>
{
  private readonly logger = new LoggerService(WeatherStationPayloadParser.name);
  process(data: SensorDataV2Payload): Promise<void> {
    this.logger.log(data);

    return Promise.resolve();
  }
}
