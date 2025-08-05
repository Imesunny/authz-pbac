import {
  Controller,
  Post,
  Put,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Body,
  Param,
} from '@nestjs/common';
import { ReservoirService } from '@farm/reservoir/reservoir.service';
import { CreateReservoirDto, UpdateReservoirDto } from '@farm/dto/farm.dto';
import { ReservoirEntity } from '@farm/entity/farm.entity';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('farms')
export class ReservoirController {
  constructor(private readonly reservoirService: ReservoirService) {}

  @Post(':farmId/reservoirs')
  @HttpCode(HttpStatus.CREATED)
  async addReservoir(
    @Param('farmId') farmId: string,
    @Body() reservoir: CreateReservoirDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ReservoirEntity> {
    return this.reservoirService.addReservoir(
      FarmMapper.toCreateReservoir(reservoir, currentUser.idUser),
      farmId,
    );
  }

  @Put(':farmId/reservoirs/:reservoirId')
  @HttpCode(HttpStatus.OK)
  async updateReservoir(
    @Param('farmId') farmId: string,
    @Param('reservoirId') reservoirId: string,
    @Body()
    reservoir: UpdateReservoirDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ReservoirEntity> {
    return this.reservoirService.updateReservoir(
      farmId,
      reservoirId,
      FarmMapper.toUpdateReservoir(reservoir, currentUser.idUser),
    );
  }

  @Delete(':farmId/reservoirs/:reservoirId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteReservoir(
    @Param('farmId') farmId: string,
    @Param('reservoirId') reservoirId: string,
  ): Promise<void> {
    this.reservoirService.deleteReservoir(farmId, reservoirId);
  }

  @Get(':farmId/reservoirs')
  @HttpCode(HttpStatus.OK)
  async getAllReservoir(
    @Param('farmId') farmId: string,
  ): Promise<ReservoirEntity[]> {
    return this.reservoirService.getAllReservoir(farmId);
  }

  @Get(':farmId/reservoirs/:reservoirId')
  @HttpCode(HttpStatus.OK)
  async getOneReservoir(
    @Param('farmId') farmId: string,
    @Param('reservoirId') reservoirId: string,
  ): Promise<ReservoirEntity> {
    return this.reservoirService.getOneReservoir(farmId, reservoirId);
  }
}
