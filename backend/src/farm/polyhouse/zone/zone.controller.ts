import {
  Controller,
  Post,
  Put,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Body,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ZoneService } from '@farm/polyhouse/zone/zone.service';
import { CreateZoneDto, UpdateZoneDto } from '@farm/dto/farm.dto';
import { FarmEntity, ZoneEntity } from '@farm/entity/farm.entity';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { InstanceService } from '@workflow/instance/instance.service';
import { ControlService } from '@farm/device/control.service';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { FarmService } from '@farm/farm.service';
import { PolyhouseService } from '../polyhouse.service';
import {
  createFieldError,
  FieldLevelException,
} from '@shared/exceptions/field-level.exception';

@Controller('farms/:farmId/polyhouses/:polyhouseId')
export class ZoneController {
  constructor(
    private readonly zoneService: ZoneService,
    private readonly instanceService: InstanceService,
    private readonly controlService: ControlService,
    private readonly farmService: FarmService,
    private readonly polyhouseService: PolyhouseService,
  ) {}

  @Post('zones')
  @HttpCode(HttpStatus.CREATED)
  async addZone(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Body() zone: CreateZoneDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ZoneEntity> {
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    const polyhouse = await this.polyhouseService.getPolyhouse(
      farmId,
      polyhouseId,
    );

    if (!polyhouse) {
      throw new NotFoundException(
        `${
          farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
        } not found with id: ${polyhouseId}`,
      );
    }

    if (
      zone?.area &&
      polyhouse.polyhouseArea &&
      zone?.area > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `zone area (${zone.area}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    let totalZoneArea = 0;
    polyhouse.zones.forEach((z) => {
      if (z?.area) {
        totalZoneArea += z.area;
      }
    });

    polyhouse.nurseries.forEach((nursery) => {
      if (nursery?.area) {
        totalZoneArea += nursery.area;
      }
    });
    if (zone?.area) {
      totalZoneArea += zone.area;
    }

    if (
      zone?.area &&
      polyhouse?.polyhouseArea &&
      totalZoneArea > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `total area(zones + nursery) (${totalZoneArea}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    if (
      zone?.area &&
      zone?.growingArea?.area &&
      zone.area < zone.growingArea.area
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_ZONE_GROWING_AREA`,
          `growing area (${zone.growingArea.area}) can not be more that zone area (${zone.area})`,
          'growingArea.area',
          'error',
        ),
      ]);
    }

    if (zone?.area && zone?.area > farm.area) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `zone area (${zone.area}) cannot be greater than farm area (${farm.area})`,
          'area',
          'error',
        ),
      ]);
    }

    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );
    const zones = await this.zoneService.addZone(
      farmId,
      polyhouseId,
      FarmMapper.toZoneEntity(zone, currentUser.idUser),
    );
    return FarmMapper.toZoneEntityDto([zones], instances, polyhouseId)[0];
  }

  @Put('zones/:zoneId')
  @HttpCode(HttpStatus.OK)
  async updateZone(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('zoneId') zoneId: string,
    @Body() zone: UpdateZoneDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ZoneEntity> {
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    const polyhouse = await this.polyhouseService.getPolyhouse(
      farmId,
      polyhouseId,
    );

    if (!polyhouse) {
      throw new NotFoundException(
        `polyhouse not found with id: ${polyhouseId}`,
      );
    }

    const currentZone = polyhouse.zones?.find((zone) => zone.zoneId === zoneId);
    if (!currentZone) {
      throw new NotFoundException(`zone not found with id: ${zoneId}`);
    }

    const workflowInstances = await this.instanceService.getAllWorkflowInstance(
      polyhouseId,
    );

    for (const instance of workflowInstances) {
      if (instance.status === 'RUNNING') {
        for (const step of instance.workflowInstanceSteps || []) {
          if (step.zones?.some((zone) => zone.zoneId === zoneId)) {
            throw new BadRequestException(
              'Cannot update zone while a life cycle is running',
            );
          }
        }
      }
    }

    if (
      zone?.area &&
      zone?.growingArea?.area &&
      zone.area < zone.growingArea.area
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_ZONE_GROWING_AREA`,
          `growing area (${zone.growingArea.area}) can not be more that zone area (${zone.area})`,
          'growingArea.area',
          'error',
        ),
      ]);
    } else if (
      !zone?.area &&
      zone?.growingArea?.area &&
      currentZone.area < zone.growingArea.area
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_ZONE_GROWING_AREA`,
          `growing area (${zone.growingArea.area}) can not be more that zone area (${currentZone.area})`,
          'growingArea.area',
          'error',
        ),
      ]);
    }

    if (
      zone?.area &&
      polyhouse.polyhouseArea &&
      zone?.area > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `zone area (${zone.area}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    let totalZoneArea = 0;
    polyhouse.zones.forEach((z) => {
      if (z.zoneId !== zoneId && z?.area) {
        totalZoneArea += z.area;
      } else if (z.zoneId === zoneId && zone.area) {
        totalZoneArea += zone.area;
      } else {
        totalZoneArea += currentZone.area || 0;
      }
    });

    polyhouse.nurseries.forEach((nursery) => {
      if (nursery?.area) {
        totalZoneArea += nursery.area;
      }
    });

    if (
      zone?.area &&
      polyhouse?.polyhouseArea &&
      totalZoneArea > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `total area(zones + nursery) (${totalZoneArea}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    if (zone?.area && zone?.area > farm.area) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_ZONE_AREA`,
          `zone area (${zone.area}) cannot be greater than farm area (${farm.area})`,
          'area',
          'error',
        ),
      ]);
    }
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );
    const zones = await this.zoneService.updateZone(
      farmId,
      polyhouseId,
      zoneId,
      FarmMapper.toUpdateZone(zone, currentUser.idUser),
    );
    const result = FarmMapper.toZoneEntityDto(
      [zones],
      instances,
      polyhouseId,
    )[0];

    //  const result = FarmMapper.toZoneEntityDto(
    //    [zones],
    //    instances,
    //    polyhouseId,
    //  )[0];

    const controls = await this.controlService.getControlsByArea(
      result.zoneId,
      'ZONE',
    );
    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);

    return result;
  }

  @Get('zones')
  @HttpCode(HttpStatus.OK)
  async getZones(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<ZoneEntity[]> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const zones = await this.zoneService.getZones(farmId, polyhouseId);
    return FarmMapper.toZoneEntityDto(zones, instances, polyhouseId);
  }

  @Get('zones/:zoneId')
  @HttpCode(HttpStatus.OK)
  async getZone(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('zoneId') zoneId: string,
  ): Promise<ZoneEntity> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );
    const zones = await this.zoneService.getZone(farmId, polyhouseId, zoneId);
    const result = FarmMapper.toZoneEntityDto(
      [zones],
      instances,
      polyhouseId,
    )[0];

    const controls = await this.controlService.getControlsByArea(
      result.zoneId,
      'ZONE',
    );
    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);

    return result;
  }

  @Delete('zones/:zoneId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteZone(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('zoneId') zoneId: string,
  ): Promise<void> {
    this.zoneService.deleteZone(farmId, polyhouseId, zoneId);
  }
}
