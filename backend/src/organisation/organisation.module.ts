import { Module, forwardRef } from '@nestjs/common';
import { OrganisationController } from '@organisation/organisation.controller';
import { OrganisationService } from '@organisation/organisation.service';
import { OrganisationRepo } from '@organisation/repo/organisatiom.repo';
import { S3Service } from '@shared/aws/s3.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { UsersModule } from '@user/user.module';
import { UserRepo } from '@user/repo/user.repo';

@Module({
  imports: [forwardRef(() => UsersModule)],
  controllers: [OrganisationController],
  providers: [OrganisationService, OrganisationRepo],
  exports: [OrganisationService, OrganisationRepo],
})
export class OrganisationModule {}
