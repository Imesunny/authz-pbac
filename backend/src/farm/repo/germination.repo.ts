// import { Injectable } from '@nestjs/common';
// import { PrismaRepository } from '@database/prisma.repository';
// import { PrismaService } from '@database/prisma.service';
// import {
//   Germination,
//   UpdateGermination,
//   Polyhouse,
//   Nursery,
// } from '@farm/dto/farm.dto';
// import { FarmEntity } from '@farm/entity/farm.entity';

// @Injectable()
// export class GerminationRepository {
//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly prismaRepo: PrismaRepository,
//   ) {}

//   async create(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germination: Germination,
//   ): Promise<Germination> {
//     const farm: FarmEntity = await this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               nurseries: {
//                 updateMany: {
//                   where: { nurseryId },
//                   data: {
//                     germinations: { push: germination },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     );

//     const polyhouse = farm.polyhouses.find(
//       (pl) => pl.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const nursery = polyhouse.nurseries.find(
//       (ob) => ob.nurseryId === nurseryId,
//     ) as Nursery;

//     return nursery.germinations.find(
//       (ob) => ob.germinationId === germination.germinationId,
//     ) as Germination;
//   }

//   async update(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//     germination: UpdateGermination,
//   ): Promise<Germination> {
//     const farm: FarmEntity = await this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               nurseries: {
//                 updateMany: {
//                   where: { nurseryId },
//                   data: {
//                     germinations: {
//                       updateMany: {
//                         where: { germinationId },
//                         data: germination,
//                       },
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     );

//     const polyhouse = farm.polyhouses.find(
//       (pl) => pl.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const nursery = polyhouse.nurseries.find(
//       (ob) => ob.nurseryId === nurseryId,
//     ) as Nursery;

//     return nursery.germinations.find(
//       (ob) => ob.germinationId === germinationId,
//     ) as Germination;
//   }

//   async findAll(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//   ): Promise<Germination[]> {
//     const farm: FarmEntity = await this.prismaRepo.findUnique(
//       this.prisma.farm,
//       { farmId },
//     );
//     const polyhouse = farm.polyhouses.find(
//       (res) => res.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const nursery = polyhouse.nurseries.find(
//       (ob) => ob.nurseryId === nurseryId,
//     ) as Nursery;

//     return nursery.germinations;
//   }

//   async findUnique(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//   ): Promise<Germination> {
//     const farm: FarmEntity = await this.prismaRepo.findUnique(
//       this.prisma.farm,
//       { farmId },
//     );
//     const polyhouse = farm.polyhouses.find(
//       (res) => res.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const nursery = polyhouse.nurseries.find(
//       (ob) => ob.nurseryId === nurseryId,
//     ) as Nursery;

//     return nursery.germinations.find(
//       (ob) => ob.germinationId === germinationId,
//     ) as Germination;
//   }

//   async delete(
//     farmId: string,
//     polyhouseId: string,
//     nurseryId: string,
//     germinationId: string,
//   ): Promise<void> {
//     this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               nurseries: {
//                 updateMany: {
//                   where: { nurseryId },
//                   data: {
//                     germinations: {
//                       deleteMany: { where: { germinationId } },
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     );
//   }
// }
