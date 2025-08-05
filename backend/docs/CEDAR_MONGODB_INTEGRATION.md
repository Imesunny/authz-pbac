# 🔗 MongoDB Permissions + Cedar Integration

## 📋 **Overview**

This document explains how your MongoDB-stored permissions interact with Cedar policies for a comprehensive authorization system.

## 🏗️ **Architecture**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend        │    │   Cedar/OPAL    │
│   (React)       │    │   (NestJS)       │    │   Server        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   User Request  │    │   EnhancedAuth   │    │   Cedar Policy  │
│   (API Call)    │    │   Guard          │    │   Evaluation    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │   MongoDB        │
                       │   Permissions    │
                       │   (162 entries)  │
                       └──────────────────┘
```

## 🔄 **How It Works**

### **1. Request Flow**

```typescript
// 1. User makes API request
GET /v2/farms/123

// 2. EnhancedAuthGuard intercepts
const isAuthorized = await cedarService.isAuthorized(
  userId,           // "user-123"
  action,           // "farm:read" 
  resource,         // "Farm::*"
  context           // { method: "GET", path: "/farms/123" }
);
```

### **2. Authorization Check Priority**

```typescript
async isAuthorized(userId, action, resource, context) {
  // 1. Check explicit user permissions from MongoDB
  const userPermissions = await getUserPermissionsFromMongoDB(userId);
  if (hasExplicitPermission) return true;

  // 2. Check role-based permissions from MongoDB  
  const rolePermissions = await getRolePermissionsFromMongoDB(user);
  if (hasRolePermission) return true;

  // 3. Fallback to Cedar policies
  return await checkCedarPolicies(userId, action, resource, context);
}
```

## 📊 **MongoDB Permission Structure**

### **Permission Model**
```typescript
{
  id: "farm:Create",
  name: "Create Farm",
  entity: "Farm",
  httpVerb: "POST", 
  httpUrl: "/v2/farms",
  description: "Create new farms",
  category: "Farm Management"
}
```

### **UserPermission Model**
```typescript
{
  userId: "user-123",
  permissionId: "farm:Create", 
  effect: "allow",
  createdAt: "2024-01-01T00:00:00Z"
}
```

### **RolePermission Model**
```typescript
{
  role: "OWNER",
  permissionId: "farm:Create",
  effect: "allow",
  createdAt: "2024-01-01T00:00:00Z"
}
```

## 🎯 **Cedar Policy Integration**

### **Cedar Policy Format**
```json
{
  "principal": "role::OWNER",
  "action": "farm:create", 
  "resource": "Farm::*",
  "effect": "allow",
  "conditions": {
    "organisationId": "org-123"
  }
}
```

### **Cedar Entity Sync**
```typescript
// Sync user permissions to Cedar
const userEntity = {
  uid: "user::user-123",
  attrs: {
    permissions: [
      { action: "farm:create", resource: "Farm::*", effect: "allow" },
      { action: "farm:read", resource: "Farm::*", effect: "allow" }
    ]
  }
};
```

## 🚀 **API Endpoints**

### **Authorization Check**
```bash
POST /v2/cedar-integration/check-authorization
{
  "userId": "user-123",
  "action": "farm:create", 
  "resource": "Farm::*",
  "context": {
    "organisationId": "org-123",
    "farmId": "farm-456"
  }
}
```

### **Sync Permissions to Cedar**
```bash
POST /v2/cedar-integration/sync-all-permissions
# Syncs all 162 MongoDB permissions to Cedar policies
```

### **Health Check**
```bash
GET /v2/cedar-integration/health
# Checks if Cedar/OPAL server is available
```

## 🔧 **Configuration**

### **Environment Variables**
```bash
# Cedar/OPAL Server URL
OPAL_SERVER_URL=http://localhost:8181

# MongoDB Connection (already configured)
DATABASE_URL=mongodb+srv://service:eur2PpvAl4VjXvVF@api-server-sandbox.nftfoav.mongodb.net/growloc
```

### **Guard Configuration**
```typescript
// In app.module.ts
{
  provide: APP_GUARD,
  useClass: EnhancedAuthGuard,
}
```

## 📈 **Benefits**

### **1. Hybrid Approach**
- ✅ **MongoDB**: Fast, simple permission checks
- ✅ **Cedar**: Complex, conditional policies
- ✅ **Fallback**: Graceful degradation

### **2. Performance**
- ✅ **Caching**: MongoDB queries are cached
- ✅ **Batch Operations**: Multiple checks in one request
- ✅ **Lazy Loading**: Permissions loaded on-demand

### **3. Flexibility**
- ✅ **Explicit Permissions**: Direct user assignments
- ✅ **Role-Based**: Inherited from roles
- ✅ **Conditional**: Complex Cedar policies
- ✅ **Context-Aware**: Dynamic authorization

## 🧪 **Testing**

### **Test User Creation with Permissions**
```bash
# 1. Create user with permissions
POST /v2/users/with-permissions
{
  "userData": {
    "firstName": "John",
    "lastName": "Doe", 
    "phone": "1234567890",
    "roles": ["FARM_MANAGER"]
  },
  "permissions": [
    { "action": "farm:create", "resource": "Farm::*", "effect": "allow" },
    { "action": "farm:read", "resource": "Farm::*", "effect": "allow" }
  ]
}

# 2. Test authorization
POST /v2/cedar-integration/check-authorization
{
  "userId": "created-user-id",
  "action": "farm:create",
  "resource": "Farm::*"
}
```

### **Test Role-Based Authorization**
```bash
# Test OWNER role permissions
POST /v2/cedar-integration/check-authorization
{
  "userId": "owner-user-id", 
  "action": "farm:delete",
  "resource": "Farm::*"
}
```

## 🔍 **Monitoring & Debugging**

### **Logs to Watch**
```bash
# Authorization decisions
[EnhancedAuthGuard] Access denied for user user-123 to farm:delete on Farm::*

# Cedar sync status  
[CedarIntegrationService] Synced user user-123 to Cedar
[CedarIntegrationService] Synced all permissions to Cedar

# Health checks
[CedarIntegrationService] Cedar health check failed: connect ECONNREFUSED
```

### **Database Queries**
```sql
-- Check user permissions
SELECT * FROM UserPermission WHERE userId = 'user-123';

-- Check role permissions  
SELECT * FROM RolePermission WHERE role = 'OWNER';

-- Check all permissions
SELECT * FROM Permission WHERE entity = 'Farm';
```

## 🚨 **Error Handling**

### **Fail-Secure Strategy**
```typescript
// If Cedar server is down, fall back to MongoDB
if (cedarHealthCheck() === false) {
  return checkMongoDBPermissions(userId, action, resource);
}

// If MongoDB is down, deny access
if (mongoDBHealthCheck() === false) {
  return false; // Deny access
}
```

### **Graceful Degradation**
1. **Cedar Available**: Full policy evaluation
2. **Cedar Unavailable**: MongoDB-only checks
3. **MongoDB Unavailable**: Deny all access

## 📚 **Next Steps**

1. **Deploy OPAL Server**: Set up Cedar policy server
2. **Import Policies**: Sync MongoDB permissions to Cedar
3. **Test Integration**: Verify authorization flow
4. **Monitor Performance**: Track authorization latency
5. **Add Complex Policies**: Implement conditional authorization

## 🎯 **Summary**

Your MongoDB permissions now integrate seamlessly with Cedar policies:

- **162 permissions** stored in MongoDB
- **Role-based access** control
- **Explicit user permissions** 
- **Cedar fallback** for complex policies
- **AWS IAM-like** authorization model
- **Fail-secure** error handling

The system provides both simplicity (MongoDB) and power (Cedar) for comprehensive authorization! 🚀 