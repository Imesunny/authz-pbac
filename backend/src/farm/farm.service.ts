import { WeaherForecastType } from '@external/open-weather/const';
import { OpenWeatherClient } from '@external/open-weather/open-weather.client';
import {
  CurrentWeather,
  DailyWeatherForecast,
  ThreeHourlyForecast,
} from '@external/open-weather/types';
import {
  CreateFarmEntity,
  DeviceEntity,
  FarmEntity,
  UpdateFarmEntity,
} from '@farm/entity/farm.entity';
import { FarmRepo } from '@farm/repo/farm.repo';
import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotFoundHTTPException } from '@shared/error/error';
import { DeviceService } from './device/device.service';
import { FarmMapper } from './mapper/farm.mapper';
import {
  defaultInventoriesForProd,
  defaultInventoriesForSandbox,
} from '@inventory/utils/defaultInventories';
import { InventoryService } from '@inventory/inventory.service';
import { InventoryMapper } from '@inventory/mapper/inventory.mapper';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import * as QRCode from 'qrcode';
import { SensorQRInfoResponseDTO } from '@farm/dto/farm.dto';

@Injectable()
export class FarmService {
  constructor(
    private farmRepo: FarmRepo,
    private device: DeviceService,
    private openWeatherClient: OpenWeatherClient,
    @Inject(forwardRef(() => InventoryService))
    private inventoryService: InventoryService,
    private readonly inventoryMapper: InventoryMapper,
    private readonly config: ConfigurationService,
  ) {}

  async addFarm(farm: CreateFarmEntity): Promise<FarmEntity> {
    const farmResult = await this.farmRepo.addFarm(farm);
    const device: DeviceEntity = FarmMapper.toDefaultDeviceEntity();
    await this.device.addDevice(farmResult.farmId, device);

    const defaultInventories = this.config.isProd()
      ? defaultInventoriesForProd
      : defaultInventoriesForSandbox;

    defaultInventories.forEach(async (inventory) => {
      await this.inventoryService.addInventory(
        this.inventoryMapper.toCreateInventory({
          ...inventory,
          farmId: farmResult.farmId,
          description: '',
        }),
      );
    });

    return { ...farmResult, device: device };
  }

  async getAllFarm(organisationId: string): Promise<FarmEntity[]> {
    return this.farmRepo.getAllFarm(organisationId);
  }

  async getFarms(): Promise<FarmEntity[]> {
    return this.farmRepo.getFarmsWithDevice();
  }

  async getFarm(farmId: string): Promise<FarmEntity> {
    return this.farmRepo.getFarm(farmId);
  }

  async getFarmWithoutTenant(farmId: string): Promise<FarmEntity> {
    return this.farmRepo.getFarmWithoutTenant(farmId);
  }

  async getFarmByDeviceId(deviceId: string): Promise<FarmEntity> {
    return this.farmRepo.getFarmByDeviceId(deviceId);
  }

  async getFarmByDeviceIdWithoutTenant(deviceId: string): Promise<FarmEntity> {
    return this.farmRepo.getFarmByDeviceIdWithoutTenant(deviceId);
  }

  async updateFarm(
    farmId: string,
    farm: UpdateFarmEntity,
  ): Promise<FarmEntity> {
    return this.farmRepo.updateFarm(farmId, farm);
  }

  async deleteFarm(farmId: string): Promise<void> {
    await this.farmRepo.deleteFarm(farmId);
  }

  async getFarmWeather(
    farmId: string,
    type: string,
  ): Promise<CurrentWeather | ThreeHourlyForecast | DailyWeatherForecast> {
    const farm = await this.farmRepo.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`farm with id ${farmId} not found`);
    }
    switch (type) {
      case WeaherForecastType.THREE_HOURLY:
        return this.openWeatherClient.getThreeHourlyForecast({
          lat: farm.location.lat,
          lon: farm.location.long,
        });
      case WeaherForecastType.DAILY:
        return this.openWeatherClient.getDailyForecast({
          lat: farm.location.lat,
          lon: farm.location.long,
        });
      default:
        return this.openWeatherClient.getCurrentWeather({
          lat: farm.location.lat,
          lon: farm.location.long,
        });
    }
  }

  async createDeviceQR(deviceId: string): Promise<string> {
    const farm = await this.getFarmByDeviceId(deviceId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found for device: ' + deviceId);
    }

    return await QRCode.toDataURL(
      `${this.config.app().url}v2/farms/${
        farm.farmId
      }/device/${deviceId}/qr-code`,
    );
  }

  async assignV2DeviceToFarm(deviceId: string, farmId: string) {
    return this.farmRepo.assignV2DeviceToFarm(deviceId, farmId);
  }

  async getDeviceQRInfo(deviceId: string): Promise<SensorQRInfoResponseDTO> {
    const farm = await this.getFarmByDeviceIdWithoutTenant(deviceId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found for device: ' + deviceId);
    }

    return {
      farmName: farm.name,
      farmId: farm.farmId,
      deviceId: farm.device,
      area: farm.area,
      createdDate: farm.createdDate,
      updatedDate: farm.updatedDate,
      location: farm.location,
    };
  }

  async validateIsFarmTypeOpen(polyhouseId: string): Promise<boolean> {
    try {
      const farm = await this.farmRepo.getFarmByPolyhouseId(polyhouseId);

      if (!farm) {
        throw new NotFoundException(
          `Farm not found for polyhouse: ${polyhouseId}`,
        );
      }

      // Check if farmType exists and is OPEN
      if (!farm.farmType) {
        return false;
      }

      if (farm.farmType === 'OPEN') {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Farm validation failed:', error.message);
      throw error;
    }
  }
}
