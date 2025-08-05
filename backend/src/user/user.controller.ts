import {
  Controller,
  Body,
  Get,
  Post,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
} from '@nestjs/common';
import { UserService } from '@user/user.service';
import {
  CreateOrgUserDto,
  UserResponseDto,
  UpdateUserDto,
} from '@user/dto/create.user.dto';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { UserEntity } from '@user/entity/user.entity';
import { UserMapper } from '@user/mapper/user.mapper';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { PermissionImportService } from '../authorization/services/permission-import.service';
import { CedarIntegrationService } from '../authorization/services/cedar-integration.service';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly permissionService: PermissionImportService,
    private readonly cedarService: CedarIntegrationService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() user: CreateOrgUserDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<UserEntity> {
    const dbUser = await this.userService.createOrgUser(
      currentUser.idUser,
      currentUser.organisationId,
      UserMapper.toCognitoEntity(user, currentUser.organisationId),
      user.roles,
    );
    return UserMapper.toUpdateUserResponse(dbUser, user);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getOrgUsers(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<UserResponseDto[]> {
    console.log('Getting org users for:', currentUser);
    const users = await this.userService.getOrgUsers(currentUser);
    console.log('Found users:', users.length);
    return users;
  }

  @Get(':userId')
  @HttpCode(HttpStatus.OK)
  async getUser(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<UserEntity> {
    return this.userService.getUser(userId, currentUser.organisationId);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<void> {
    this.userService.deleteUser(userId, currentUser.organisationId);
  }

  @Put(':userId')
  @HttpCode(HttpStatus.OK)
  async updateUser(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: ReqUser,
    @Body() user: UpdateUserDto,
  ): Promise<UserResponseDto> {
    await this.userService.updateUser(userId, currentUser.organisationId, user);

    return this.userService.getUser(userId, currentUser.organisationId);
  }

  @Post('with-permissions')
  @HttpCode(HttpStatus.CREATED)
  async createUserWithPermissions(
    @Body() data: { userData: CreateOrgUserDto; permissions: any[] },
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ success: boolean; data: any; message: string }> {
    try {
      // Debug the current user context
      console.log('Current user context:', currentUser);
      
      // Provide fallback values for API key authentication
      const organisationId = currentUser?.organisationId || 'or5c4b170e'; // Use a default org ID
      const idUser = currentUser?.idUser || 'api-key-user';
      
      console.log('Using organisationId:', organisationId);
      console.log('Using idUser:', idUser);
      
      // Create the user with pure PBAC (no roles required)
      console.log('Creating user with PBAC permissions');
      const dbUser = await this.userService.createOrgUser(
        idUser,
        organisationId,
        UserMapper.toCognitoEntity(data.userData, organisationId),
        [], // No roles - pure PBAC
      );

      let assignedPermissions: any[] = [];
      
      // Assign permissions to the user
      if (data.permissions && data.permissions.length > 0 && dbUser.id) {
        const permissionNames = data.permissions.map(p => p.action);
        
        // Try to assign permissions
        try {
          await this.permissionService.assignPermissionsToUser(dbUser.id, permissionNames, 'allow');
          
          // Get the assigned permissions for response
          assignedPermissions = await this.permissionService.getUserPermissions(dbUser.id);
        } catch (permissionError) {
          console.error('Error assigning permissions:', permissionError);
          // Continue with user creation even if permission assignment fails
        }
      }

      return {
        success: true,
        data: {
          user: UserMapper.toUpdateUserResponse(dbUser, data.userData),
          assignedPermissions: assignedPermissions,
        },
        message: 'User created successfully with permissions'
      };
    } catch (error) {
      console.error('Full error details:', error);
      return {
        success: false,
        data: null,
        message: error.message || 'Failed to create user with permissions'
      };
    }
  }

  @Put(':userId/permissions')
  @HttpCode(HttpStatus.OK)
  async updateUserPermissions(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: ReqUser,
    @Body() data: { permissions: any[] },
  ): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      console.log('Updating permissions for user:', userId);
      console.log('Permissions data:', data.permissions);

      if (data.permissions && data.permissions.length > 0) {
        // Extract actions from the permissions
        const permissionActions = data.permissions.map(p => p.action);
        console.log('Permission actions:', permissionActions);

        // Remove existing permissions first
        await this.permissionService.removePermissionsFromUser(userId, permissionActions);

        // Add new permissions
        await this.permissionService.assignPermissionsToUser(userId, permissionActions, 'allow');

        // Get updated permissions for response
        const updatedPermissions = await this.permissionService.getUserPermissions(userId);

        return {
          success: true,
          message: 'Permissions updated successfully',
          data: {
            permissions: updatedPermissions,
          },
        };
      }

      return { success: true, message: 'No permissions to update' };

    } catch (error) {
      console.error('Error updating user permissions:', error);
      return {
        success: false,
        message: `Failed to update permissions: ${error.message}`,
      };
    }
  }

    @Get(':userId/permissions')
  @HttpCode(HttpStatus.OK)
  async getUserPermissions(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ success: boolean; data: any[]; message: string }> {
    try {
      console.log('Getting permissions for user:', userId);

      const permissions = await this.cedarService.getUserPermissions(userId);

      // Convert database format to frontend format
      const formattedPermissions = permissions.map(up => ({
        resource: up.permission.entity,
        action: up.permission.httpVerb + ':' + up.permission.httpUrl,
        effect: up.effect,
        description: up.permission.name,
      }));

      console.log('Formatted permissions:', formattedPermissions);

      return {
        success: true,
        data: formattedPermissions,
        message: 'User permissions retrieved successfully'
      };
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch user permissions'
      };
    }
  }

  @Get('permissions/available')
  @HttpCode(HttpStatus.OK)
  async getAvailablePermissions(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ success: boolean; data: any[]; message: string }> {
    try {
      console.log('Getting available permissions for resource types');

      // Get permissions for all resource types
      const resourceTypes = ['Farm', 'User', 'Device', 'Sensor', 'Task', 'Inventory', 'Product', 'Analytics'];
      const allPermissions = [];

      for (const resourceType of resourceTypes) {
        const permissions = await this.cedarService.getAvailablePermissions(resourceType);
        allPermissions.push(...permissions);
      }

      console.log('Available permissions:', allPermissions.length);

      return {
        success: true,
        data: allPermissions,
        message: 'Available permissions retrieved successfully'
      };
    } catch (error) {
      console.error('Error fetching available permissions:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch available permissions'
      };
    }
  }
}
