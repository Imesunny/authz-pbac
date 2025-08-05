/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CedarIntegrationService {
  private readonly logger = new Logger(CedarIntegrationService.name);
  private schema: any;
  private policies: any[];

  constructor(private readonly prisma: PrismaService) {
    this.loadCedarFiles();
  }

  private loadCedarFiles() {
    try {
      const schemaPath = path.join(process.cwd(), 'backend', 'opal', 'schemas', 'farm-schema.json');
      const policiesPath = path.join(process.cwd(), 'backend', 'opal', 'policies', 'farm-policies.json');
      
      if (fs.existsSync(schemaPath)) {
        this.schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
        this.logger.log('Loaded Cedar schema from:', schemaPath);
      }
      
      if (fs.existsSync(policiesPath)) {
        this.policies = JSON.parse(fs.readFileSync(policiesPath, 'utf8'));
        this.logger.log('Loaded Cedar policies from:', policiesPath);
      }
    } catch (error) {
      this.logger.error('Failed to load Cedar files:', error);
    }
  }

  /**
   * Evaluate permission using Cedar policies (Pure PBAC)
   */
  async evaluatePermission(
    principalId: string,
    action: string,
    resourceType: string,
    resourceId?: string
  ): Promise<boolean> {
    try {
      // 1. Load user from MongoDB
      const user = await this.prisma.user.findUnique({
        where: { id: principalId },
        include: { userPermissions: { include: { permission: true } } }
      });

      if (!user) {
        this.logger.debug(`User not found: ${principalId}`);
        return false;
      }

      // 2. Load resource from MongoDB if resourceId provided
      let resource = null;
      if (resourceId) {
        resource = await this.getResourceEntity(resourceType, resourceId);
      }

      // 3. Create Cedar entities (for future Cedar engine integration)
      // const cedarPrincipal = this.createCedarPrincipal(user);
      // const cedarResource = this.createCedarResource(resourceType, resource);

      // 4. Check explicit permissions first (Pure PBAC)
      const hasExplicitPermission = user.userPermissions.some(up => {
        const permissionAction = `${up.permission.httpVerb}:${up.permission.httpUrl}`;
        return permissionAction === action && up.permission.entity === resourceType;
      });

      if (hasExplicitPermission) {
        this.logger.debug(`Explicit permission granted: ${principalId} -> ${action} -> ${resourceType}`);
        return true;
      }

      // 5. Check if user is Owner (global access)
      if (user.orgs.some(org => org.assingedRoles.includes('OWNER'))) {
        this.logger.debug(`Owner access granted: ${principalId} -> ${action} -> ${resourceType}`);
        return true;
      }

      // 6. Check if user is Admin (org-scoped access)
      if (user.orgs.some(org => org.assingedRoles.includes('ADMIN'))) {
        const userOrgId = user.orgs[0]?.organisationId;
        if (resource && resource.organisationId === userOrgId) {
          this.logger.debug(`Admin access granted: ${principalId} -> ${action} -> ${resourceType}`);
          return true;
        }
      }

      // 7. Default deny (Pure PBAC)
      this.logger.debug(`Permission denied: ${principalId} -> ${action} -> ${resourceType}`);
      return false;
    } catch (error) {
      this.logger.error('Error evaluating permission:', error);
      return false;
    }
  }



  /**
   * Create Cedar principal entity
   */
  private createCedarPrincipal(user: any): any {
    return {
      type: 'User',
      id: user.userId,
      attributes: {
        userId: user.userId,
        organisationId: user.orgs[0]?.organisationId,
        isOwner: user.orgs.some((org: any) => org.assingedRoles.includes('OWNER')),
        isAdmin: user.orgs.some((org: any) => org.assingedRoles.includes('ADMIN')),
        explicitPermissions: user.userPermissions.map((up: any) => `${up.permission.httpVerb}:${up.permission.httpUrl}`)
      }
    };
  }

  /**
   * Create Cedar resource entity
   */
  private createCedarResource(resourceType: string, resource: any): any {
    if (!resource) {
      return {
        type: resourceType,
        id: '*',
        attributes: {}
      };
    }

    return {
      type: resourceType,
      id: resource.id,
      attributes: {
        ...resource,
        organisationId: resource.organisationId
      }
    };
  }

  /**
   * Get resource entity
   */
  private async getResourceEntity(resourceType: string, resourceId: string): Promise<any> {
    try {
      switch (resourceType) {
        case 'Farm':
          return await this.prisma.farm.findUnique({ where: { id: resourceId } });
        case 'User':
          return await this.prisma.user.findUnique({ where: { id: resourceId } });
        default:
          return null;
      }
    } catch (error) {
      this.logger.error(`Error getting resource entity: ${resourceType}:${resourceId}`, error);
      return null;
    }
  }

  /**
   * Get available permissions for a resource type
   */
  async getAvailablePermissions(resourceType: string): Promise<any[]> {
    try {
      const permissions = await this.prisma.permission.findMany({
        where: {
          entity: resourceType
        },
        select: {
          id: true,
          name: true,
          entity: true,
          httpVerb: true,
          httpUrl: true
        }
      });

      return permissions.map(perm => ({
        id: perm.id,
        name: perm.name,
        resource: perm.entity,
        action: `${perm.httpVerb}:${perm.httpUrl}`,
        description: perm.name
      }));
    } catch (error) {
      this.logger.error('Error getting available permissions:', error);
      return [];
    }
  }

  /**
   * Assign permissions to user
   */
  async assignPermissionsToUser(userId: string, permissions: string[], effect: 'allow' | 'deny' = 'allow'): Promise<void> {
    try {
      for (const permissionId of permissions) {
        await this.prisma.userPermission.create({
          data: {
            userId,
            permissionId,
            effect
          }
        });
      }
      this.logger.log(`Assigned ${permissions.length} permissions to user ${userId}`);
    } catch (error) {
      this.logger.error('Error assigning permissions to user:', error);
      throw error;
    }
  }

  /**
   * Remove permissions from user
   */
  async removePermissionsFromUser(userId: string, permissions: string[]): Promise<void> {
    try {
      await this.prisma.userPermission.deleteMany({
        where: {
          userId,
          permissionId: {
            in: permissions
          }
        }
      });
      this.logger.log(`Removed ${permissions.length} permissions from user ${userId}`);
    } catch (error) {
      this.logger.error('Error removing permissions from user:', error);
      throw error;
    }
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(userId: string): Promise<any[]> {
    try {
      const userPermissions = await this.prisma.userPermission.findMany({
        where: { userId },
        include: {
          permission: true
        }
      });

      return userPermissions.map(up => ({
        id: up.id,
        permissionId: up.permissionId,
        effect: up.effect,
        permission: {
          id: up.permission.id,
          name: up.permission.name,
          entity: up.permission.entity,
          httpVerb: up.permission.httpVerb,
          httpUrl: up.permission.httpUrl
        }
      }));
    } catch (error) {
      this.logger.error('Error getting user permissions:', error);
      return [];
    }
  }
} 