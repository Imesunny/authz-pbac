import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { SensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { SensorDataService } from '@sensor/sensor-data/sensor-data.service';
import { SensorService } from '@sensor/sensor.service';
import { CreateSensorDataDTO } from '@sensor/dto/sensor.dto';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';
import {
  calculateVPD,
  HumidityParamId,
  SensorLocation,
  TempParamId,
} from '@sensor/const';
import { CreateParameterDTO } from '@sensor/dto/parameter.dto';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { LoggerService } from '@shared/logger/logger';
import { PreferencesService } from 'preferences/preferences.service';
import { UnitConversionService } from 'preferences/unit-conversion/unit-conversion.service';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { PreferenceEntity } from 'preferences/entity/preference.entity';

@Controller('sensor-data')
export class SensorDataController {
  private readonly logger = new LoggerService(SensorDataController.name);
  constructor(
    private readonly sensorDataService: SensorDataService,
    private readonly sensorService: SensorService,
    private readonly sensorMapper: SensorMapper,
    private readonly preferencesService: PreferencesService,
    private readonly unitConversionService: UnitConversionService,
  ) {}

  @Get(':sensorId/parameters')
  @HttpCode(HttpStatus.OK)
  async getAllSensorData(
    @Param('sensorId') sensorId: string,
  ): Promise<SensorDataEntity> {
    return this.sensorDataService.findAllSensorData(sensorId);
  }

  @Get(':zoneId')
  @HttpCode(HttpStatus.OK)
  async getRecentSensorData(
    @Param('zoneId') zoneId: string,
    @Param('sensorId') sensorId: string,
  ): Promise<SensorDataEntity> {
    return this.sensorDataService.findRecentSensorData(zoneId, sensorId);
  }

  @Post('/farms/:farmId/devices/:deviceId/sensors/:sensorId')
  @HttpCode(HttpStatus.CREATED)
  async createSensorData(
    @Body() createSensorDataDTO: CreateSensorDataDTO,
    @Param('farmId') farmId: string,
    @Param('deviceId') deviceId: string,
    @Param('sensorId') sensorId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<any> {
    if (
      createSensorDataDTO.polyhouse.zoneId &&
      createSensorDataDTO.polyhouse.nurseryId
    ) {
      throw new BadRequestException(
        'both zoneId and nurseryId cannot be present simultaneously.',
      );
    }

    const sensor = await this.sensorService.findSensorById(sensorId);
    if (!sensor || sensor.parameters.length < 1) {
      throw new BadRequestException('sensor or sensor parameter not found');
    }

    try {
      // Get all preferences for the organization
      const preferencesResult = await this.preferencesService.findAll(
        currentUser.organisationId,
      );
      const preferences: PreferenceEntity[] = Array.isArray(preferencesResult)
        ? preferencesResult
        : [];

      // Convert parameter values based on preferences
      const convertedParameters = await Promise.all(
        createSensorDataDTO.parameters.map(async (param) => {
          const preference = preferences.find(
            (p) => p.parameterId === param.parameterId,
          );

          if (preference) {
            let fromUnit = preference.userPreferredUnit;
            let toUnit = preference.defaultUnit;

            // Handle special cases
            if (fromUnit === 'Celcius') fromUnit = '°C';
            if (fromUnit === 'Percentage') fromUnit = '%';
            if (toUnit === 'Celcius') toUnit = '°C';
            if (toUnit === 'Percentage') toUnit = '%';

            // Get conversion formula
            const conversion = await this.unitConversionService.findByFromTo(
              fromUnit,
              toUnit,
            );

            if (conversion) {
              const value = Number(param.value);
              // Convert to default unit using the formula
              const result = Number(
                eval(conversion.formula.replace('value', value.toString())),
              ).toFixed(2);

              return {
                ...param,
                value: Number(result),
              };
            }
          }
          return param;
        }),
      );

      let polyZnNurId = createSensorDataDTO.polyhouse.id;
      if (createSensorDataDTO.polyhouse.zoneId) {
        polyZnNurId = createSensorDataDTO.polyhouse.zoneId;
      }
      if (createSensorDataDTO.polyhouse.nurseryId) {
        polyZnNurId = createSensorDataDTO.polyhouse.nurseryId;
      }

      createSensorDataDTO.parameters = convertedParameters;
      // Use converted parameters
      const sensorDataEntities =
        this.sensorMapper.FromCreateSensorDataToSensorDataEntities(
          farmId,
          deviceId,
          sensorId,
          polyZnNurId,
          createSensorDataDTO,
        );

      await this.sensorDataService.createSensorDataManually(
        sensorId,
        farmId,
        polyZnNurId,
        sensorDataEntities,
        createSensorDataDTO,
      );

      let vpdPossible: boolean = false;
      const tempLatestParameter: Record<string, CreateParameterDTO> = {};
      const humidityLatestParameter: Record<string, CreateParameterDTO> = {};
      let isTemp = true;
      let latestTempTime = 0;

      createSensorDataDTO.parameters.map((param) => {
        const { parameterId } = param;
        if (parameterId === TempParamId) {
          vpdPossible = true;
          if (
            !tempLatestParameter[parameterId] ||
            param.time > tempLatestParameter[parameterId].time
          ) {
            tempLatestParameter[parameterId] = {
              parameterId: parameterId,
              value: param.value,
              time: param.time,
            };

            latestTempTime = param.time;
          }
        }

        if (parameterId === HumidityParamId) {
          vpdPossible = true;
          if (
            !humidityLatestParameter[parameterId] ||
            param.time > humidityLatestParameter[parameterId].time
          ) {
            humidityLatestParameter[parameterId] = {
              parameterId: parameterId,
              value: param.value,
              time: param.time,
            };

            latestTempTime = param.time;
          }
        }
      });

      if (Object.keys(humidityLatestParameter).length > 0) {
        isTemp = false;
      }

      if (
        vpdPossible &&
        latestTempTime &&
        new Date(Number(latestTempTime) * 1000).getTime() >
          new Date(sensor.updatedDate).getTime()
      ) {
        let type: SensorLocation = SensorLocation.Outside;
        let humiditySensor: SensorEntity | undefined;
        let tempSensor: SensorEntity | undefined;

        if (!sensor.location || sensor.location == SensorLocation.Inside) {
          type = SensorLocation.Inside;
        }

        const sensors = await this.sensorService.getSensorsByZoneID(
          polyZnNurId,
        );

        for (const newSensor of sensors) {
          for (const param of newSensor.parameters) {
            if (
              isTemp &&
              type === newSensor.location &&
              param.parameterId === HumidityParamId
            ) {
              tempSensor = sensor;
              humiditySensor = newSensor;
            }

            if (
              !isTemp &&
              type === newSensor.location &&
              param.parameterId === TempParamId
            ) {
              humiditySensor = sensor;
              tempSensor = newSensor;
            }
          }
        }

        if (humiditySensor && tempSensor) {
          const humidityParam = humiditySensor.parameters.find((param) => {
            if (param.parameterId === HumidityParamId) {
              return true;
            }
          });

          const tempParam = tempSensor.parameters.find((param) => {
            if (param.parameterId === TempParamId) {
              return true;
            }
          });

          if (tempParam && humidityParam) {
            const vpd = calculateVPD(
              Number(humidityParam.currentValue),
              Number(tempParam.currentValue),
            );

            await this.sensorService.updateVPDParameter(tempSensor, {
              value: vpd,
            });
          }
        }
      }

      const sensorWithPreferences = await this.sensorService.findSensorById(
        sensorId,
      );
      if (sensorWithPreferences && preferences?.length) {
        // Convert each parameter's currentValue based on preferences
        sensorWithPreferences.parameters = await Promise.all(
          sensorWithPreferences.parameters.map(async (param) => {
            const preference = preferences.find(
              (p) => p.parameterId === param.parameterId,
            );

            if (preference && param.currentValue !== undefined) {
              let fromUnit = preference.defaultUnit;
              let toUnit = preference.userPreferredUnit;

              // Handle special cases
              if (fromUnit === 'Celcius') fromUnit = '°C';
              if (fromUnit === 'Percentage') fromUnit = '%';
              if (toUnit === 'Celcius') toUnit = '°C';
              if (toUnit === 'Percentage') toUnit = '%';

              // Get conversion formula
              const conversion = await this.unitConversionService.findByFromTo(
                fromUnit,
                toUnit,
              );

              if (conversion) {
                const value = Number(param.currentValue);
                // Convert to user preferred unit using the formula
                const result = Number(
                  eval(conversion.formula.replace('value', value.toString())),
                ).toFixed(2);

                return {
                  ...param,
                  currentValue: result,
                  unit: preference.userPreferredUnit,
                };
              }
            }
            return param;
          }),
        );
      }

      return sensorWithPreferences;
    } catch (error) {
      this.logger.Log(
        'error in sensor data operations: ',
        JSON.stringify(error),
      );

      throw error;
    }
  }
}
