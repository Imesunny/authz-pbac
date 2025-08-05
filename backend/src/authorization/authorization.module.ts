import { Module } from '@nestjs/common';
import { PermissionImportService } from './services/permission-import.service';
import { AuthorizationService } from './services/authorization.service';
import { PermissionsController } from '../permissions/permissions.controller';
import { AuthorizationController } from './controllers/authorization.controller';
import { PrismaDBModule } from '../shared/database/prisma-db.module';

@Module({
  imports: [PrismaDBModule],
  providers: [PermissionImportService, AuthorizationService],
  controllers: [PermissionsController, AuthorizationController],
  exports: [PermissionImportService, AuthorizationService],
})
export class AuthorizationModule {} 