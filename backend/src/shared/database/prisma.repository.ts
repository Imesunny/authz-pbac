import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { Prisma } from '.prisma/client';

@Injectable()
export class PrismaRepository {
  constructor(private prisma: PrismaService) {}

  async findMany<T>(
    schema: any,
    where: any = undefined,
    select: any = undefined,
    include: any = undefined,
    orderBy: any = undefined,
  ): Promise<T[]> {
    return schema.findMany({ where, select, include, orderBy });
  }

  async findManyPagination<T>(
    schema: any,
    where: any = undefined,
    skip: number,
    take: number,
    orderBy: any,
  ): Promise<T[]> {
    return schema.findMany({ skip, take, where, orderBy });
  }

  async findMostRecent<T>(
    schema: any,
    where: any = undefined,
    //select: any = undefined,
    orderBy: any = undefined,
  ): Promise<T[]> {
    return schema.findMany({ where, orderBy, take: 1 });
  }

  async insertOne<T>(
    schema: any,
    data: any,
    include: any = undefined,
  ): Promise<T> {
    return schema.create({ data: data, include: include });
  }

  async insertMany<T>(schema: any, data: any[]): Promise<T[]> {
    return schema.createMany({ data });
  }

  async findByCondition<T>(schema: any, condition: object): Promise<T[]> {
    return schema.findMany({ where: condition });
  }

  async findByDocId<T>(schema: any, condition: object): Promise<T> {
    return schema.findFirst({ where: condition });
  }

  async update<T>(
    schema: any,
    condition: any,
    data: any,
    include: any = undefined,
  ): Promise<T> {
    return schema.update({ where: condition, data: data, include: include });
  }

  async updateMany<T>(schema: any, where: any, data: any): Promise<T> {
    return schema.updateMany({ where: where, data: data });
  }

  async deleteOne<T>(schema: any, where: any): Promise<T> {
    return schema.delete({ where });
  }

  async executeRawQuery<T>(schema: any, query: string): Promise<T> {
    return schema.$queryRaw(query);
  }

  async deleteMany<T>(schema: any, where: any): Promise<T> {
    return schema.deleteMany({ where });
  }

  async findUnique<T>(
    schema: any,
    where: any,
    select: any = undefined,
    include: any = undefined,
  ): Promise<T> {
    return schema.findUnique({ where, select, include });
  }

  async findUniqueWithTransaction<T>(
    transaction: any,
    schema: any,
    where: any,
    select: any = undefined,
    include: any = undefined,
  ): Promise<T> {
    const transactionData = await transaction([
      await schema.findUnique({ where, select, include }),
    ]);
    return transactionData;
  }

  async upsert<T>(
    schema: any,
    where: any,
    update: any,
    create: any,
  ): Promise<T> {
    return schema.upsert({ where, update, create });
  }

  async executeRawMongoQuery(query: Prisma.InputJsonObject) {
    return this.prisma.$runCommandRaw(query);
  }

  async insertManyRaw(collectionName: string, data: any[]) {
    const command = {
      insert: collectionName,
      documents: data,
    };

    return this.prisma.$runCommandRaw(command);
  }
}
