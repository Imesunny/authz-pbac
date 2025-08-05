import {
  Controller,
  Body,
  Get,
  Post,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Query,
} from '@nestjs/common';
import { FarmService } from '@farm/farm.service';
import {
  CreateFarmDto,
  FarmResponseDto,
  SensorCreateQRResponseDTO,
  UpdateFarmDto,
} from '@farm/dto/farm.dto';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  CurrentWeather,
  DailyWeatherForecast,
  ThreeHourlyForecast,
} from '@external/open-weather/types';
import { InstanceService } from '@workflow/instance/instance.service';

@Controller('farms')
export class FarmController {
  constructor(
    private readonly farmService: FarmService,
    private readonly instanceService: InstanceService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addFarm(
    @Body() farm: CreateFarmDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<FarmResponseDto> {
    const farmEntity = await this.farmService.addFarm(
      FarmMapper.toCreateFarm(farm, currentUser),
    );
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmEntity.farmId,
    );

    return FarmMapper.toFarmResponse({
      ...farmEntity,
      polyhouses: FarmMapper.toPolyhouseDto(farmEntity.polyhouses, instances),
    });
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllFarm(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<FarmResponseDto[]> {
    const farms = await this.farmService.getAllFarm(currentUser.organisationId);
    const instances =
      await this.instanceService.getAllWorkflowInstanceByOrganisationId(
        currentUser.organisationId,
      );

    const farmEntity = farms.map((farm) => {
      return {
        ...farm,
        polyhouses: FarmMapper.toPolyhouseDto(
          farm.polyhouses,
          instances.filter((instance) => instance.farmId === farm.farmId),
        ),
      };
    });

    return farmEntity.map((farm) => FarmMapper.toFarmResponse(farm));
  }
  @Get(':farmId/weather/')
  @HttpCode(HttpStatus.OK)
  async getFarmWeather(
    @Param('farmId') farmId: string,
    @Query('type') type: string,
  ): Promise<CurrentWeather | ThreeHourlyForecast | DailyWeatherForecast> {
    return this.farmService.getFarmWeather(farmId, type);
  }

  @Get(':farmId')
  @HttpCode(HttpStatus.OK)
  async getOneFarm(@Param('farmId') farmId: string): Promise<FarmResponseDto> {
    const farm = await this.farmService.getFarm(farmId);
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    return FarmMapper.toFarmResponse({
      ...farm,
      polyhouses: FarmMapper.toPolyhouseDto(farm.polyhouses, instances),
    });
  }

  @Put(':farmId')
  @HttpCode(HttpStatus.OK)
  async updateFarm(
    @Param('farmId') farmId: string,
    @Body() reqBody: UpdateFarmDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<FarmResponseDto> {
    const farm = await this.farmService.updateFarm(
      farmId,
      FarmMapper.toUpdateFarm(reqBody, currentUser),
    );
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    return FarmMapper.toFarmResponse({
      ...farm,
      polyhouses: FarmMapper.toPolyhouseDto(farm.polyhouses, instances),
    });
  }

  @Delete(':farmId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteFarm(@Param() farmId: string): Promise<void> {
    this.farmService.deleteFarm(farmId);
  }

  @Post(':farmId/device/:deviceId/qr-code')
  @HttpCode(HttpStatus.OK)
  async createDeviceQR(
    @Param('deviceId') deviceId: string,
  ): Promise<SensorCreateQRResponseDTO> {
    const base64Qr = await this.farmService.createDeviceQR(deviceId);

    return {
      base64URL: base64Qr,
      deviceId: deviceId,
    };
  }
}
