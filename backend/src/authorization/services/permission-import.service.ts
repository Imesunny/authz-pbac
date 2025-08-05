import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';

export interface CsvPermission {
  'Permission Name': string;
  'REAL Database Entity': string;
  'HTTP Verb': string;
  'HTTP URL': string;
  'OWNER': string;
  'ADMIN': string;
  'FARM_MANAGER': string;
  'AGRONOMIST': string;
  'VIEWER': string;
}

export interface UserPermissionResult {
  id: string;
  userId: string;
  permissionId: string;
  effect: string;
  permission: {
    id: string;
    name: string;
    entity: string;
    httpVerb: string;
    httpUrl: string;
  };
}

@Injectable()
export class PermissionImportService {
  private readonly logger = new Logger(PermissionImportService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Import permissions from CSV file
   */
  async importPermissionsFromCsv(): Promise<void> {
    // Fix the CSV path for your project structure
    let csvPath = path.join(process.cwd(), 'backend', 'opal', 'generated', 'permission-matrix.csv');
    
    this.logger.log(`Looking for CSV file at: ${csvPath}`);
    
    if (!fs.existsSync(csvPath)) {
      // Try alternative paths based on where the backend might be running from
      const alternativePaths = [
        path.join(process.cwd(), 'opal', 'generated', 'permission-matrix.csv'),
        path.join(__dirname, '../../../opal/generated/permission-matrix.csv'),
        path.join(__dirname, '../../../../opal/generated/permission-matrix.csv'),
        path.join(process.cwd(), 'backend/opal/generated/permission-matrix.csv'),
      ];
      
      let foundPath = csvPath; // Default to original path
      for (const altPath of alternativePaths) {
        if (fs.existsSync(altPath)) {
          foundPath = altPath;
          this.logger.log(`Found CSV file at alternative path: ${foundPath}`);
          break;
        }
      }
      
      if (!foundPath || !fs.existsSync(foundPath)) {
        this.logger.error(`CSV file not found. Searched paths:`, [csvPath, ...alternativePaths]);
        // Don't throw error, just log and continue with default permissions
        this.logger.warn('CSV file not found, will create default permissions instead');
        await this.createDefaultPermissions();
        return;
      }
      
      csvPath = foundPath;
    }

    const permissions: CsvPermission[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (data: CsvPermission) => {
          permissions.push(data);
        })
        .on('end', async () => {
          try {
            await this.processPermissions(permissions);
            this.logger.log(`Successfully imported ${permissions.length} permissions`);
            resolve();
          } catch (error) {
            this.logger.error('Error importing permissions:', error);
            reject(error);
          }
        })
        .on('error', (error) => {
          this.logger.error('Error reading CSV file:', error);
          reject(error);
        });
    });
  }

  /**
   * Process and store permissions in database
   */
  private async processPermissions(permissions: CsvPermission[]): Promise<void> {
    this.logger.log(`Processing ${permissions.length} permissions...`);
    
    for (const permission of permissions) {
      try {
        // Create or update permission
        const permissionRecord = await this.prisma.permission.upsert({
          where: {
            name: permission['Permission Name'],
          },
          update: {
            entity: permission['REAL Database Entity'],
            httpVerb: permission['HTTP Verb'],
            httpUrl: permission['HTTP URL'],
          },
          create: {
            name: permission['Permission Name'],
            entity: permission['REAL Database Entity'],
            httpVerb: permission['HTTP Verb'],
            httpUrl: permission['HTTP URL'],
          },
        });

        // Create role permissions
        const roles = ['OWNER', 'ADMIN', 'FARM_MANAGER', 'AGRONOMIST', 'VIEWER'];
        
        for (const role of roles) {
          const effect = permission[role as keyof CsvPermission] as string;
          
          if (effect && (effect.toLowerCase() === 'allow' || effect.toLowerCase() === 'deny')) {
            await this.prisma.rolePermission.upsert({
              where: {
                permissionId_role: {
                  permissionId: permissionRecord.id,
                  role: role,
                },
              },
              update: {
                effect: effect.toLowerCase(),
              },
              create: {
                permissionId: permissionRecord.id,
                role: role,
                effect: effect.toLowerCase(),
              },
            });
          }
        }
      } catch (error) {
        this.logger.error(`Error processing permission: ${permission['Permission Name']}`, error);
        // Continue with other permissions
      }
    }
  }

  /**
   * Create default permissions if CSV is not available
   */
  private async createDefaultPermissions(): Promise<void> {
    this.logger.log('Creating default farm permissions...');
    
    const defaultPermissions = [
      { name: 'Create Farm', entity: 'Farm', httpVerb: 'POST', httpUrl: '/v2/farms' },
      { name: 'Get All Farms', entity: 'Farm', httpVerb: 'GET', httpUrl: '/v2/farms' },
      { name: 'Get Farm', entity: 'Farm', httpVerb: 'GET', httpUrl: '/v2/farms/{farmId}' },
      { name: 'Update Farm', entity: 'Farm', httpVerb: 'PUT', httpUrl: '/v2/farms/{farmId}' },
      { name: 'Delete Farm', entity: 'Farm', httpVerb: 'DELETE', httpUrl: '/v2/farms/{farmId}' },
      { name: 'Get Farm Weather', entity: 'Farm', httpVerb: 'GET', httpUrl: '/v2/farms/{farmId}/weather' },
    ];

    for (const perm of defaultPermissions) {
      try {
        await this.prisma.permission.upsert({
          where: { name: perm.name },
          update: perm,
          create: perm,
        });
        this.logger.log(`Created default permission: ${perm.name}`);
      } catch (error) {
        this.logger.debug(`Permission ${perm.name} might already exist`);
      }
    }
  }

  /**
   * Get all permissions from database
   */
  async getAllPermissions() {
    return this.prisma.permission.findMany({
      include: {
        rolePermissions: true,
      },
    });
  }

  /**
   * Get permissions by entity (e.g., Farm, User, Analytics)
   */
  async getPermissionsByEntity(entity: string) {
    return this.prisma.permission.findMany({
      where: {
        entity: entity,
      },
      include: {
        rolePermissions: true,
      },
    });
  }

  /**
   * Get permissions for a specific role
   */
  async getPermissionsByRole(role: string) {
    return this.prisma.permission.findMany({
      include: {
        rolePermissions: {
          where: {
            role: role,
          },
        },
      },
    });
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(userId: string): Promise<UserPermissionResult[]> {
    return this.prisma.userPermission.findMany({
      where: {
        userId: userId,
      },
      include: {
        permission: true,
      },
    });
  }

  /**
   * Map frontend permission actions to database permission names
   */
  private async mapActionToPermissionName(action: string): Promise<string[]> {
    // Handle both formats: "farm:Create" and "GET:/v2/farms"
    if (action.includes(':/')) {
      // Frontend format: "GET:/v2/farms" -> find matching permission
      const [httpVerb, httpUrl] = action.split(':');
      return this.findPermissionsByHttpVerbAndUrl(httpVerb, httpUrl);
    }

    // Original format: "farm:Create"
    const actionMappings: Record<string, string[]> = {
      'farm:Create': ['Create Farm'],
      'farm:Read': ['Get All Farms', 'Get Farm'],
      'farm:Update': ['Update Farm'],
      'farm:Delete': ['Delete Farm'],
      'farm:Weather': ['Get Farm Weather'],
      'user:Create': ['Create User'],
      'user:Read': ['Get Organization Users', 'Get User'],
      'user:Update': ['Update User'],
      'user:Delete': ['Delete User'],
      'analytics:Read': ['Get Analytics', 'Get Farm Metrics'],
      'analytics:Export': ['Get Analytics'],
    };

    return actionMappings[action] || [action];
  }

  /**
   * Find permissions by HTTP verb and URL
   */
  private async findPermissionsByHttpVerbAndUrl(httpVerb: string, httpUrl: string): Promise<string[]> {
    const permissions = await this.prisma.permission.findMany({
      where: {
        httpVerb: httpVerb.toUpperCase(),
        httpUrl: httpUrl,
      },
    });

    return permissions.map(p => p.name);
  }

  /**
   * Assign permissions to user - Fixed version with proper mapping
   */
  async assignPermissionsToUser(userId: string, permissionActions: string[], effect: 'allow' | 'deny' = 'allow') {
    try {
      this.logger.log(`Assigning permissions to user ${userId}: ${permissionActions.join(', ')}`);
      
      // Map frontend actions to database permission names
      const allPermissionNames: string[] = [];
      for (const action of permissionActions) {
        const mappedNames = await this.mapActionToPermissionName(action);
        allPermissionNames.push(...mappedNames);
      }

      this.logger.log(`Mapped to database permissions: ${allPermissionNames.join(', ')}`);
      
      // Find the permission records by name
      const permissions = await this.prisma.permission.findMany({
        where: {
          name: {
            in: allPermissionNames,
          },
        },
      });

      if (permissions.length === 0) {
        this.logger.warn(`No permissions found for names: ${allPermissionNames.join(', ')}`);
        
        // Initialize default permissions and try again
        await this.initializeDefaultPermissions();
        
        const retryPermissions = await this.prisma.permission.findMany({
          where: {
            name: {
              in: allPermissionNames,
            },
          },
        });
        
        if (retryPermissions.length === 0) {
          this.logger.error(`Still no permissions found after initialization. Available permissions:`, 
            await this.prisma.permission.findMany({ select: { name: true } }));
          return { count: 0 };
        }
        
        permissions.push(...retryPermissions);
      }

      // Remove existing permissions for this user first
      await this.prisma.userPermission.deleteMany({
        where: {
          userId,
          permissionId: {
            in: permissions.map(p => p.id),
          },
        },
      });

      // Create new user permissions
      const userPermissions = permissions.map(permission => ({
        userId,
        permissionId: permission.id,
        effect,
      }));

      const result = await this.prisma.userPermission.createMany({
        data: userPermissions,
      });

      this.logger.log(`Successfully assigned ${result.count} permissions to user ${userId}`);
      return result;
      
    } catch (error) {
      this.logger.error(`Error assigning permissions to user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Remove permissions from user
   */
  async removePermissionsFromUser(userId: string, permissionActions: string[]) {
    // Map frontend actions to database permission names
    const allPermissionNames: string[] = [];
    for (const action of permissionActions) {
      const mappedNames = await this.mapActionToPermissionName(action);
      allPermissionNames.push(...mappedNames);
    }

    // Find the permission records by name
    const permissions = await this.prisma.permission.findMany({
      where: {
        name: {
          in: allPermissionNames,
        },
      },
    });

    if (permissions.length === 0) {
      this.logger.warn(`No permissions found for names: ${allPermissionNames.join(', ')}`);
      return;
    }

    const permissionIds = permissions.map(p => p.id);

    return this.prisma.userPermission.deleteMany({
      where: {
        userId,
        permissionId: {
          in: permissionIds,
        },
      },
    });
  }

  /**
   * Initialize default permissions if none exist
   */
  async initializeDefaultPermissions() {
    try {
      const existingCount = await this.prisma.permission.count();
      
      if (existingCount === 0) {
        this.logger.log('No permissions found in database, importing from CSV or creating defaults...');
        
        try {
          await this.importPermissionsFromCsv();
        } catch (csvError) {
          this.logger.warn('CSV import failed, creating basic defaults:', csvError.message);
          await this.createDefaultPermissions();
        }
        
        this.logger.log('Permission initialization completed');
      } else {
        this.logger.log(`Found ${existingCount} existing permissions in database`);
      }
    } catch (error) {
      this.logger.error('Error initializing default permissions:', error);
    }
  }

  /**
   * Get available permissions for a resource type
   */
  async getAvailablePermissions(resourceType: string = 'Farm') {
    const permissions = await this.prisma.permission.findMany({
      where: {
        entity: resourceType,
      },
      include: {
        rolePermissions: true,
      },
    });

    // Convert to frontend format
    return permissions.map(perm => ({
      action: this.mapPermissionNameToAction(perm.name),
      resource: `${perm.entity}::*`,
      effect: 'allow',
      description: perm.name,
      httpVerb: perm.httpVerb,
      httpUrl: perm.httpUrl,
    }));
  }

  /**
   * Map database permission name back to frontend action
   */
  private mapPermissionNameToAction(permissionName: string): string {
    const nameToActionMap: Record<string, string> = {
      'Create Farm': 'farm:Create',
      'Get All Farms': 'farm:Read',
      'Get Farm': 'farm:Read',
      'Update Farm': 'farm:Update',
      'Delete Farm': 'farm:Delete',
      'Get Farm Weather': 'farm:Weather',
      'Create User': 'user:Create',
      'Get Organization Users': 'user:Read',
      'Get User': 'user:Read',
      'Update User': 'user:Update',
      'Delete User': 'user:Delete',
    };

    return nameToActionMap[permissionName] || permissionName.toLowerCase().replace(/\s+/g, ':');
  }
} 