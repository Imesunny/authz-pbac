// import { Injectable } from '@nestjs/common';
// import { GrowingAreaRepository } from '@farm/repo/growing.area.repo';
// import { GrowingArea, UpdateGrowingArea } from '@farm/dto/farm.dto';

// @Injectable()
// export class GrowingAreaService {
//   constructor(private readonly growingAreaRepo: GrowingAreaRepository) {}

//   async addGrowingArea(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingArea: GrowingArea,
//   ): Promise<GrowingArea> {
//     return this.growingAreaRepo.create(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingArea,
//     );
//   }

//   async updateGrowingArea(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//     growingArea: UpdateGrowingArea,
//   ): Promise<GrowingArea> {
//     return this.growingAreaRepo.update(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingAreaId,
//       growingArea,
//     );
//   }

//   async getGrowingAreas(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//   ): Promise<GrowingArea[]> {
//     return this.growingAreaRepo.findAll(farmId, polyhouseId, zoneId);
//   }

//   async getGrowingArea(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//   ): Promise<GrowingArea> {
//     return this.growingAreaRepo.findUnique(
//       farmId,
//       polyhouseId,
//       zoneId,
//       growingAreaId,
//     );
//   }

//   async deleteGrowingArea(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//   ): Promise<void> {
//     this.growingAreaRepo.delete(farmId, polyhouseId, zoneId, growingAreaId);
//   }
// }
