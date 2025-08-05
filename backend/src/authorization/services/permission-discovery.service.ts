import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

export interface FarmPermission {
  id: string;
  action: string;
  resource: string;
  description: string;
  endpoints: string[];
}

export interface PermissionTemplate {
  name: string;
  description: string;
  permissions: string[];
}

@Injectable()
export class PermissionDiscoveryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get all available farm permissions from database
   */
  async getAvailableFarmPermissions(): Promise<FarmPermission[]> {
    const farmPermissions = await this.prisma.permission.findMany({
      where: {
        entity: 'Farm',
      },
      include: {
        rolePermissions: true,
      },
    });

    return farmPermissions.map((permission) => ({
      id: permission.name,
      action: this.mapPermissionNameToAction(permission.name),
      resource: 'Farm::*',
      description: permission.name,
      endpoints: [`${permission.httpVerb}:${permission.httpUrl}`],
    }));
  }

  /**
   * Get permission templates for farm management
   */
  async getFarmPermissionTemplates(): Promise<PermissionTemplate[]> {
    const farmPermissions = await this.prisma.permission.findMany({
      where: {
        entity: 'Farm',
      },
      include: {
        rolePermissions: true,
      },
    });

    // Group permissions by role to create templates
    const templates: PermissionTemplate[] = [
      {
        name: 'FarmOwner',
        description: 'Full access to manage farms and all farm resources',
        permissions: farmPermissions
          .filter(p => p.rolePermissions.some(rp => rp.role === 'OWNER' && rp.effect === 'allow'))
          .map(p => this.mapPermissionNameToAction(p.name)),
      },
      {
        name: 'FarmManager',
        description: 'Manage farm operations and view farm data',
        permissions: farmPermissions
          .filter(p => p.rolePermissions.some(rp => rp.role === 'FARM_MANAGER' && rp.effect === 'allow'))
          .map(p => this.mapPermissionNameToAction(p.name)),
      },
      {
        name: 'FarmViewer',
        description: 'Read-only access to farm data and resources',
        permissions: farmPermissions
          .filter(p => p.rolePermissions.some(rp => rp.role === 'VIEWER' && rp.effect === 'allow'))
          .map(p => this.mapPermissionNameToAction(p.name)),
      },
      {
        name: 'Custom',
        description: 'Select specific farm permissions',
        permissions: [],
      },
    ];

    return templates;
  }

  /**
   * Get all available permissions grouped by entity
   */
  async getAllPermissionsByEntity() {
    const permissions = await this.prisma.permission.findMany({
      include: {
        rolePermissions: true,
      },
    });

    // Group by entity
    const grouped = permissions.reduce((acc, permission) => {
      if (!acc[permission.entity]) {
        acc[permission.entity] = [];
      }
      acc[permission.entity].push({
        id: permission.name,
        action: this.mapPermissionNameToAction(permission.name),
        resource: `${permission.entity}::*`,
        description: permission.name,
        endpoints: [`${permission.httpVerb}:${permission.httpUrl}`],
      });
      return acc;
    }, {} as Record<string, FarmPermission[]>);

    return grouped;
  }

  /**
   * Get permissions for a specific entity
   */
  async getPermissionsByEntity(entity: string): Promise<FarmPermission[]> {
    const permissions = await this.prisma.permission.findMany({
      where: {
        entity: entity,
      },
      include: {
        rolePermissions: true,
      },
    });

    return permissions.map(permission => ({
      id: permission.name,
      action: this.mapPermissionNameToAction(permission.name),
      resource: `${permission.entity}::*`,
      description: permission.name,
      endpoints: [`${permission.httpVerb}:${permission.httpUrl}`],
    }));
  }

  /**
   * Get permissions for a specific role
   */
  async getPermissionsByRole(role: string): Promise<FarmPermission[]> {
    const permissions = await this.prisma.permission.findMany({
      include: {
        rolePermissions: {
          where: {
            role: role,
            effect: 'allow',
          },
        },
      },
    });

    return permissions
      .filter(p => p.rolePermissions.length > 0)
      .map(permission => ({
        id: permission.name,
        action: this.mapPermissionNameToAction(permission.name),
        resource: `${permission.entity}::*`,
        description: permission.name,
        endpoints: [`${permission.httpVerb}:${permission.httpUrl}`],
      }));
  }

  /**
   * Map permission name to action format
   */
  private mapPermissionNameToAction(permissionName: string): string {
    // Convert permission names to action format
    const actionMap: Record<string, string> = {
      'Create Farm': 'farm:Create',
      'Get All Farms': 'farm:List',
      'Get Farm': 'farm:Read',
      'Update Farm': 'farm:Update',
      'Delete Farm': 'farm:Delete',
      'Get Farm Weather': 'farm:Weather',
      'Create Device QR': 'farm:Devices',
      'Get Analytics': 'farm:Analytics',
      'Get Farm Metrics': 'farm:Analytics',
      'Create Sale Order': 'farm:Sales',
      'Get Cost Management': 'farm:Costs',
    };

    return actionMap[permissionName] || `${permissionName.toLowerCase().replace(/\s+/g, ':')}`;
  }

  /**
   * Map permission action to HTTP method and path
   */
  async mapPermissionToEndpoint(permission: string): Promise<{ method: string; path: string }[]> {
    const farmPermissions = await this.getAvailableFarmPermissions();
    const foundPermission = farmPermissions.find(p => p.action === permission);
    
    if (!foundPermission) {
      return [];
    }

    return foundPermission.endpoints.map(endpoint => {
      const [method, path] = endpoint.split(':');
      return { method, path };
    });
  }

  /**
   * Check if a user has permission for a specific action
   */
  async hasPermission(userId: string, requiredAction: string): Promise<boolean> {
    const userPermissions = await this.prisma.userPermission.findMany({
      where: {
        userId: userId,
      },
      include: {
        permission: true,
      },
    });

    // Check if user has explicit permission
    const hasExplicitPermission = userPermissions.some(up => 
      this.mapPermissionNameToAction(up.permission.name) === requiredAction && up.effect === 'allow'
    );

    if (hasExplicitPermission) {
      return true;
    }

    // Check role-based permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user) {
      // For now, we'll use a default role check since the User model doesn't have roles
      // In a real implementation, you'd get roles from user.orgs or a separate table
      const defaultRoles = ['OWNER', 'ADMIN']; // Default roles for testing
      
      // Check each role the user has
      for (const role of defaultRoles) {
        const rolePermissions = await this.prisma.permission.findMany({
          include: {
            rolePermissions: {
              where: {
                role: role,
                effect: 'allow',
              },
            },
          },
        });

        const hasRolePermission = rolePermissions.some(p => 
          this.mapPermissionNameToAction(p.name) === requiredAction && p.rolePermissions.length > 0
        );

        if (hasRolePermission) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Get all endpoints that a user can access based on their permissions
   */
  async getUserAccessibleEndpoints(userId: string): Promise<string[]> {
    const userPermissions = await this.prisma.userPermission.findMany({
      where: {
        userId: userId,
        effect: 'allow',
      },
      include: {
        permission: true,
      },
    });

    const allEndpoints: string[] = [];
    
    userPermissions.forEach(up => {
      const endpoint = `${up.permission.httpVerb}:${up.permission.httpUrl}`;
      if (!allEndpoints.includes(endpoint)) {
        allEndpoints.push(endpoint);
      }
    });

    return allEndpoints;
  }
} 