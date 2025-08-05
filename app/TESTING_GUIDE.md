# 🧪 Frontend Permission Testing Guide

## 🎯 **Testing Custom Permissions with Allow/Deny**

### **Step 1: Access the User Management Page**
1. Open your browser and go to: `http://localhost:5173/users`
2. You should see the user management interface with:
   - List of existing users
   - "Add New User" button
   - "Manage Permissions" buttons for each user

### **Step 2: Test Permission Management for Existing User**
1. **Find an existing user** in the table
2. **Click "Manage Permissions"** button for that user
3. **You'll see a modal** with:
   - User information at the top
   - Permission categories (Read, Write, Device Management)
   - Individual permissions with Allow/Deny toggles

### **Step 3: Test Allow/Deny Functionality**

#### **🔵 Read Permissions (Blue)**
- ✅ **View All Farms** - Allow/Deny toggle
- ✅ **View Specific Farm** - Allow/Deny toggle  
- ✅ **View Farm Weather** - Allow/Deny toggle

#### **🟢 Write Permissions (Green)**
- ✅ **Create Farm** - Allow/Deny toggle
- ✅ **Update Farm** - Allow/Deny toggle
- ✅ **Delete Farm** - Allow/Deny toggle

#### **🟠 Device Management (Orange)**
- ✅ **Generate QR Codes** - Allow/Deny toggle

### **Step 4: Test Permission Assignment**

1. **Select a user** (e.g., "John Doe")
2. **Click "Manage Permissions"**
3. **Toggle permissions**:
   - ✅ **Allow** "View All Farms" (should show green)
   - ❌ **Deny** "Create Farm" (should show red)
   - ✅ **Allow** "View Farm Weather" (should show green)
4. **Click "Save Permissions"**
5. **Verify the changes** are saved

### **Step 5: Test Permission Templates**

1. **In the permission modal**, look for template dropdown
2. **Select different templates**:
   - **Farm Owner** - Full access
   - **Farm Manager** - Limited access
   - **Farm Viewer** - Read-only access
   - **Custom** - Manual selection

### **Step 6: Test Real-time Updates**

1. **Open browser console** (F12)
2. **Make permission changes**
3. **Watch for API calls** to:
   - `POST /v2/users/{userId}/permissions`
   - `GET /v2/users/{userId}/permissions`

### **Step 7: Test Authorization Flow**

1. **Create a test user** with specific permissions
2. **Try to access different endpoints**:
   - ✅ **Allowed permissions** should work
   - ❌ **Denied permissions** should return 403

## 🔍 **What to Look For**

### **✅ Success Indicators:**
- **Green checkmarks** for allowed permissions
- **Red X marks** for denied permissions
- **Success messages** when saving
- **Real-time updates** in the UI
- **Proper API calls** in network tab

### **❌ Error Indicators:**
- **Red error messages** for failed saves
- **Network errors** in console
- **Permission not updating** in UI
- **Backend 500 errors**

## 🎨 **UI Elements to Test**

### **Permission Toggles:**
- ✅ **Allow** - Should show green background
- ❌ **Deny** - Should show red background
- 🔄 **Toggle** - Should switch between states

### **Permission Categories:**
- 🔵 **Read** - Blue color, view permissions
- 🟢 **Write** - Green color, modify permissions  
- 🟠 **Device Management** - Orange color, device permissions

### **User Interface:**
- 👤 **User info** - Name, role, organization
- 📋 **Permission list** - Scrollable, searchable
- 💾 **Save button** - Should be enabled/disabled appropriately
- ❌ **Cancel button** - Should reset changes

## 🚀 **Advanced Testing**

### **Test Edge Cases:**
1. **No permissions selected** - Should show warning
2. **All permissions denied** - Should work correctly
3. **Mixed allow/deny** - Should handle properly
4. **Network failure** - Should show error message
5. **Invalid user** - Should handle gracefully

### **Test Performance:**
1. **Large permission list** - Should load quickly
2. **Multiple users** - Should handle concurrent updates
3. **Real-time sync** - Should update immediately

## 📊 **Expected Results**

### **For Allowed Permissions:**
```
✅ View All Farms - ALLOWED
✅ View Farm Weather - ALLOWED  
✅ Create Farm - ALLOWED
```

### **For Denied Permissions:**
```
❌ Delete Farm - DENIED
❌ Generate QR Codes - DENIED
```

### **API Response Example:**
```json
{
  "success": true,
  "data": {
    "userId": "user-123",
    "permissions": [
      {
        "action": "farm:read",
        "resource": "Farm::*",
        "effect": "allow"
      },
      {
        "action": "farm:create", 
        "resource": "Farm::*",
        "effect": "deny"
      }
    ]
  }
}
```

## 🔗 **Testing URLs**

- **Frontend**: `http://localhost:5173/users`
- **Backend Health**: `http://localhost:8000/v2/health`
- **User Permissions**: `http://localhost:8000/v2/users/{userId}/permissions`

## 🎯 **Success Criteria**

✅ **Frontend loads** without errors  
✅ **User list displays** correctly  
✅ **Permission modal opens** for existing users  
✅ **Allow/Deny toggles** work properly  
✅ **Permissions save** successfully  
✅ **Real-time updates** work  
✅ **Error handling** works correctly  
✅ **UI is responsive** and user-friendly  

---

**🎉 If all tests pass, your MongoDB + Cedar integration is working perfectly!** 