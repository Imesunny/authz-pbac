// import { Injectable } from '@nestjs/common';
// import { PrismaRepository } from '@database/prisma.repository';
// import { PrismaService } from '@database/prisma.service';
// import {
//   GrowingArea,
//   UpdateGrowingArea,
//   Zone,
//   Polyhouse,
// } from '@farm/dto/farm.dto';
// import { FarmEntity } from '@farm/entity/farm.entity';

// @Injectable()
// export class GrowingAreaRepository {
//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly prismaRepo: PrismaRepository,
//   ) {}

//   async create(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingArea: GrowingArea,
//   ): Promise<GrowingArea> {
//     const farm: FarmEntity = await this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               zones: {
//                 updateMany: {
//                   where: { zoneId },
//                   data: { growingAreas: { push: growingArea } },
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

//     const zone = polyhouse.zones.find((ob) => ob.zoneId === zoneId) as Zone;

//     return zone.growingAreas.find(
//       (ob) => ob.growingAreaId === growingArea.growingAreaId,
//     ) as GrowingArea;
//   }

//   async update(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//     growingArea: UpdateGrowingArea,
//   ): Promise<GrowingArea> {
//     const farm: FarmEntity = await this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               zones: {
//                 updateMany: {
//                   where: { zoneId },
//                   data: {
//                     growingAreas: {
//                       updateMany: {
//                         where: { growingAreaId },
//                         data: growingArea,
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

//     const zone = polyhouse.zones.find((ob) => ob.zoneId === zoneId) as Zone;

//     return zone.growingAreas.find(
//       (ob) => ob.growingAreaId === growingAreaId,
//     ) as GrowingArea;
//   }

//   async findAll(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//   ): Promise<GrowingArea[]> {
//     const farm: FarmEntity = await this.prismaRepo.findUnique(
//       this.prisma.farm,
//       { farmId },
//     );
//     const polyhouse = farm.polyhouses.find(
//       (res) => res.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const zone = polyhouse.zones.find((ob) => ob.zoneId === zoneId) as Zone;

//     return zone.growingAreas;
//   }

//   async findUnique(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//   ): Promise<GrowingArea> {
//     const farm: FarmEntity = await this.prismaRepo.findUnique(
//       this.prisma.farm,
//       { farmId },
//     );
//     const polyhouse = farm.polyhouses.find(
//       (res) => res.polyhouseId === polyhouseId,
//     ) as Polyhouse;

//     const zone = polyhouse.zones.find((zone) => zone.zoneId === zoneId) as Zone;

//     return zone.growingAreas.find(
//       (ob) => ob.growingAreaId === growingAreaId,
//     ) as GrowingArea;
//   }

//   async delete(
//     farmId: string,
//     polyhouseId: string,
//     zoneId: string,
//     growingAreaId: string,
//   ): Promise<void> {
//     this.prismaRepo.update(
//       this.prisma.farm,
//       { farmId },
//       {
//         polyhouses: {
//           updateMany: {
//             where: { polyhouseId },
//             data: {
//               zones: {
//                 updateMany: {
//                   where: { zoneId },
//                   data: {
//                     growingAreas: {
//                       deleteMany: { where: { growingAreaId } },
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
