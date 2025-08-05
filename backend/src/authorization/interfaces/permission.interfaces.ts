export interface Permission {
  action: string; // "GET:/v2/farms", "POST:/v2/farms/{farmId}"
  effect: "allow" | "deny";
  conditions?: {
    organisationMatch?: boolean;
    farmOwnership?: boolean;
    timeRestriction?: string;
    ipRestriction?: string[];
    customConditions?: Record<string, any>;
  };
}

export interface PermissionTemplate {
  id: string;
  name: string;
  description: string;
  resourceType: string;
  permissions: Permission[];
  isSystem: boolean;
  organisationId: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPermission {
  id: string;
  userId: string;
  organisationId: string;
  resourceType: string;
  resourceId?: string;
  permissions: Permission[];
  source: "direct" | "template" | "inherited";
  templateId?: string;
  assignedBy: string;
  assignedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}

export interface EndpointDefinition {
  path: string;
  method: string;
  action: string; // Standardized action name
  description: string;
  controller: string;
  handler: string;
  isPublic?: boolean;
}

export interface ResourceEndpointMapping {
  resourceType: string;
  endpoints: EndpointDefinition[];
  lastScanned: Date;
}

export interface AuthorizationRequest {
  principal: string; // "User::\"userId\""
  action: string;    // "GET:/v2/farms"
  resource: string;  // "Farm::\"farmId\"" or "Farm::\"*\""
  context: {
    authenticated: boolean;
    organisationId: string;
    [key: string]: any;
  };
}

export interface AuthorizationResult {
  decision: "allow" | "deny";
  reasons?: string[];
  diagnostics?: any;
}

export interface EffectivePermission {
  resourceType: string;
  resourceId?: string;
  permissions: Permission[];
  source: string;
  inheritedFrom?: string;
} 