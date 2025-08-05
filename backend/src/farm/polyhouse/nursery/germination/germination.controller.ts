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
// import { GerminationService } from './germination.service';
// import {
//   CreateGermination,
//   UpdateGermination,
//   Germination,
// } from '@farm/dto/farm.dto';
// import { FarmMapper } from '@farm/mappers/farm.mapper';
// @Controller(
//   'farms/:farmId/polyhouses/:polyhouseId/nurseries/:nurseryId/germinations',
// )
// export class GerminationController {
//   constructor(private readonly germinationService: GerminationService) {}

//   @Post()
//   @HttpCode(HttpStatus.CREATED)
//   async addGermination(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('nurseryId') nurseryId: string,
//     @Body() germination: CreateGermination,
//   ): Promise<Germination> {
//     return this.germinationService.addGermination(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       FarmMapper.toGerminationEntity(germination),
//     );
//   }

//   @Put(':germinationId')
//   @HttpCode(HttpStatus.OK)
//   async updateGermination(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('nurseryId') nurseryId: string,
//     @Param('germinationId') germinationId: string,
//     @Body() germination: UpdateGermination,
//   ): Promise<Germination> {
//     return this.germinationService.updateGermination(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germinationId,
//       germination,
//     );
//   }

//   @Get()
//   @HttpCode(HttpStatus.OK)
//   async getGerminations(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('nurseryId') nurseryId: string,
//   ): Promise<Germination[]> {
//     return this.germinationService.getGerminations(
//       farmId,
//       polyhouseId,
//       nurseryId,
//     );
//   }

//   @Get(':germinationId')
//   @HttpCode(HttpStatus.OK)
//   async getGermination(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('nurseryId') nurseryId: string,
//     @Param('germinationId') germinationId: string,
//   ): Promise<Germination> {
//     return this.germinationService.getGermination(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germinationId,
//     );
//   }

//   @Delete(':germinationId')
//   @HttpCode(HttpStatus.NO_CONTENT)
//   async deleteGermination(
//     @Param('farmId') farmId: string,
//     @Param('polyhouseId') polyhouseId: string,
//     @Param('nurseryId') nurseryId: string,
//     @Param('germinationId') germinationId: string,
//   ): Promise<void> {
//     this.germinationService.deleteGermination(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germinationId,
//     );
//   }
// }
