/* eslint-disable */
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DeviceV2Repo } from '@farm/device/repo/device.v2.repo';
import { BadRequestHTTPException, NotFoundHTTPException } from '@error/error';
import { FarmService } from '@farm/farm.service';
import { OrganisationService } from '@organisation/organisation.service';
import { RequestContext } from '@shared/context/context.request';
import { SensorService } from '@sensor/sensor.service';
import { getMongoID, newMongoID } from '@database/mng-utils';
import {
  SkuParams,
  WaterFlowMeterParams,
  WaterPressureSensorParams,
  WeatherStationParams,
} from '@farm/utils/const';
import { generateUniqueId } from '@shared/utils/utils';
import { QRService } from '@farm/device/qr.code.service';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { BundleRepo } from '@farm/device/repo/device.bundle.repo';
import {
  CreateDeviceV2Entity,
  DeviceV2Entity,
  NetworkDeviceEntity,
  UpdateDeviceV2Entity,
} from '@farm/entity/device.v2.entity';
import {
  AssignFarmToDeviceDTO,
  CreateDevicesBundleDTO,
  DeviceType,
  NetworkDeviceStatus,
} from '@farm/dto/device.v2.dto';
import { SensorRepository } from '@sensor/repo/sensor.repo';
import { DeviceMapper } from '@farm/mapper/device.v2.mapper';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { RuleService } from 'rule/rule.service';
import { ChirpStackServiceV2 } from '@shared/chirp-stack/chirp.stack.client.v2';
import { PreferencesService } from 'preferences/preferences.service';
import { UnitConversionService } from 'preferences/unit-conversion/unit-conversion.service';
import { UniversalUnitConverter } from '@shared/utils/universal-unit-converter';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';

@Injectable()
export class DeviceV2Service {
  constructor(
    private readonly deviceV2Repo: DeviceV2Repo,
    @Inject(forwardRef(() => FarmService))
    private readonly farmService: FarmService,
    private readonly orgService: OrganisationService,
    protected readonly requestContext: RequestContext,
    @Inject(forwardRef(() => SensorService))
    private readonly sensorService: SensorService,
    private readonly qrCode: QRService,
    private readonly bundleRepo: BundleRepo,
    private readonly chirp: ChirpStackService,
    private readonly chirpV2: ChirpStackServiceV2,
    private readonly ruleService: RuleService,
    private readonly sensorRepository: SensorRepository,
    // Add these new dependencies
    private readonly preferencesService: PreferencesService,
    private readonly unitConversionService: UnitConversionService,
    private readonly universalUnitConverter: UniversalUnitConverter,
  ) {}

  async createDevice(
    entity: CreateDeviceV2Entity,
    activationKey: string,
  ): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.insertDevice(entity);
    const organisationId = device?.organisationId;
    if (!organisationId) {
      throw BadRequestHTTPException(
        'organisationId is required' + organisationId,
      );
    }
    const org = await this.orgService.getOrganisation(device.organisationId);
    if (!org) {
      throw NotFoundHTTPException(
        'organisation not found with id: ' + organisationId,
      );
    }
    // await this.chirp.createDeviceInOrganization(
    //   device,
    //   org.chirpStackId,
    //   activationKey,
    // );
    const devType: DeviceType = entity.type;

    const sensors: SensorEntity[] = getSensorForDeviceSku(
      device.organisationId,
      device.id,
      device.version,
      entity.skus,
      entity.type,
    );

    if (sensors.length < 1 && entity.type !== DeviceType.ROUTER) {
      throw BadRequestHTTPException(
        entity.type + ' device skus are not available for sensor creation',
      );
    }

    if (devType !== DeviceType.ROUTER)
      await this.sensorService.createSensorsForDeviceV2(sensors);

    return device;
  }

  async getDevice(deviceId: string, include?: string): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.getDevice(deviceId);
    if (!device) {
      throw NotFoundHTTPException('device not found');
    }
    const ChirpStackDevice = await this.chirp.getDevice(
      device.networkDevice?.devEUI as string,
    );
    device.networkDevice.lastSeenAt = ChirpStackDevice.lastSeenAt as string;

    if (device.type === DeviceType.ROUTER) {
      device.networkDevice = {
        ...device.networkDevice,
        status: NetworkDeviceStatus.ONLINE,
      };
    }

    if (include === 'sensors') {
      const sensors = await this.sensorRepository.findSensorsByDeviceId(
        deviceId,
      );

      const preferencesResult = await this.preferencesService.findAll(
        device.organisationId,
      );
      const preferences = Array.isArray(preferencesResult)
        ? preferencesResult
        : [];

      const processedSensors = await Promise.all(
        sensors.map((sensor) =>
          SensorMapper.toSensorResponse(
            sensor,
            null,
            device.organisationId,
            preferences,
            this.unitConversionService,
            this.universalUnitConverter,
          ),
        ),
      );

      device.networkDevice = {
        ...device.networkDevice,
      };

      return DeviceMapper.toDeviceV2DeviceDTO(device, processedSensors);
    }

    return DeviceMapper.toDeviceV2DeviceDTO(device);
  }

  async getOnlineDevices() {
    const devices = await this.deviceV2Repo.getOnlineDevices();

    return devices;
  }
  async updateDevice(
    deviceId: string,
    entity: UpdateDeviceV2Entity,
  ): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.getDevice(deviceId);

    if (!device) {
      throw NotFoundHTTPException('device not found');
    }

    return await this.deviceV2Repo.updateDevice(deviceId, entity);
  }

  async updateDeviceStatus(
    deviceId: string,
    status: NetworkDeviceStatus,
  ): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.getDevice(deviceId);

    if (!device) {
      throw NotFoundHTTPException('device not found');
    }

    const res = await this.deviceV2Repo.updateDeviceStatus(deviceId, status);

    return res;
  }

  async updateDeviceNetworkDetails(
    deviceId: string,
    entity: NetworkDeviceEntity,
  ) {
    return await this.deviceV2Repo.updateDeviceNetworkDetails(deviceId, entity);
  }

  async getDeviceByDevEUI(deviceDevEUI: string): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.getDeviceByDevEUI(deviceDevEUI);

    // if (!device) {
    //   throw NotFoundHTTPException('device not found');
    // }

    return device;
  }

  async getDevices(): Promise<DeviceV2Entity[]> {
    return this.deviceV2Repo.getDevices();
  }

  async getDevicesByFarmId(farmId: string): Promise<DeviceV2Entity[]> {
    const devices = await this.deviceV2Repo.getOrgDevices(farmId);

    for (const device of devices) {
      if (!device.networkDevice.devEUI) continue;
      const ChirpStackDevice = await this.chirp.getDevice(
        device.networkDevice.devEUI,
      );
      device.networkDevice.lastSeenAt = ChirpStackDevice.lastSeenAt as string;

      if (!device) {
        throw NotFoundHTTPException('device not found');
      }
    }

    const farm = await this.farmService.getFarm(farmId);

    const flatZones: Record<
      string,
      { name: string; type: string; polyhouseId: string }
    > = {};

    for (const polyhouse of farm.polyhouses) {
      flatZones[polyhouse.polyhouseId] = {
        name: polyhouse.name,
        type: 'POLYHOUSE',
        polyhouseId: polyhouse.polyhouseId,
      };

      if (polyhouse.zones) {
        for (const zone of polyhouse.zones) {
          flatZones[zone.zoneId] = {
            name: zone.name,
            type: 'ZONE',
            polyhouseId: polyhouse.polyhouseId,
          };
        }
      }

      if (polyhouse.nurseries) {
        for (const nursery of polyhouse.nurseries) {
          flatZones[nursery.nurseryId] = {
            name: nursery.name,
            type: 'NURSERY',
            polyhouseId: polyhouse.polyhouseId,
          };
        }
      }
    }

    flatZones[farmId] = {
      name: farm.name,
      type: 'FARM',
      polyhouseId: '',
    };

    for (const device of devices) {
      // device.networkDevice.status = NetworkDeviceStatus.ONLINE;
      const zone =
        flatZones[device.location?.zoneId ? device.location.zoneId : ''];
      device.zone = {
        name: zone?.name ? zone?.name : '',
        zoneId: device.location?.zoneId ? device.location?.zoneId : '',
        type: zone?.type ? zone?.type : '',
        polyhouseId: zone?.polyhouseId ? zone.polyhouseId : '',
      };
    }

    return devices;
  }

  async getDeviceById(id: string): Promise<CreateDevicesBundleDTO> {
    return await this.bundleRepo.getById(id);
  }

  async getDevicesByIds(
    devicesBundleDTO: CreateDevicesBundleDTO,
  ): Promise<any> {
    const devices = await this.getDeviceByIds(devicesBundleDTO.deviceIds);

    if (devices.length !== devicesBundleDTO.deviceIds.length) {
      throw BadRequestHTTPException('one of the device not found');
    }

    const device = await this.bundleRepo.insertDevicesBundle({
      deviceIds: devicesBundleDTO.deviceIds,
      customerId: devicesBundleDTO.customerId,
      skus: devicesBundleDTO.skus ? devicesBundleDTO.skus : [],
    });

    const qr = await this.qrCode.generateQRCode({
      bundleId: device.id,
      deviceIds: device.deviceIds,
      customerId: 'customer-id-will-here',
    });

    return {
      qr: qr.qrCode,
    };
  }

  async getBundleDevices(id: string): Promise<any> {
    return await this.bundleRepo.getBundle(id);
  }

  async getDeviceByIds(deviceIds: string[]): Promise<DeviceV2Entity[]> {
    return this.deviceV2Repo.getDevicesByIds(deviceIds);
  }

  async assignDeviceToFarm(
    deviceId: string,
    dto: AssignFarmToDeviceDTO,
  ): Promise<DeviceV2Entity> {
    let device = await this.deviceV2Repo.getDevice(deviceId);
    if (!device) {
      throw NotFoundHTTPException('device not found with id: ' + deviceId);
    }

    const farm = await this.farmService.getFarmWithoutTenant(dto.farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + dto.farmId);
    }

    device = await this.deviceV2Repo.assignFarmToDevice(deviceId, dto);

    await this.ruleService.createDefaultDeviceDownRule(device);
    let isDevInFarm = false;

    for (const devId of farm.deviceIds) {
      if (deviceId === devId) {
        isDevInFarm = true;
      }
    }

    if (!isDevInFarm) {
      await this.assignV2DeviceToFarm(deviceId, dto.farmId);
    }

    return device;
  }

  async setZoneToDevice(
    deviceId: string,
    dto: AssignFarmToDeviceDTO,
  ): Promise<DeviceV2Entity> {
    const device = await this.deviceV2Repo.getDevice(deviceId);
    if (!device) {
      throw NotFoundHTTPException('device not found with id: ' + deviceId);
    }

    const farm = await this.farmService.getFarmWithoutTenant(dto.farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + dto.farmId);
    }

    const foundPolyHouse = farm.polyhouses.find((polyhouse) => {
      return polyhouse.polyhouseId === dto.polyhouseId;
    });

    if (!foundPolyHouse) {
      throw NotFoundHTTPException(
        'polyhouse not found with id: ' + dto.polyhouseId,
      );
    }

    if (dto.zoneId) {
      const zoneIds = [];

      for (const polyhouse of farm.polyhouses) {
        for (const zone of polyhouse.zones) {
          zoneIds.push(zone.zoneId);
        }
      }

      if (!zoneIds.includes(dto.zoneId)) {
        throw NotFoundHTTPException('zone not found with id: ' + dto.zoneId);
      }
    }

    let zoneId = dto.polyhouseId;
    if (dto.zoneId) {
      zoneId = dto.zoneId;
    }

    const sensors = await this.sensorService.findSensorsByDeviceId(deviceId);
    await this.deviceV2Repo.assignZoneToDevice(deviceId, zoneId);

    for (const sensor of sensors) {
      await this.sensorService.UpdateSensorByDeviceId(sensor.deviceId, {
        zoneId: zoneId,
      });
    }

    return device;
  }

  async assignV2DeviceToFarm(deviceId: string, farmId: string) {
    return this.farmService.assignV2DeviceToFarm(deviceId, farmId);
  }
}

function getSensorForDeviceSku(
  organisationId: string,
  deviceId: string,
  deviceVersion: string,
  skus: string[],
  type: DeviceType,
): SensorEntity[] {
  const sensors: SensorEntity[] = [];

  if (type === DeviceType.CONTROLLER_DOSING_UNIT) {
    for (const sku of skus) {
      const params = SkuParams[type][sku];

      if (!params) {
        continue;
      }

      sensors.push({
        id: getMongoID(newMongoID()),
        deviceId: deviceId,
        sensorId: generateUniqueId('sn'),
        sensorComponent: sku,
        version: 'V1',
        iotDeviceVersion: deviceVersion,
        provider: '',
        category: '',
        zoneId: '',
        parameters: params,
        isManual: false,
        updatedDate: new Date(),
        createdDate: new Date(),
        organisationId: organisationId,
        createdBy: '',
        updatedBy: '',
      });
    }
  }

  if (type === DeviceType.CLIMATE_SOIL_NODE) {
    for (const sku of skus) {
      const params = SkuParams[type][sku];

      if (!params) {
        continue;
      }

      sensors.push({
        id: getMongoID(newMongoID()),
        deviceId: deviceId,
        sensorId: generateUniqueId('sn'),
        sensorComponent: sku === 'SOIL_SENSOR_1' ? 'SOIL_SENSOR_1' : 'CLIMATE',
        version: 'V1',
        iotDeviceVersion: deviceVersion,
        provider: '',
        category: '',
        zoneId: '',
        parameters: SkuParams[type][sku],
        isManual: false,
        updatedDate: new Date(),
        createdDate: new Date(),
        organisationId: organisationId,
        createdBy: '',
        updatedBy: '',
      });
    }
  }

  if (type === DeviceType.WEATHER_STATION) {
    sensors.push({
      id: getMongoID(newMongoID()),
      deviceId: deviceId,
      sensorId: generateUniqueId('sn'),
      sensorComponent: 'WEATHER_STATION',
      version: 'V1',
      iotDeviceVersion: deviceVersion,
      provider: '',
      category: '',
      zoneId: '',
      parameters: WeatherStationParams,
      isManual: false,
      updatedDate: new Date(),
      createdDate: new Date(),
      organisationId: organisationId,
      createdBy: '',
      updatedBy: '',
    });
  }
  if (type === DeviceType.WATER_FLOW_METER) {
    sensors.push({
      id: getMongoID(newMongoID()),
      deviceId: deviceId,
      sensorId: generateUniqueId('sn'),
      sensorComponent: 'WATER_FLOW_SENSOR',
      version: 'V1',
      iotDeviceVersion: deviceVersion,
      provider: '',
      category: '',
      zoneId: '',
      parameters: WaterFlowMeterParams,
      isManual: false,
      updatedDate: new Date(),
      createdDate: new Date(),
      organisationId: organisationId,
      createdBy: '',
      updatedBy: '',
    });
  }
  if (type === DeviceType.WATER_PRESSURE_SENSOR) {
    sensors.push({
      id: getMongoID(newMongoID()),
      deviceId: deviceId,
      sensorId: generateUniqueId('sn'),
      sensorComponent: 'WATER_PRESSURE_SENSOR',
      version: 'V1',
      iotDeviceVersion: deviceVersion,
      provider: '',
      category: '',
      zoneId: '',
      parameters: WaterPressureSensorParams,
      isManual: false,
      updatedDate: new Date(),
      createdDate: new Date(),
      organisationId: organisationId,
      createdBy: '',
      updatedBy: '',
    });
  }
  return sensors;
}
