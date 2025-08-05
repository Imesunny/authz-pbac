// import {
//   Controller,
//   Post,
//   Put,
//   Delete,
//   Get,
//   HttpCode,
//   HttpStatus,
//   Param,
//   Body,
// } from '@nestjs/common';
// import { GrowingAreaService } from './growing.area.service';
// import {
//   CreateGrowingArea,
//   UpdateGrowingArea,
//   GrowingArea,
// } from '@farm/dto/farm.dto';
// import { FarmMapper } from '@farm/mappers/farm.mapper';

// @Controller('farms/:farmId/polyhouses/:polyhouseId/zones/:zoneId/growing-areas')
// export class GrowingAreaController {
//   constructor(private readonly growingAreaService: GrowingAreaService) {}

//   @Post()
//   @HttpCode(HttpStatus.CREATED)
//   async addGrowingArea(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('zoneId') zoneId: string,
//     @Body() growingArea: CreateGrowingArea,
//   ): Promise<GrowingArea> {
//     return this.growingAreaService.addGrowingArea(
//       farmId,
//       polyhouseId,
//       zoneId,
//       FarmMapper.toGrowingAreaEntity(growingArea),
//     );
//   }

//   @Put(':growingAreaId')
//   @HttpCode(HttpStatus.OK)
//   async updateGrowingArea(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('zoneId') zoneId: string,
//     @Param('growingAreaId') growingAreaId: string,
//     @Body() growingArea: UpdateGrowingArea,
//   ): Promise<GrowingArea> {
//     return this.growingAreaService.updateGrowingArea(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingAreaId,
//       growingArea,
//     );
//   }

//   @Get()
//   @HttpCode(HttpStatus.OK)
//   async getGrowingAreas(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('zoneId') zoneId: string,
//   ): Promise<GrowingArea[]> {
//     return this.growingAreaService.getGrowingAreas(farmId, polyhouseId, zoneId);
//   }

//   @Get(':growingAreaId')
//   @HttpCode(HttpStatus.OK)
//   async getGrowingArea(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('zoneId') zoneId: string,
//     @Param('growingAreaId') growingAreaId: string,
//   ): Promise<GrowingArea> {
//     return this.growingAreaService.getGrowingArea(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingAreaId,
//     );
//   }

//   @Delete(':growingAreaId')
//   @HttpCode(HttpStatus.NO_CONTENT)
//   async deleteGrowingArea(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('zoneId') zoneId: string,
//     @Param('growingAreaId') growingAreaId: string,
//   ): Promise<void> {
//     this.growingAreaService.deleteGrowingArea(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingAreaId,
//     );
//   }
// }
