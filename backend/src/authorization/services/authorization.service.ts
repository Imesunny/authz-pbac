import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class AuthorizationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Check if user has permission for a specific action
   */
  async hasPermission(userId: string, action: string, resource: string): Promise<boolean> {
    // Check user-specific permissions first
    const userPermissions = await this.prisma.userPermission.findMany({
      where: {
        userId: userId,
        effect: 'allow',
      },
      include: {
        permission: true,
      },
    });

    // Check if user has explicit permission for this action
    const hasExplicitPermission = userPermissions.some(up => {
      const permissionAction = this.mapPermissionNameToAction(up.permission.name);
      return permissionAction === action && up.permission.entity === resource;
    });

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
          where: {
            entity: resource,
          },
          include: {
            rolePermissions: {
              where: {
                role: role,
                effect: 'allow',
              },
            },
          },
        });

        const hasRolePermission = rolePermissions.some(p => {
          const permissionAction = this.mapPermissionNameToAction(p.name);
          return permissionAction === action && p.rolePermissions.length > 0;
        });

        if (hasRolePermission) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Map permission name to action format
   */
  private mapPermissionNameToAction(permissionName: string): string {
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
} 