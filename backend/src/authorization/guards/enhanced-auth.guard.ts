import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { CedarIntegrationService } from '../services/cedar-integration.service';

@Injectable()
export class EnhancedAuthGuard extends AuthGuard(['jwt', 'api-key']) {
  private readonly logger = new Logger(EnhancedAuthGuard.name);

  constructor(
    private reflector: Reflector,
    private cedarService: CedarIntegrationService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // First, run the standard authentication
    const authResult = await super.canActivate(context);
    if (!authResult) {
      return false;
    }

    // Get the request and user
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      this.logger.warn('No user found in request');
      return false;
    }

    // Skip Cedar authorization for certain endpoints
    const skipCedarEndpoints = [
      'POST /v2/users',
      'POST /v2/users/with-permissions',
      'GET /v2/permissions',
      'POST /v2/authorization/import-permissions',
    ];

    const currentEndpoint = `${request.method} ${request.route?.path || request.url}`;
    if (skipCedarEndpoints.some(endpoint => currentEndpoint.includes(endpoint))) {
      this.logger.debug(`Skipping Cedar authorization for endpoint: ${currentEndpoint}`);
      return true;
    }

    // Check Cedar authorization
    return await this.checkCedarAuthorization(request, user);
  }

  private async checkCedarAuthorization(request: any, user: any): Promise<boolean> {
    try {
      const action = this.getActionFromRequest(request);
      const resource = this.getResourceFromRequest(request);

      if (!action || !resource) {
        this.logger.warn('Could not determine action or resource from request');
        return true; // Allow if we can't determine
      }

      // Use the integrated Cedar + MongoDB authorization
      const isAuthorized = await this.cedarService.isAuthorized(
        user.idUser,
        action,
        resource,
        {
          method: request.method,
          path: request.url,
          timestamp: new Date().toISOString(),
        }
      );

      if (!isAuthorized) {
        this.logger.warn(`Access denied for user ${user.idUser} to ${action} on ${resource}`);
      }

      return isAuthorized;
    } catch (error) {
      this.logger.error('Cedar authorization check failed:', error);
      // Fail-secure: deny access if there's an error
      return false;
    }
  }

  private getActionFromRequest(request: any): string {
    const method = request.method;
    const path = request.url;

    // Map HTTP methods to actions
    const actionMap: Record<string, string> = {
      'GET': 'read',
      'POST': 'create',
      'PUT': 'update',
      'PATCH': 'update',
      'DELETE': 'delete',
    };

    const baseAction = actionMap[method] || 'access';

    // Extract resource-specific action from path
    if (path.includes('/farms')) {
      return `farm:${baseAction}`;
    } else if (path.includes('/users')) {
      return `user:${baseAction}`;
    } else if (path.includes('/analytics')) {
      return `analytics:${baseAction}`;
    } else if (path.includes('/devices')) {
      return `device:${baseAction}`;
    } else if (path.includes('/sensors')) {
      return `sensor:${baseAction}`;
    }

    return `${baseAction}:${path.split('/')[2] || 'resource'}`;
  }

  private getResourceFromRequest(request: any): string {
    const path = request.url;
    
    // Extract resource type from path
    if (path.includes('/farms')) {
      return 'Farm::*';
    } else if (path.includes('/users')) {
      return 'User::*';
    } else if (path.includes('/analytics')) {
      return 'Analytics::*';
    } else if (path.includes('/devices')) {
      return 'Device::*';
    } else if (path.includes('/sensors')) {
      return 'Sensor::*';
    }

    return 'System::*';
  }
} 