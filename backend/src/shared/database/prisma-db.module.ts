import { Module, Global } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { ConfigurationModule } from '@configuration/configuration.module';
import { ConfigurationService } from '@configuration/configuration.service';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { RequestContext } from '@shared/context/context.request';

@Global()
@Module({
  imports: [ConfigurationModule],
  providers: [
    PrismaService,
    ConfigurationService,
    PrismaRepository,
    PrismaQueryExecute,
    QueryBuilder,
    RequestContext,
  ],
  exports: [
    PrismaService,
    PrismaRepository,
    PrismaQueryExecute,
    QueryBuilder,
    RequestContext,
  ],
})
export class PrismaDBModule {}
