/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { CustomAuthGuard } from '../shared/authGuards/privateGuard';
import { PermissionImportService } from '../authorization/services/permission-import.service';

interface Permission {
  action: string;
  resource: string;
  effect: 'allow' | 'deny';
  description?: string;
  httpVerb?: string;
  httpUrl?: string;
}

interface PermissionTemplate {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
}

@Controller('permissions')
@UseGuards(CustomAuthGuard)
export class PermissionsController {
  private readonly logger = new Logger(PermissionsController.name);

  constructor(private readonly permissionService: PermissionImportService) {}

  @Get('farm/available')
  @HttpCode(HttpStatus.OK)
  async getFarmPermissions() {
    try {
      this.logger.log('Fetching available farm permissions');
      
      // Initialize permissions if needed
      await this.permissionService.initializeDefaultPermissions();
      
      const permissions = await this.permissionService.getAvailablePermissions('Farm');
      
      this.logger.log(`Found ${permissions.length} farm permissions`);
      
      return {
        success: true,
        data: permissions,
      };
    } catch (error) {
      this.logger.error('Error fetching farm permissions:', error);
      return {
        success: false,
        error: error.message,
        data: [],
      };
    }
  }

  @Get('farm/templates')
  @HttpCode(HttpStatus.OK)
  async getFarmTemplates() {
    try {
      this.logger.log('Fetching farm permission templates');

      const templates: PermissionTemplate[] = [
        {
          id: 'farm-owner',
          name: 'Farm Owner',
          description: 'Full access to all farm operations',
          permissions: [
            { action: 'farm:Create', resource: 'Farm::*', effect: 'allow', description: 'Create new farms' },
            { action: 'farm:Read', resource: 'Farm::*', effect: 'allow', description: 'View all farms' },
            { action: 'farm:Update', resource: 'Farm::*', effect: 'allow', description: 'Update farm details' },
            { action: 'farm:Delete', resource: 'Farm::*', effect: 'allow', description: 'Delete farms' },
            { action: 'farm:Weather', resource: 'Farm::*', effect: 'allow', description: 'Access weather data' },
          ],
        },
        {
          id: 'farm-manager',
          name: 'Farm Manager',
          description: 'Manage farm operations without deletion rights',
          permissions: [
            { action: 'farm:Read', resource: 'Farm::*', effect: 'allow', description: 'View all farms' },
            { action: 'farm:Update', resource: 'Farm::*', effect: 'allow', description: 'Update farm details' },
            { action: 'farm:Weather', resource: 'Farm::*', effect: 'allow', description: 'Access weather data' },
          ],
        },
        {
          id: 'farm-viewer',
          name: 'Farm Viewer',
          description: 'Read-only access to farm information',
          permissions: [
            { action: 'farm:Read', resource: 'Farm::*', effect: 'allow', description: 'View all farms' },
            { action: 'farm:Weather', resource: 'Farm::*', effect: 'allow', description: 'Access weather data' },
          ],
        },
        {
          id: 'agronomist',
          name: 'Agronomist',
          description: 'Agricultural specialist with monitoring access',
          permissions: [
            { action: 'farm:Read', resource: 'Farm::*', effect: 'allow', description: 'View all farms' },
            { action: 'farm:Weather', resource: 'Farm::*', effect: 'allow', description: 'Access weather data' },
          ],
        },
      ];

      return {
        success: true,
        data: templates,
      };
    } catch (error) {
      this.logger.error('Error fetching farm templates:', error);
      return {
        success: false,
        error: error.message,
        data: [],
      };
    }
  }

  @Get('all/grouped')
  @HttpCode(HttpStatus.OK)
  async getAllGroupedPermissions() {
    try {
      this.logger.log('Fetching all grouped permissions');
      
      // Initialize permissions if needed
      await this.permissionService.initializeDefaultPermissions();
      
      const farmPermissions = await this.permissionService.getAvailablePermissions('Farm');
      const userPermissions = await this.permissionService.getAvailablePermissions('User');
      const analyticsPermissions = await this.permissionService.getAvailablePermissions('Analytics');

      const groupedPermissions = {
        farm: {
          name: 'Farm Management',
          description: 'Permissions for managing farms and related operations',
          permissions: farmPermissions,
        },
        user: {
          name: 'User Management', 
          description: 'Permissions for managing users and access',
          permissions: userPermissions,
        },
        analytics: {
          name: 'Analytics & Reporting',
          description: 'Permissions for viewing analytics and reports',
          permissions: analyticsPermissions,
        },
      };

      return {
        success: true,
        data: groupedPermissions,
      };
    } catch (error) {
      this.logger.error('Error fetching grouped permissions:', error);
      return {
        success: false,
        error: error.message,
        data: {},
      };
    }
  }

  @Get(':resourceType/available')
  @HttpCode(HttpStatus.OK)
  async getResourcePermissions(@Param('resourceType') resourceType: string) {
    try {
      this.logger.log(`Fetching permissions for resource: ${resourceType}`);
      
      // Capitalize first letter for database lookup
      const entityName = resourceType.charAt(0).toUpperCase() + resourceType.slice(1);
      
      const permissions = await this.permissionService.getAvailablePermissions(entityName);
      
      return {
        success: true,
        data: permissions,
      };
    } catch (error) {
      this.logger.error(`Error fetching ${resourceType} permissions:`, error);
      return {
        success: false,
        error: error.message,
        data: [],
      };
    }
  }

  @Post('import')
  @HttpCode(HttpStatus.OK)
  async importPermissions() {
    try {
      this.logger.log('Starting permission import from CSV');
      
      await this.permissionService.importPermissionsFromCsv();
      
      const count = await this.permissionService.getAllPermissions();
      
      return {
        success: true,
        message: `Successfully imported ${count.length} permissions`,
        data: { importedCount: count.length },
      };
    } catch (error) {
      this.logger.error('Error importing permissions:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
} 