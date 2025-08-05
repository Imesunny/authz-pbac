import { Module } from '@nestjs/common';
import { SqsService } from '@shared/aws/sqs.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { CognitoService } from '@shared/aws/cognito.service';
import { PrismaDBModule } from '@database/prisma-db.module';

@Module({
  imports: [PrismaDBModule],
  controllers: [],
  providers: [CognitoService, ConfigurationService, SqsService],
  exports: [CognitoService, SqsService],
})
export class AwsModule {}
