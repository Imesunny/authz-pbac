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
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { NurseryService } from '@farm/polyhouse/nursery/nursery.service';
import { CreateNurseryDto, UpdateNurseryDto } from '@farm/dto/farm.dto';
import { FarmEntity, NurseryEntity } from '@farm/entity/farm.entity';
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

@Controller('farms/:farmId/polyhouses/:polyhouseId/nurseries')
export class NurseryController {
  constructor(
    private readonly nurseryService: NurseryService,
    private readonly instanceService: InstanceService,
    private readonly farmService: FarmService,
    private readonly controlService: ControlService,
    private readonly polyhouseService: PolyhouseService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addNursery(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Body() nursery: CreateNurseryDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<NurseryEntity> {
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
      nursery?.area &&
      polyhouse.polyhouseArea &&
      nursery?.area > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_NURSERY_AREA`,
          `nursery area (${nursery.area}) cannot be greater than ${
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

    polyhouse.nurseries.forEach((nur) => {
      if (nur?.area) {
        totalZoneArea += nur.area;
      }
    });
    if (nursery?.area) {
      totalZoneArea += nursery.area;
    }

    if (
      nursery?.area &&
      polyhouse?.polyhouseArea &&
      totalZoneArea > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_NURSERY_AREA`,
          `total area(zones + nursery) (${totalZoneArea}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    if (
      nursery?.area &&
      nursery?.germinationArea &&
      nursery.area < nursery.germinationArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_NURSERY_GROWING_AREA`,
          `germination area (${nursery.germinationArea}) can not be more that nursery area (${nursery.area})`,
          'germinationArea',
          'error',
        ),
      ]);
    }

    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const nurseries = await this.nurseryService.addNursery(
      farmId,
      polyhouseId,
      FarmMapper.toNurseryEntity(nursery, currentUser.idUser),
    );
    return FarmMapper.toNurseryEntityDto(
      [nurseries],
      instances,
      polyhouseId,
    )[0];
  }

  @Put(':nurseryId')
  @HttpCode(HttpStatus.OK)
  async updateNursery(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('nurseryId') nurseryId: string,
    @Body() nursery: UpdateNurseryDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<NurseryEntity> {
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

    const currentNursery = polyhouse.nurseries?.find(
      (nursery) => nursery.nurseryId === nurseryId,
    );
    if (!currentNursery) {
      throw new NotFoundException(`nursery not found with id: ${nurseryId}`);
    }

    if (
      nursery?.area &&
      polyhouse.polyhouseArea &&
      nursery?.area > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_NURSERY_AREA`,
          `nursery area (${nursery.area}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    const workflowInstances = await this.instanceService.getAllWorkflowInstance(
      polyhouseId,
    );

    for (const instance of workflowInstances) {
      if (instance.status === 'RUNNING') {
        for (const step of instance.workflowInstanceSteps || []) {
          if (
            step.nurseries?.some((nursery) => nursery.nurseryId === nurseryId)
          ) {
            throw new BadRequestException(
              'Cannot update nursery while a life cycle is running',
            );
          }
        }
      }
    }
    let totalZoneArea = 0;
    polyhouse.zones.forEach((z) => {
      if (z?.area) {
        totalZoneArea += z.area;
      }
    });

    polyhouse.nurseries.forEach((nur) => {
      if (nur.nurseryId !== nurseryId && nur?.area) {
        totalZoneArea += nur.area;
      } else if (nur.nurseryId === nurseryId && nursery.area) {
        totalZoneArea += nursery.area;
      } else {
        totalZoneArea += currentNursery.area || 0;
      }
    });

    if (
      nursery?.area &&
      polyhouse?.polyhouseArea &&
      totalZoneArea > polyhouse?.polyhouseArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_NURSERY_AREA`,
          `total area(zones + nursery) (${totalZoneArea}) cannot be greater than ${
            farm?.farmType && farm.farmType === 'OPEN' ? 'plot' : 'polyhouse'
          } area (${polyhouse.polyhouseArea})`,
          'area',
          'error',
        ),
      ]);
    }

    if (
      nursery?.area &&
      nursery?.germinationArea &&
      nursery.area < nursery.germinationArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_NURSERY_GROWING_AREA`,
          `germination area (${nursery.germinationArea}) can not be more that nursery area (${nursery.area})`,
          'germinationArea',
          'error',
        ),
      ]);
    } else if (
      !nursery?.area &&
      nursery?.germinationArea &&
      currentNursery.area < nursery.germinationArea
    ) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_NURSERY_GROWING_AREA`,
          `germination area (${nursery.germinationArea}) can not be more that nursery area (${currentNursery.area})`,
          'germinationArea',
          'error',
        ),
      ]);
    }

    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const nurseries = await this.nurseryService.updateNursery(
      farmId,
      polyhouseId,
      nurseryId,
      FarmMapper.toUpdateNursery(nursery, currentUser.idUser),
    );
    const result = FarmMapper.toNurseryEntityDto(
      [nurseries],
      instances,
      polyhouseId,
    )[0];

    const controls = await this.controlService.getControlsByArea(
      result.nurseryId,
      'NURSERY',
    );
    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);
    return result;
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getNurseries(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<NurseryEntity[]> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const nurseries = await this.nurseryService.getNurseries(
      farmId,
      polyhouseId,
    );
    return FarmMapper.toNurseryEntityDto(nurseries, instances, polyhouseId);
  }

  @Get(':nurseryId')
  @HttpCode(HttpStatus.OK)
  async getNursery(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('nurseryId') nurseryId: string,
  ): Promise<NurseryEntity> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const nurseries = await this.nurseryService.getNursery(
      farmId,
      polyhouseId,
      nurseryId,
    );
    const result = FarmMapper.toNurseryEntityDto(
      [nurseries],
      instances,
      polyhouseId,
    )[0];

    const controls = await this.controlService.getControlsByArea(
      result.nurseryId,
      'NURSERY',
    );
    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);
    return result;
  }

  @Delete(':nurseryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteNursery(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Param('nurseryId') nurseryId: string,
  ): Promise<void> {
    this.nurseryService.deleteNursery(farmId, polyhouseId, nurseryId);
  }
}
