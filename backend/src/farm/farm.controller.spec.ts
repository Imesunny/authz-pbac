import { Test, TestingModule } from '@nestjs/testing';
import { FarmController } from './farm.controller';
import { FarmService } from './farm.service';
import { FarmRepo } from './repo/farm.repo';
import { DeviceService } from './device/device.service';
import { PolyhouseService } from './polyhouse/polyhouse.service';
import { SensorService } from '@sensor/sensor.service';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';
import { PrismaService } from '@shared/database/prisma.service';
import { PrismaRepository } from '@shared/database/prisma.repository';
import { Deviceepository } from './repo/device.repo';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { EventEmitter2 } from 'eventemitter2';
import { PolyhouseRepository } from './repo/polyhouse.repo';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { FindOneQueryBuild } from '@shared/database/prisma.find.builder';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { S3Service } from '@shared/aws/s3.service';
import { FileService } from '@sensor/file.service';
import { SensorDataService } from '@sensor/sensor-data/sensor-data.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { SensorRepository } from '@sensor/repo/sensor.repo';
import { RequestContext } from '@shared/context/context.request';
import { SensorDataRepository } from '@sensor/repo/sensor-data.repo';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { QueryBuilder } from '@shared/database/prisma.query';
import { ClsModule } from 'nestjs-cls';
import { NotFoundException } from '@nestjs/common';
import { FarmMetricsDto } from './dto/farm.dto';
import { OpenWeatherClient } from '@external/open-weather/open-weather.client';
import { HttpModule } from '@nestjs/axios';
import * as fs from 'fs';
import * as yaml from 'yaml';
import * as path from 'path';
import { WeaherForecastType } from '@external/open-weather/const';

const configFilePath = path.join(
  __dirname,
  '..',
  '..',
  'config',
  'config.local.yaml',
);
const config = yaml.parse(fs.readFileSync(configFilePath, 'utf8'));

describe('FarmController', () => {
  let controller: FarmController;
  let farmService: FarmService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ClsModule.forRoot(),
        HttpModule,
        ConfigModule.forRoot({
          load: [() => config],
        }),
      ],
      controllers: [FarmController],
      providers: [
        FarmService,
        FarmRepo,
        DeviceService,
        PolyhouseService,
        PolyhouseRepository,
        SensorService,
        SensorMapper,
        PrismaService,
        PrismaRepository,
        Deviceepository,
        PrismaQueryExecute,
        FindOneQueryBuild,
        ParameterRepository,
        S3Service,
        FileService,
        SensorDataService,
        ConfigurationService,
        SensorRepository,
        RequestContext,
        SensorDataRepository,
        QueryBuilder,
        OpenWeatherClient,
        ConfigService,
        {
          provide: CACHE_MANAGER,
          useValue: {
            get: jest.fn(), // Mock get method
            set: jest.fn(), // Mock set method
          },
        },
        {
          provide: EventEmitter2,
          useValue: {
            emit: jest.fn(), // Mock emit method
          },
        },
      ],
    }).compile();

    controller = module.get<FarmController>(FarmController);
    farmService = module.get<FarmService>(FarmService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return farm metrics for a valid farmId', async () => {
    const farmId = 'valid-farm-id';
    const mockFarmMetrics: FarmMetricsDto = {
      totalPolyhouses: 5,
      totalReservoirs: 2,
      totalNurseries: 3,
      totalZones: 8,
    };

    jest
      .spyOn(farmService, 'getFarmMetrics')
      .mockResolvedValue(mockFarmMetrics);

    const result = await controller.getFarmMetrics(farmId);
    expect(result).toEqual(mockFarmMetrics);
    expect(farmService.getFarmMetrics).toHaveBeenCalledWith(farmId);
  });

  it('should handle missing farmId', async () => {
    const farmId = '';
    await expect(controller.getFarmMetrics(farmId)).rejects.toThrow();
  });

  it('should throw NotFoundException if farm metrics are not found', async () => {
    const farmId = 'non-existent-farm-id';
    jest
      .spyOn(farmService, 'getFarmMetrics')
      .mockRejectedValue(new NotFoundException());

    await expect(controller.getFarmMetrics(farmId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should handle errors from the service', async () => {
    const farmId = 'valid-farm-id';
    const error = new Error('Something went wrong');
    jest.spyOn(farmService, 'getFarmMetrics').mockRejectedValue(error);

    await expect(controller.getFarmMetrics(farmId)).rejects.toThrowError(error);
  });

  it('should give error on invalid farmId', async () => {
    await expect(
      controller.getFarmWeather('invalid-farm-id', 'current'),
    ).rejects.toThrow('farm with id invalid-farm-id not found');
  });

  it('should give current weather for a valid farmId', async () => {
    const farmId = 'fm562a4b13';
    const type = WeaherForecastType.CURRENT;
    const result = await controller.getFarmWeather(farmId, type);
    expect(typeof result).toBe('object');
    expect(result).toHaveProperty('weather');
  });

  it('should give three hourly forecast for a valid farmId', async () => {
    const farmId = 'fm562a4b13';
    const type = WeaherForecastType.THREE_HOURLY;
    const result = await controller.getFarmWeather(farmId, type);
    expect(typeof result).toBe('object');
    expect(result).toHaveProperty('list');
  });

  it('should give daily forecast for a valid farmId', async () => {
    const farmId = 'fm562a4b13';
    const type = WeaherForecastType.DAILY;
    const result = await controller.getFarmWeather(farmId, type);
    expect(typeof result).toBe('object');
    expect(result).toHaveProperty('daily');
  });
});
