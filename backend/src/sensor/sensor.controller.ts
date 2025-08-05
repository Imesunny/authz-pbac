import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { SensorService } from '@sensor/sensor.service';
import {
  CreateSensorDto,
  FarmSensorDto,
  SensorResponseDto,
} from '@sensor/dto/sensor.dto';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { PreferencesService } from 'preferences/preferences.service';
import { PreferenceEntity } from 'preferences/entity/preference.entity';
import { UnitConversionService } from 'preferences/unit-conversion/unit-conversion.service';
import { UniversalUnitConverter } from '@shared/utils/universal-unit-converter';

@Controller('sensors')
export class SensorController {
  constructor(
    private readonly sensorService: SensorService,
    private readonly sensorMapper: SensorMapper,
    private readonly preferencesService: PreferencesService,
    private readonly unitConversionService: UnitConversionService,
    private readonly universalUnitConverter: UniversalUnitConverter,
  ) {}
  @Get(':deviceId')
  @HttpCode(HttpStatus.OK)
  async getAllSensors(
    @Param('deviceId') deviceId: string,
    @Query('isDashboard') isDashboard: boolean,
  ): Promise<SensorResponseDto[] | FarmSensorDto> {
    const sensorEntities = await this.sensorService.findAll(
      deviceId,
      isDashboard,
    );
    const sensorResponse = await Promise.all(
      sensorEntities.map((sensorEntity: SensorEntity) =>
        SensorMapper.toSensorResponse(sensorEntity),
      ),
    );

    if (isDashboard) {
      const mapper = SensorMapper.toFarmSensorDto(sensorResponse);
      return mapper;
    }

    return sensorResponse;
  }

  @Get(':deviceId/farms/:farmId/polyhouses/:polyhouseId')
  @HttpCode(HttpStatus.OK)
  async getPolyhouseSensors(
    @Param('deviceId') deviceId: string,
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<SensorResponseDto[]> {
    const sensorEntities = await this.sensorService.findAllPolyhouseSensors(
      deviceId,
      farmId,
      polyhouseId,
    );
    return Promise.all(
      sensorEntities.map((sensorEntity) =>
        SensorMapper.toSensorResponse(sensorEntity),
      ),
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getZoneSensors(
    @Query('polyhouseId') polyhouseId: string,
    @Query('zoneId') zoneId: string,
    @Query('nurseryId') nurseryId: string,
    @Query('reservoirId') reservoirId: string,
    @Query('isGraph') isGraph: string,
    @Query('withZoneAndNursery') withZoneAndNursery: boolean,
    @Query('farmId') farmId: string,
    @Query('deviceId') deviceId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<SensorResponseDto[]> {
    const sensorEntities = await this.sensorService.findAllZoneSensors(
      polyhouseId || zoneId || nurseryId || reservoirId,
      isGraph,
      withZoneAndNursery,
      farmId,
      deviceId,
    );

    const preferencesResult = await this.preferencesService.findAll(
      currentUser.organisationId,
    );
    const preferencesPreferenceEntities: PreferenceEntity[] = Array.isArray(
      preferencesResult,
    )
      ? preferencesResult
      : [];

    return Promise.all(
      sensorEntities.map((sensorEntity: SensorEntity) =>
        SensorMapper.toSensorResponse(
          sensorEntity,
          isGraph,
          currentUser.organisationId, // Pass the organisationId
          preferencesPreferenceEntities,
          this.unitConversionService,
          this.universalUnitConverter,
        ),
      ),
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addSensor(@Body() sensor: CreateSensorDto): Promise<SensorResponseDto> {
    const sensorEntity: SensorEntity = await this.sensorService.create(
      this.sensorMapper.toSensorEntity(sensor),
    );
    return SensorMapper.toSensorResponse(sensorEntity);
  }

  @Delete(':sensorId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSensor(@Param('sensorId') sensorId: string): Promise<void> {
    await this.sensorService.delete(sensorId);
  }
}
