import React, { useState, useEffect } from 'react';
import { Card, Checkbox, Select, Space, Typography, Alert, Button, Tag, Row, Col } from 'antd';
import { LockOutlined, UnlockOutlined, EyeOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

// PBAC Farm Resource Permissions - Based on Cedar policies
const FARM_PERMISSIONS = [
  {
    key: 'GET:/v2/farms',
    label: 'View All Farms',
    description: 'List and view all farms in the organization',
    category: 'Read',
    method: 'GET',
    endpoint: '/v2/farms'
  },
  {
    key: 'GET:/v2/farms/{farmId}',
    label: 'View Specific Farm',
    description: 'View details of a specific farm',
    category: 'Read',
    method: 'GET',
    endpoint: '/v2/farms/{farmId}'
  },
  {
    key: 'GET:/v2/farms/{farmId}/weather',
    label: 'View Farm Weather',
    description: 'Access weather data for a specific farm',
    category: 'Read',
    method: 'GET',
    endpoint: '/v2/farms/{farmId}/weather'
  },
  {
    key: 'POST:/v2/farms',
    label: 'Create Farm',
    description: 'Create new farms in the organization',
    category: 'Write',
    method: 'POST',
    endpoint: '/v2/farms'
  },
  {
    key: 'PUT:/v2/farms/{farmId}',
    label: 'Update Farm',
    description: 'Modify existing farm details',
    category: 'Write',
    method: 'PUT',
    endpoint: '/v2/farms/{farmId}'
  },
  {
    key: 'DELETE:/v2/farms/{farmId}',
    label: 'Delete Farm',
    description: 'Remove farms from the organization',
    category: 'Write',
    method: 'DELETE',
    endpoint: '/v2/farms/{farmId}'
  },
  {
    key: 'POST:/v2/farms/{farmId}/device/{deviceId}/qr-code',
    label: 'Generate QR Codes',
    description: 'Generate QR codes for farm devices',
    category: 'Device Management',
    method: 'POST',
    endpoint: '/v2/farms/{farmId}/device/{deviceId}/qr-code'
  }
];

// Permission Categories
const PERMISSION_CATEGORIES = [
  { key: 'Read', label: 'Read Permissions', color: 'blue' },
  { key: 'Write', label: 'Write Permissions', color: 'green' },
  { key: 'Device Management', label: 'Device Management', color: 'orange' }
];

interface Permission {
  resource: string;
  action: string;
  effect: 'allow' | 'deny';
  conditions?: {
    organisationId?: string;
    farmId?: string;
    custom?: Record<string, any>;
  };
  metadata?: {
    description?: string;
    category?: string;
  };
}

interface PermissionAssignmentProps {
  organisationId: string;
  onPermissionsChange: (permissions: Permission[]) => void;
  initialPermissions?: Permission[];
}

const PermissionAssignment: React.FC<PermissionAssignmentProps> = ({
  organisationId,
  onPermissionsChange,
  initialPermissions = []
}) => {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [permissionMode, setPermissionMode] = useState<'custom' | 'template'>('custom');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Permission Templates (like AWS IAM managed policies)
  const permissionTemplates = [
    {
      name: 'FarmReadOnly',
      label: 'Farm Read-Only Access',
      description: 'Can only view farms and weather data',
      permissions: ['GET:/v2/farms', 'GET:/v2/farms/{farmId}', 'GET:/v2/farms/{farmId}/weather']
    },
    {
      name: 'FarmManager',
      label: 'Farm Manager Access',
      description: 'Can view, update farms and manage devices',
      permissions: ['GET:/v2/farms', 'GET:/v2/farms/{farmId}', 'GET:/v2/farms/{farmId}/weather', 'PUT:/v2/farms/{farmId}', 'POST:/v2/farms/{farmId}/device/{deviceId}/qr-code']
    },
    {
      name: 'FarmFullAccess',
      label: 'Farm Full Access',
      description: 'Complete control over farms including create and delete',
      permissions: ['GET:/v2/farms', 'GET:/v2/farms/{farmId}', 'GET:/v2/farms/{farmId}/weather', 'POST:/v2/farms', 'PUT:/v2/farms/{farmId}', 'DELETE:/v2/farms/{farmId}', 'POST:/v2/farms/{farmId}/device/{deviceId}/qr-code']
    },
    {
      name: 'WeatherSpecialist',
      label: 'Weather Specialist',
      description: 'Access to weather data only',
      permissions: ['GET:/v2/farms/{farmId}/weather']
    },
    {
      name: 'DeviceManager',
      label: 'Device Manager',
      description: 'Can manage farm devices and generate QR codes',
      permissions: ['GET:/v2/farms', 'GET:/v2/farms/{farmId}', 'POST:/v2/farms/{farmId}/device/{deviceId}/qr-code']
    }
  ];

  useEffect(() => {
    // Initialize with existing permissions if provided
    if (initialPermissions.length > 0) {
      const existingPermissionKeys = initialPermissions.map(p => p.action);
      setSelectedPermissions(existingPermissionKeys);
    }
  }, [initialPermissions]);

  useEffect(() => {
    // Convert selected permissions to Permission objects and notify parent
    const permissions: Permission[] = selectedPermissions.map(permissionKey => {
      const permissionInfo = FARM_PERMISSIONS.find(p => p.key === permissionKey);
      return {
        resource: 'Farm',
        action: permissionKey,
        effect: 'allow',
        conditions: {
          organisationId: organisationId
        },
        metadata: {
          description: permissionInfo?.description,
          category: permissionInfo?.category
        }
      };
    });

    onPermissionsChange(permissions);
  }, [selectedPermissions, organisationId, onPermissionsChange]);

  const handlePermissionChange = (permissionKey: string, checked: boolean) => {
    if (checked) {
      setSelectedPermissions([...selectedPermissions, permissionKey]);
    } else {
      setSelectedPermissions(selectedPermissions.filter(p => p !== permissionKey));
    }
  };

  const handleTemplateChange = (templateName: string) => {
    const template = permissionTemplates.find(t => t.name === templateName);
    if (template) {
      setSelectedPermissions(template.permissions);
      setSelectedTemplate(templateName);
    }
  };

  const getPermissionIcon = (method: string) => {
    switch (method) {
      case 'GET': return <EyeOutlined />;
      case 'POST': return <PlusOutlined />;
      case 'PUT': return <EditOutlined />;
      case 'DELETE': return <DeleteOutlined />;
      default: return <LockOutlined />;
    }
  };

  const getPermissionColor = (category: string) => {
    switch (category) {
      case 'Read': return 'blue';
      case 'Write': return 'green';
      case 'Device Management': return 'orange';
      default: return 'default';
    }
  };

  const groupedPermissions = FARM_PERMISSIONS.reduce((acc, permission) => {
    const category = permission.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(permission);
    return acc;
  }, {} as Record<string, typeof FARM_PERMISSIONS>);

  return (
    <div>
      

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>Permission Assignment Mode:</Text>
          </div>
          <Space>
            <Button
              type={permissionMode === 'template' ? 'primary' : 'default'}
              onClick={() => setPermissionMode('template')}
            >
              Use Templates
            </Button>
            <Button
              type={permissionMode === 'custom' ? 'primary' : 'default'}
              onClick={() => setPermissionMode('custom')}
            >
              Custom Permissions
            </Button>
          </Space>
        </Space>
      </Card>

      {permissionMode === 'template' && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <Text strong>Select Permission Template:</Text>
          </div>
          <Select
            placeholder="Choose a permission template"
            value={selectedTemplate}
            onChange={handleTemplateChange}
            style={{ width: '100%' }}
          >
            {permissionTemplates.map(template => (
              <Option key={template.name} value={template.name}>
                <div>
                  <Text strong>{template.label}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {template.description}
                  </Text>
                </div>
              </Option>
            ))}
          </Select>
        </Card>
      )}

      <Card title="Farm Resource Permissions" size="small">
        {Object.entries(groupedPermissions).map(([category, permissions]) => (
          <div key={category} style={{ marginBottom: 24 }}>
            <Title level={5} style={{ marginBottom: 12 }}>
              <Tag color={getPermissionColor(category)}>
                {PERMISSION_CATEGORIES.find(c => c.key === category)?.label || category}
              </Tag>
            </Title>
            
            <Row gutter={[16, 8]}>
              {permissions.map((permission) => (
                <Col span={24} key={permission.key}>
                  <Card 
                    size="small" 
                    style={{ 
                      backgroundColor: selectedPermissions.includes(permission.key) ? '#f6ffed' : '#fafafa',
                      border: selectedPermissions.includes(permission.key) ? '1px solid #52c41a' : '1px solid #d9d9d9'
                    }}
                  >
                    <Space>
                      {getPermissionIcon(permission.method)}
                      <div style={{ flex: 1 }}>
                        <Text strong>
                          {permission.label}
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {permission.description}
                        </Text>
                        <br />
                        <Text code style={{ fontSize: '11px' }}>
                          {permission.method} {permission.endpoint}
                        </Text>
                      </div>
                      <Checkbox
                        checked={selectedPermissions.includes(permission.key)}
                        onChange={(e) => handlePermissionChange(permission.key, e.target.checked)}
                      >
                        {selectedPermissions.includes(permission.key) ? (
                          <Space>
                            <UnlockOutlined style={{ color: '#52c41a' }} />
                            <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>Allowed</Text>
                          </Space>
                        ) : (
                          <Space>
                            <LockOutlined style={{ color: '#ff4d4f' }} />
                            <Text style={{ color: '#ff4d4f', fontWeight: 'bold' }}>Denied</Text>
                          </Space>
                        )}
                      </Checkbox>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        ))}
      </Card>

      {selectedPermissions.length > 0 && (
        <Card 
          title={`Selected Permissions (${selectedPermissions.length})`} 
          size="small"
          style={{ marginTop: 16 }}
        >
          <Space wrap>
            {selectedPermissions.map(permission => {
              const permInfo = FARM_PERMISSIONS.find(p => p.key === permission);
              return (
                <Tag 
                  key={permission} 
                  color="green" 
                  closable
                  onClose={() => handlePermissionChange(permission, false)}
                >
                  {permInfo?.label || permission}
                </Tag>
              );
            })}
          </Space>
        </Card>
      )}
    </div>
  );
};

export default PermissionAssignment; 