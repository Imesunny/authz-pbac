import { Test, TestingModule } from '@nestjs/testing';
import { SensorService } from '@sensor/sensor.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaDBModule } from '@database/prisma-db.module';
import { SensorModule } from '@sensor/sensor.module';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { S3Service } from '@shared/aws/s3.service';
import { FileService } from '@sensor/file.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { DeviceService } from '@farm/device/device.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { Deviceepository } from '@farm/repo/device.repo';
import { Parameter } from '@sensor/dto/sensor.dto';
import { NotFoundException } from '@nestjs/common';
import { SensorDataService } from '@sensor/sensor-data/sensor-data.service';
import { SensorDataRepository } from '@sensor/repo/sensor-data.repo';

describe('SensorService', () => {
  let service: SensorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaDBModule, SensorModule],
      providers: [
        SensorService,
        SensorDataService,
        SensorDataRepository,
        Deviceepository,
        PrismaRepository,
        ParameterRepository,
        EventEmitter2,
        S3Service,
        FileService,
        ConfigurationService,
        DeviceService,
        {
          provide: CACHE_MANAGER,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<SensorService>(SensorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('GetIOTJSONFilePath', () => {
    it('get current IOT JSON file path', async () => {
      const filePath = await service.getCurrentSensorDataFilePath();

      expect(filePath.length).toBeGreaterThan(4);
    });
  });

  describe('UpdateSensorParameters', () => {
    it('update sensor parameters', async () => {
      const sensorId = 'sn0ae1ddfc';
      const sensorParameters: Parameter[] = [
        {
          parameterId: 'PMIRR1A2B3Q',
          value: 2,
        },
      ];
      const resp = await service.updateSensorParameter(
        sensorId,
        sensorParameters,
      );

      expect(resp).toBeDefined();
      expect(resp).toHaveProperty('id');
      expect(resp).toHaveProperty('sensorId');
    });

    it('update sensor parameters with invalid sensor id', async () => {
      const sensorId = 'sn0ae1dklo';
      const sensorParameters: Parameter[] = [
        {
          parameterId: 'PMIRR1A2B3Q',
          value: 2,
        },
      ];

      const resp = service.updateSensorParameter(sensorId, sensorParameters);

      await expect(resp).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
