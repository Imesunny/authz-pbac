import { post, put, get } from '../utilities/httpClient';

export interface Permission {
  resource: string;
  action: string;
  effect: 'allow' | 'deny';
  conditions?: {
    organisationId?: string;
    farmId?: string;
    custom?: Record<string, unknown>;
  };
  metadata?: {
    description?: string;
    category?: string;
  };
}

export interface CreateUserWithPermissionsRequest {
  userData: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    organisationId: string;
    roles: string[];
  };
  permissions: Permission[];
}

export interface UpdateUserPermissionsRequest {
  userId: string;
  permissions: Permission[];
}

export class PermissionService {
  // Create user with permissions
  static async createUserWithPermissions(data: CreateUserWithPermissionsRequest) {
    try {
      const response = await post('/v2/users/with-permissions', data);
      return { success: !response.code, data: response };
    } catch (error: any) {
      return { success: false, data: { error: error.message } };
    }
  }

  // Update user permissions
  static async updateUserPermissions(userId: string, permissions: Permission[]) {
    try {
      const response = await put(`/v2/users/${userId}/permissions`, { permissions });
      return { success: !response.code, data: response };
    } catch (error: any) {
      return { success: false, data: { error: error.message } };
    }
  }

  // Fetch user permissions
  static async fetchUserPermissions(userId: string) {
    try {
      const response = await get(`/v2/users/${userId}/permissions`);
      return { success: !response.code, data: response };
    } catch (error: any) {
      return { success: false, data: { error: error.message } };
    }
  }

  // Get available permissions for a resource
  static async getAvailablePermissions(resourceType: string = 'Farm') {
    try {
      const response = await get('/v2/users/permissions/available');
      console.log('Available permissions response:', response);
      return { success: !response.code, data: response.data || response };
    } catch (error: any) {
      console.error('Error fetching available permissions:', error);
      return { success: false, data: { error: error.message } };
    }
  }

  // Get permission templates
  static async getPermissionTemplates() {
    try {
      const response = await get('/v2/permissions/farm/templates');
      return { success: !response.code, data: response.data || response };
    } catch (error: any) {
      return { success: false, data: { error: error.message } };
    }
  }

  // Get runtime permissions (for dynamic endpoint discovery)
  static async getRuntimePermissions() {
    try {
      const response = await get('/v2/permissions/all/grouped');
      return { success: !response.code, data: response.data || response };
    } catch (error: any) {
      return { success: false, data: { error: error.message } };
    }
  }
}

export default PermissionService; 