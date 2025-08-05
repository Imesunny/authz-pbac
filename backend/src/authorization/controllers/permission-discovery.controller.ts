import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { PermissionDiscoveryService } from '../services/permission-discovery.service';

@Controller('permissions')
export class PermissionDiscoveryController {
  constructor(
    private readonly permissionDiscoveryService: PermissionDiscoveryService,
  ) {}

  @Get('farm/available')
  @HttpCode(HttpStatus.OK)
  async getAvailableFarmPermissions() {
    return {
      success: true,
      data: await this.permissionDiscoveryService.getAvailableFarmPermissions(),
      message: 'Available farm permissions retrieved successfully',
    };
  }

  @Get('farm/templates')
  @HttpCode(HttpStatus.OK)
  async getFarmPermissionTemplates() {
    return {
      success: true,
      data: await this.permissionDiscoveryService.getFarmPermissionTemplates(),
      message: 'Farm permission templates retrieved successfully',
    };
  }

  @Get('entity/:entity')
  @HttpCode(HttpStatus.OK)
  async getPermissionsByEntity(@Param('entity') entity: string) {
    return {
      success: true,
      data: await this.permissionDiscoveryService.getPermissionsByEntity(
        entity,
      ),
      message: `Permissions for ${entity} retrieved successfully`,
    };
  }

  @Get('role/:role')
  @HttpCode(HttpStatus.OK)
  async getPermissionsByRole(@Param('role') role: string) {
    return {
      success: true,
      data: await this.permissionDiscoveryService.getPermissionsByRole(role),
      message: `Permissions for role ${role} retrieved successfully`,
    };
  }

  @Get('all/grouped')
  @HttpCode(HttpStatus.OK)
  async getAllPermissionsGrouped() {
    return {
      success: true,
      data: await this.permissionDiscoveryService.getAllPermissionsByEntity(),
      message: 'All permissions grouped by entity retrieved successfully',
    };
  }
} 