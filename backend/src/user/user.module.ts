import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';
import { Module, forwardRef } from '@nestjs/common';
import { OrganisationModule } from '@organisation/organisation.module';
import { UserRepo } from '@user/repo/user.repo';
import { UserController } from '@user/user.controller';
import { UserService } from '@user/user.service';
import { AuthorizationModule } from '../authorization/authorization.module';
import { CedarIntegrationService } from '../authorization/services/cedar-integration.service';

@Module({
  imports: [
    forwardRef(() => WhatsAppModule),
    forwardRef(() => OrganisationModule),
    AuthorizationModule,
  ],
  providers: [UserService, UserRepo, CedarIntegrationService],
  exports: [UserService, UserRepo],
  controllers: [UserController],
})
export class UsersModule {}
