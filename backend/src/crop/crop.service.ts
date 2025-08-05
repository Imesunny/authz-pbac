import { Injectable } from '@nestjs/common';
import { CreateCropDto } from '@crop/dto/create.crop.dto';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { CropEntity } from '@crop/entity/crop.entity';

@Injectable()
export class CropService {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async findAll(): Promise<CropEntity[]> {
    return await this.prismaRepo.findMany(this.prisma.crop);
  }

  async create(crop: CreateCropDto): Promise<CropEntity> {
    return await this.prismaRepo.insertOne(this.prisma.crop, crop);
  }
}
