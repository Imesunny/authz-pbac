// import { Injectable } from '@nestjs/common';
// import { GerminationRepository } from '@farm/repo/germination.repo';
// import { Germination, UpdateGermination } from '@farm/dto/farm.dto';

// @Injectable()
// export class GerminationService {
//   constructor(private readonly germinationRepo: GerminationRepository) {}

//   async addGermination(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germination: Germination,
//   ): Promise<Germination> {
//     return this.germinationRepo.create(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germination,
//     );
//   }

//   async updateGermination(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//     germination: UpdateGermination,
//   ): Promise<Germination> {
//     return this.germinationRepo.update(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germinationId,
//       germination,
//     );
//   }

//   async getGerminations(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//   ): Promise<Germination[]> {
//     return this.germinationRepo.findAll(farmId, polyhouseId, nurseryId);
//   }

//   async getGermination(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//   ): Promise<Germination> {
//     return this.germinationRepo.findUnique(
//       farmId,
//       polyhouseId,
//       nurseryId,
//       germinationId,
//     );
//   }

//   async deleteGermination(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//   ): Promise<void> {
//     this.germinationRepo.delete(farmId, polyhouseId, nurseryId, germinationId);
//   }
// }
