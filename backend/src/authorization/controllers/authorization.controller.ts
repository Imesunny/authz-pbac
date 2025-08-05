import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthorizationService } from '../services/authorization.service';
import { PermissionImportService } from '../services/permission-import.service';

@Controller('authorization')
export class AuthorizationController {
  constructor(
    private readonly authorizationService: AuthorizationService,
    private readonly permissionImportService: PermissionImportService,
  ) {}

  @Post('import-permissions')
  @HttpCode(HttpStatus.OK)
  async importPermissions() {
    try {
      await this.permissionImportService.importPermissionsFromCsv();
      return {
        success: true,
        message: 'Permissions imported successfully from CSV',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to import permissions',
        error: error.message,
      };
    }
  }

  @Get('check-permission/:userId/:action/:resource')
  @HttpCode(HttpStatus.OK)
  async checkPermission(
    @Param('userId') userId: string,
    @Param('action') action: string,
    @Param('resource') resource: string,
  ) {
    const hasPermission = await this.authorizationService.hasPermission(userId, action, resource);
    return {
      success: true,
      hasPermission,
      userId,
      action,
      resource,
    };
  }
} 