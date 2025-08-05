import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { CedarIntegrationService } from '../services/cedar-integration.service';

@Controller('cedar-integration')
export class CedarIntegrationController {
  constructor(private readonly cedarService: CedarIntegrationService) {}

  @Post('check-authorization')
  @HttpCode(HttpStatus.OK)
  async checkAuthorization(
    @Body() data: {
      userId: string;
      action: string;
      resource: string;
      context?: Record<string, any>;
    },
  ) {
    const isAuthorized = await this.cedarService.isAuthorized(
      data.userId,
      data.action,
      data.resource,
      data.context,
    );

    return {
      success: true,
      data: {
        userId: data.userId,
        action: data.action,
        resource: data.resource,
        isAuthorized,
        timestamp: new Date().toISOString(),
      },
    };
  }

  @Post('sync-user/:userId')
  @HttpCode(HttpStatus.OK)
  async syncUserToCedar(@Param('userId') userId: string) {
    await this.cedarService.syncUserEntity(userId);
    return {
      success: true,
      message: `User ${userId} synced to Cedar`,
    };
  }

  @Post('sync-farm/:farmId')
  @HttpCode(HttpStatus.OK)
  async syncFarmToCedar(@Param('farmId') farmId: string) {
    await this.cedarService.syncFarmEntity(farmId);
    return {
      success: true,
      message: `Farm ${farmId} synced to Cedar`,
    };
  }

  @Post('sync-all-permissions')
  @HttpCode(HttpStatus.OK)
  async syncAllPermissionsToCedar() {
    await this.cedarService.syncAllPermissionsToCedar();
    return {
      success: true,
      message: 'All permissions synced to Cedar',
    };
  }

  @Get('health')
  @HttpCode(HttpStatus.OK)
  async healthCheck() {
    const isHealthy = await this.cedarService.healthCheck();
    return {
      success: true,
      data: {
        cedarHealthy: isHealthy,
        timestamp: new Date().toISOString(),
      },
    };
  }

  @Post('batch-check')
  @HttpCode(HttpStatus.OK)
  async batchAuthorizationCheck(
    @Body() requests: Array<{
      userId: string;
      action: string;
      resource: string;
      context?: Record<string, any>;
    }>,
  ) {
    const results = await this.cedarService.batchIsAuthorized(requests);
    
    return {
      success: true,
      data: requests.map((req, index) => ({
        ...req,
        isAuthorized: results[index],
      })),
    };
  }
} 