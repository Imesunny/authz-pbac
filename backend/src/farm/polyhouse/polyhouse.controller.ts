import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { PolyhouseService } from '@farm/polyhouse/polyhouse.service';
import { CreatePolyhouseDto, UpdatePolyhouseDto } from '@farm/dto/farm.dto';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { FarmEntity, PolyhouseEntity } from '@farm/entity/farm.entity';
import { CustomArrayValidationPipe } from '@shared/utils/custom.array.validation';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { InstanceService } from '@workflow/instance/instance.service';
import { ControlService } from '@farm/device/control.service';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { FarmService } from '@farm/farm.service';
import {
  createFieldError,
  FieldError,
  FieldLevelException,
} from '@shared/exceptions/field-level.exception';

@Controller('farms')
export class PolyhouseController {
  constructor(
    private readonly polyhouseService: PolyhouseService,
    private readonly instanceService: InstanceService,
    private readonly controlService: ControlService,
    private readonly farmService: FarmService,
  ) {}

  @Post(':farmId/polyhouses')
  @HttpCode(HttpStatus.CREATED)
  async addPolyhouse(
    @Param('farmId') farmId: string,
    @Body(new CustomArrayValidationPipe(CreatePolyhouseDto))
    polyhouses: CreatePolyhouseDto[],
    @CurrentUser() currentUser: ReqUser,
  ): Promise<PolyhouseEntity[]> {
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    const errors: FieldError[] = [];

    polyhouses.forEach((polyhouse, index) => {
      if (polyhouse.polyhouseArea && polyhouse.polyhouseArea > farm.area) {
        errors.push(
          createFieldError(
            `ERR_INVALID_POLYHOUSE_AREA`,
            `${
              farm?.farmType && farm.farmType === 'OPEN' ? 'Plot' : 'Polyhouse'
            } area (${
              polyhouse.polyhouseArea
            }) cannot be greater than farm area (${farm.area})`,
            `${index}.polyhouseArea`,
            'error',
          ),
        );
      }
      if (polyhouse.zones && polyhouse.zones.length > 0) {
        polyhouse.zones.forEach((zone, zoneIndex) => {
          if (
            zone.area &&
            polyhouse.polyhouseArea &&
            zone.area > polyhouse.polyhouseArea
          ) {
            errors.push(
              createFieldError(
                `ERR_INVALID_ZONE_AREA`,
                `Zone area (${zone.area}) cannot be greater than ${
                  farm?.farmType && farm.farmType === 'OPEN'
                    ? 'plot'
                    : 'polyhouse'
                } area (${polyhouse.polyhouseArea})`,
                `${index}.zones.${zoneIndex}.area`,
                'error',
              ),
            );
          }

          if (zone.area && zone.area > farm.area) {
            errors.push(
              createFieldError(
                `ERR_INVALID_ZONE_AREA`,
                `Zone area (${zone.area}) cannot be greater than farm area (${farm.area})`,
                `${index}.zones.${zoneIndex}.area`,
                'error',
              ),
            );
          }
        });
      }
    });

    if (errors.length > 0) {
      throw new FieldLevelException(errors);
    }

    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const polyhouse = await this.polyhouseService.addPolyhouse(
      FarmMapper.toPolyhouseEntity(polyhouses, currentUser.idUser),
      farmId,
    );
    return FarmMapper.toPolyhouseDto(polyhouse, instances);
  }

  @Put(':farmId/polyhouses/:polyhouseId')
  @HttpCode(HttpStatus.OK)
  async updatePolyhouse(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
    @Body()
    polyhouse: UpdatePolyhouseDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<PolyhouseEntity> {
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    if (polyhouse?.polyhouseArea && polyhouse?.polyhouseArea > farm.area) {
      throw new FieldLevelException([
        createFieldError(
          `ERR_INVALID_POLYHOUSE_AREA`,
          `${
            farm?.farmType && farm.farmType === 'OPEN' ? 'Plot' : 'Polyhouse'
          } area (${
            polyhouse.polyhouseArea
          }) cannot be greater than farm area (${farm.area})`,
          'polyhouseArea',
          'error',
        ),
      ]);
    }
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const polyhouses = await this.polyhouseService.updatePolyhouse(
      farmId,
      polyhouseId,
      FarmMapper.toUpdatePolyhouseEntity(polyhouse, currentUser.idUser),
    );
    // return FarmMapper.toPolyhouseDto([polyhouses], instances)[0];

    const result = FarmMapper.toPolyhouseDto([polyhouses], instances)[0];
    const controls = await this.controlService.getControlsByArea(
      result.polyhouseId,
      'POLYHOUSE',
    );

    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);
    return result;
  }

  @Delete(':farmId/polyhouses/:polyhouseId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePolyhouse(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<void> {
    this.polyhouseService.deletePolyhouse(farmId, polyhouseId);
  }

  @Get(':farmId/polyhouses')
  @HttpCode(HttpStatus.OK)
  async getAllPolyhouse(
    @Param('farmId') farmId: string,
  ): Promise<PolyhouseEntity[]> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const polyhouses = await this.polyhouseService.getAllPolyhouses(farmId);
    return FarmMapper.toPolyhouseDto(polyhouses, instances);
  }

  @Get(':farmId/polyhouses/:polyhouseId')
  @HttpCode(HttpStatus.OK)
  async getOnePolyhouse(
    @Param('farmId') farmId: string,
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<PolyhouseEntity> {
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );
    const polyhouse = await this.polyhouseService.getPolyhouse(
      farmId,
      polyhouseId,
    );
    const result = FarmMapper.toPolyhouseDto([polyhouse], instances)[0];
    const controls = await this.controlService.getControlsByArea(
      result.polyhouseId,
      'POLYHOUSE',
    );

    result.controls = ControlsMapper.fromControlEntitiesToControlDTOs(controls);
    return result;
  }
}
