import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Typography, 
  Card, 
  message, 
  Steps,
  Row,
  Col,
  Tag,
  Checkbox,
  Alert,
  List
} from 'antd';
import { 
  UserAddOutlined, 
  CheckCircleOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { useAppDispatch } from '@/hooks/redux';
import UserActions from '@/redux/user/actions';
import requestingSelector from '@/redux/requesting/requestingSelector';
import { useAppSelector } from '@/hooks/redux';
import PermissionService from '@/services/permissionService';

const { Text } = Typography;
const { Option } = Select;
const { Step } = Steps;

interface Permission {
  action: string;
  effect: 'allow' | 'deny';
  resource: string;
}

interface FarmPermission {
  id: string;
  action: string;
  resource: string;
  description: string;
  isSelected: boolean;
}

interface PermissionTemplate {
  name: string;
  description: string;
  permissions: string[];
}

const AddUserButton: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  
  const loading = useAppSelector((state) =>
    requestingSelector(state, [UserActions.CREATE_USER_WITH_PERMISSIONS], "")
  );

  // State for permissions from API
  const [farmPermissions, setFarmPermissions] = useState<FarmPermission[]>([]);
  const [permissionTemplates, setPermissionTemplates] = useState<PermissionTemplate[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState<string>('FarmViewer');
  const [selectedPermissions, setSelectedPermissions] = useState<FarmPermission[]>([]);
  const [searchText, setSearchText] = useState('');

  // Fetch permissions from backend using Redux
  useEffect(() => {
    const fetchPermissions = async () => {
      setPermissionsLoading(true);
      try {
        // Fetch permissions using authenticated client
        const permissionsResult = await PermissionService.getAvailablePermissions();
        
        if (permissionsResult.success && permissionsResult.data) {
          const permissions = permissionsResult.data.map((perm: { id?: string; action: string; resource?: string; description?: string }) => ({
            id: perm.id || perm.action,
            action: perm.action,
            resource: perm.resource || 'Farm::*',
            description: perm.description || perm.action,
            isSelected: false,
          }));
          setFarmPermissions(permissions);
        } else {
          // Fallback to default permissions
          setFarmPermissions([
            { id: 'farm:Create', action: 'farm:Create', resource: 'Farm::*', description: 'Create new farms', isSelected: false },
            { id: 'farm:Read', action: 'farm:Read', resource: 'Farm::*', description: 'View farm details and data', isSelected: false },
            { id: 'farm:Update', action: 'farm:Update', resource: 'Farm::*', description: 'Modify farm settings and properties', isSelected: false },
            { id: 'farm:Delete', action: 'farm:Delete', resource: 'Farm::*', description: 'Delete farms', isSelected: false },
            { id: 'farm:List', action: 'farm:List', resource: 'Farm::*', description: 'List all farms', isSelected: false },
            { id: 'farm:Weather', action: 'farm:Weather', resource: 'Farm::*', description: 'Access farm weather data', isSelected: false },
            { id: 'farm:Analytics', action: 'farm:Analytics', resource: 'Farm::*', description: 'View farm analytics and reports', isSelected: false },
            { id: 'farm:Devices', action: 'farm:Devices', resource: 'Farm::*', description: 'Manage farm devices', isSelected: false },
            { id: 'farm:Sales', action: 'farm:Sales', resource: 'Farm::*', description: 'Manage farm sales and invoices', isSelected: false },
            { id: 'farm:Costs', action: 'farm:Costs', resource: 'Farm::*', description: 'View farm cost management', isSelected: false },
          ]);
        }

        // Fetch templates using authenticated client
        const templatesResult = await PermissionService.getPermissionTemplates();
        
        if (templatesResult.success && templatesResult.data) {
          setPermissionTemplates(templatesResult.data);
        } else {
          // Fallback templates
          setPermissionTemplates([
            {
              name: 'FarmOwner',
              description: 'Full access to manage farms and all farm resources',
              permissions: ['farm:Create', 'farm:Read', 'farm:Update', 'farm:Delete', 'farm:List', 'farm:Weather', 'farm:Analytics', 'farm:Devices', 'farm:Sales', 'farm:Costs']
            },
            {
              name: 'FarmManager',
              description: 'Manage farm operations and view farm data',
              permissions: ['farm:Read', 'farm:Update', 'farm:List', 'farm:Weather', 'farm:Analytics', 'farm:Devices', 'farm:Sales', 'farm:Costs']
            },
            {
              name: 'FarmViewer',
              description: 'Read-only access to farm data and resources',
              permissions: ['farm:Read', 'farm:List', 'farm:Weather', 'farm:Analytics']
            },
            {
              name: 'Custom',
              description: 'Select specific farm permissions',
              permissions: []
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching permissions:', error);
        message.error('Failed to load permissions. Using default permissions.');
        
        // Fallback to default permissions
        setFarmPermissions([
          { id: 'farm:Create', action: 'farm:Create', resource: 'Farm::*', description: 'Create new farms', isSelected: false },
          { id: 'farm:Read', action: 'farm:Read', resource: 'Farm::*', description: 'View farm details and data', isSelected: false },
          { id: 'farm:Update', action: 'farm:Update', resource: 'Farm::*', description: 'Modify farm settings and properties', isSelected: false },
          { id: 'farm:Delete', action: 'farm:Delete', resource: 'Farm::*', description: 'Delete farms', isSelected: false },
          { id: 'farm:List', action: 'farm:List', resource: 'Farm::*', description: 'List all farms', isSelected: false },
          { id: 'farm:Weather', action: 'farm:Weather', resource: 'Farm::*', description: 'Access farm weather data', isSelected: false },
          { id: 'farm:Analytics', action: 'farm:Analytics', resource: 'Farm::*', description: 'View farm analytics and reports', isSelected: false },
          { id: 'farm:Devices', action: 'farm:Devices', resource: 'Farm::*', description: 'Manage farm devices', isSelected: false },
          { id: 'farm:Sales', action: 'farm:Sales', resource: 'Farm::*', description: 'Manage farm sales and invoices', isSelected: false },
          { id: 'farm:Costs', action: 'farm:Costs', resource: 'Farm::*', description: 'View farm cost management', isSelected: false },
        ]);

        setPermissionTemplates([
          {
            name: 'FarmOwner',
            description: 'Full access to manage farms and all farm resources',
            permissions: ['farm:Create', 'farm:Read', 'farm:Update', 'farm:Delete', 'farm:List', 'farm:Weather', 'farm:Analytics', 'farm:Devices', 'farm:Sales', 'farm:Costs']
          },
          {
            name: 'FarmManager',
            description: 'Manage farm operations and view farm data',
            permissions: ['farm:Read', 'farm:Update', 'farm:List', 'farm:Weather', 'farm:Analytics', 'farm:Devices', 'farm:Sales', 'farm:Costs']
          },
          {
            name: 'FarmViewer',
            description: 'Read-only access to farm data and resources',
            permissions: ['farm:Read', 'farm:List', 'farm:Weather', 'farm:Analytics']
          },
          {
            name: 'Custom',
            description: 'Select specific farm permissions',
            permissions: []
          }
        ]);
      } finally {
        setPermissionsLoading(false);
      }
    };

    fetchPermissions();
  }, [dispatch]);

  const showModal = () => {
    setIsModalVisible(true);
    setCurrentStep(0);
    form.resetFields();
    setSelectedPermissions([]);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setCurrentStep(0);
    form.resetFields();
    setSelectedPermissions([]);
  };

  const handleNext = async () => {
    try {
      if (currentStep === 0) {
        console.log('Validating form fields...');
        console.log('Current form values:', form.getFieldsValue());
        const values = await form.validateFields(['firstName', 'lastName', 'phone', 'userType']);
        console.log('Form validation successful:', values);
        console.log('User type field value:', values.userType);
        setCurrentStep(1);
      } else if (currentStep === 1) {
        setCurrentStep(2);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Get permissions based on template selection
      let permissions: Permission[] = [];
      if (selectedTemplate === 'Custom') {
        permissions = selectedPermissions.map(perm => ({
          action: perm.action,
          effect: 'allow' as const,
          resource: perm.resource
        }));
      } else {
        const template = permissionTemplates.find(t => t.name === selectedTemplate);
        if (template) {
          permissions = template.permissions.map(perm => ({
            action: perm,
            effect: 'allow' as const,
            resource: 'Farm::*'
          }));
        }
      }

      // Create user with permissions using Redux
      console.log('Form values:', values);
      console.log('User type value:', values.userType);
      
      const userData = {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        userType: values.userType // PBAC user type
      };

      console.log('Creating user with data:', { userData, permissions });

      dispatch(UserActions.createUserWithPermissions({
        userData,
        permissions
      }));

      message.success('User created with permissions successfully!');
      handleCancel();
    } catch (error) {
      console.error('Error creating user:', error);
      message.error('Failed to create user with permissions');
    }
  };

  const handleTemplateChange = (templateName: string) => {
    setSelectedTemplate(templateName);
    if (templateName !== 'Custom') {
      setSelectedPermissions([]);
    }
  };

  const handlePermissionToggle = (permission: FarmPermission) => {
    const updatedPermissions = selectedPermissions.filter(p => p.id !== permission.id);
    if (updatedPermissions.length === selectedPermissions.length) {
      setSelectedPermissions([...selectedPermissions, { ...permission, isSelected: true }]);
    } else {
      setSelectedPermissions(updatedPermissions);
    }
  };

  const filteredPermissions = farmPermissions.filter(perm =>
    perm.description.toLowerCase().includes(searchText.toLowerCase()) ||
    perm.action.toLowerCase().includes(searchText.toLowerCase())
  );

  const steps = [
    {
      title: 'User Details',
      content: (
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="firstName"
                label="First Name"
                rules={[{ required: true, message: 'Please enter first name' }]}
              >
                <Input placeholder="Enter first name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="lastName"
                label="Last Name"
                rules={[{ required: true, message: 'Please enter last name' }]}
              >
                <Input placeholder="Enter last name" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[{ required: true, message: 'Please enter phone number' }]}
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
                        <Col span={12}>
              <Form.Item
                name="userType"
                label="User Type"
                rules={[{ required: true, message: 'Please select user type' }]}
              >
                <Select placeholder="Select user type">
                  <Option value="USER">Regular User</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      ),
    },
    {
      title: 'Permission Assignment',
      content: (
        <div>
          <Alert
            message="Permission Assignment"
            description="Select a permission template or create custom permissions for the new user."
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          
          <Card title="Permission Templates" style={{ marginBottom: 16 }}>
            <Select
              value={selectedTemplate}
              onChange={handleTemplateChange}
              style={{ width: '100%' }}
              placeholder="Select a permission template"
            >
              {permissionTemplates.map(template => (
                <Option key={template.name} value={template.name}>
                  <div>
                    <Text strong>{template.name}</Text>
                    <br />
                    <Text type="secondary">{template.description}</Text>
                  </div>
                </Option>
              ))}
            </Select>
          </Card>

          {selectedTemplate === 'Custom' && (
            <Card title="Custom Permissions">
              <Input
                placeholder="Search permissions..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ marginBottom: 16 }}
              />
              
              <List
                dataSource={filteredPermissions}
                renderItem={(permission) => (
                  <List.Item
                    actions={[
                      <Checkbox
                        key="select"
                        checked={selectedPermissions.some(p => p.id === permission.id)}
                        onChange={() => handlePermissionToggle(permission)}
                      />
                    ]}
                  >
                    <List.Item.Meta
                      title={permission.action}
                      description={permission.description}
                    />
                  </List.Item>
                )}
              />
            </Card>
          )}
        </div>
      ),
    },
    {
      title: 'Review & Create',
      content: (
        <div>
          <Alert
            message="Review User Details"
            description="Please review the user details and permissions before creating the account."
            type="success"
            showIcon
            style={{ marginBottom: 16 }}
          />
          
          <Card title="User Information" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Text strong>Name:</Text> {form.getFieldValue('firstName')} {form.getFieldValue('lastName')}
              </Col>
              <Col span={12}>
                <Text strong>Phone:</Text> {form.getFieldValue('phone')}
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 8 }}>
              <Col span={12}>
                <Text strong>Role:</Text> {form.getFieldValue('role')}
              </Col>
              <Col span={12}>
                <Text strong>Template:</Text> {selectedTemplate}
              </Col>
            </Row>
          </Card>

          <Card title="Assigned Permissions">
            {selectedTemplate === 'Custom' ? (
              <div>
                {selectedPermissions.length === 0 ? (
                  <Text type="secondary">No custom permissions selected</Text>
                ) : (
                  <div>
                    {selectedPermissions.map(permission => (
                      <Tag key={permission.id} color="green" style={{ margin: 4 }}>
                        <CheckCircleOutlined /> {permission.action}
                      </Tag>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                {permissionTemplates.find(t => t.name === selectedTemplate)?.permissions.map(permission => (
                  <Tag key={permission} color="green" style={{ margin: 4 }}>
                    <CheckCircleOutlined /> {permission}
                  </Tag>
                ))}
              </div>
            )}
          </Card>
        </div>
      ),
    },
  ];

  return (
    <>
      <Button
        type="primary"
        icon={<UserAddOutlined />}
        onClick={showModal}
        style={{ marginBottom: 16 }}
      >
        Add New User
      </Button>

      <Modal
        title="Create New User with Permissions"
        open={isModalVisible}
        onCancel={handleCancel}
        width={800}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          currentStep > 0 && (
            <Button key="previous" onClick={handlePrevious}>
              Previous
            </Button>
          ),
          currentStep < steps.length - 1 && (
            <Button key="next" type="primary" onClick={handleNext}>
              Next
            </Button>
          ),
          currentStep === steps.length - 1 && (
            <Button
              key="submit"
              type="primary"
              loading={loading}
              onClick={handleSubmit}
            >
              Create User
            </Button>
          ),
        ].filter(Boolean)}
      >
        <Steps current={currentStep} style={{ marginBottom: 24 }}>
          {steps.map((step, index) => (
            <Step key={index} title={step.title} />
          ))}
        </Steps>

        <div style={{ minHeight: 400 }}>
          {permissionsLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text>Loading permissions...</Text>
            </div>
          ) : (
            steps[currentStep].content
          )}
        </div>
      </Modal>
    </>
  );
};

export default AddUserButton;
