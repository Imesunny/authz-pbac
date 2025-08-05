import React, { useState } from "react";
import { Form, Input, Button, Space, Typography, Card, Steps } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { getTranslation } from "@/translation/i18n";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";

import UserActions from "@/redux/user/actions";
import PermissionAssignment from "./permissionAssignment";
import { Permission } from "@/services/permissionService";

const { Title } = Typography;
const { Step } = Steps;

interface UserDetailsProps {
  form: any;
  organisationId: string;
}

const UserDetails: React.FC<UserDetailsProps> = ({ form, organisationId }) => {
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState(0);
  const [userPermissions, setUserPermissions] = useState<Permission[]>([]);

  const loadingState = useAppSelector((state) =>
    requestingSelector(state, ["CREATE_USER_WITH_PERMISSIONS"])
  );

  const error = useAppSelector((state) =>
    makeSelectErrorModel()(state, "CREATE_USER_WITH_PERMISSIONS_FINISHED")
  );

  const handleUserDataSubmit = async (values: any) => {
    // Store user data and move to permission assignment
    form.setFieldsValue(values);
    setCurrentStep(1);
  };

  const handlePermissionSubmit = async () => {
    try {
      const userData = form.getFieldsValue();
      
      // Validate that at least one permission is selected
      if (userPermissions.length === 0) {
        // If no permissions selected, just create user normally
        dispatch(UserActions.createUser({
          ...userData,
          organisationId,
          roles: ["USER"]
        }));
      } else {
        // Create user with permissions
        dispatch(UserActions.createUserWithPermissions({
          userData: {
            ...userData,
            organisationId,
            roles: ["USER"]
          },
          permissions: userPermissions
        }));
      }
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  const handlePermissionsChange = (permissions: Permission[]) => {
    setUserPermissions(permissions);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const steps = [
    {
      title: "User Information",
      icon: <UserOutlined />,
      content: (
        <Card title="Basic User Information" size="small">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleUserDataSubmit}
          >
            <Form.Item
              name="firstName"
              label={getTranslation("global.firstName") || "First Name"}
              rules={[{ required: true, message: "Please enter first name" }]}
            >
              <Input placeholder="Enter first name" />
            </Form.Item>

            <Form.Item
              name="lastName"
              label={getTranslation("global.lastName") || "Last Name"}
              rules={[{ required: true, message: "Please enter last name" }]}
            >
              <Input placeholder="Enter last name" />
            </Form.Item>

            <Form.Item
              name="phone"
              label={getTranslation("global.contactNumber") || "Phone Number"}
              rules={[{ required: true, message: "Please enter phone number" }]}
            >
              <Input placeholder="Enter phone number" />
            </Form.Item>

            <Form.Item
              name="email"
              label={getTranslation("global.email") || "Email"}
              rules={[
                { type: "email", message: "Please enter a valid email" }
              ]}
            >
              <Input placeholder="Enter email (optional)" />
            </Form.Item>

            <Form.Item>
              <Space>
                <Button onClick={handleBack}>
                  {getTranslation("global.cancel") || "Cancel"}
                </Button>
                <Button type="primary" htmlType="submit">
                  Next: Assign Permissions (Optional)
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      )
    },
    {
      title: "Permission Assignment",
      icon: <LockOutlined />,
      content: (
        <Card title="AWS IAM-Style Permission Assignment (Optional)" size="small">
          <PermissionAssignment
            organisationId={organisationId}
            onPermissionsChange={handlePermissionsChange}
          />
          
          <div style={{ marginTop: 16 }}>
            <Space>
              <Button onClick={handleBack}>
                Back
              </Button>
              <Button 
                type="primary" 
                onClick={handlePermissionSubmit}
                loading={loadingState}
              >
                Create User {userPermissions.length > 0 ? "with Permissions" : ""}
              </Button>
            </Space>
          </div>
        </Card>
      )
    }
  ];

  return (
    <div>
      {error && <FullAlertError error={error} />}
      
      <Card>
        <Title level={4} style={{ marginBottom: 24 }}>
          Create New User
        </Title>
        
        <Steps current={currentStep} style={{ marginBottom: 24 }}>
          {steps.map((step, index) => (
            <Step
              key={index}
              title={step.title}
              icon={step.icon}
            />
          ))}
        </Steps>

        <div style={{ minHeight: "400px" }}>
          {steps[currentStep].content}
        </div>
      </Card>
    </div>
  );
};

export default UserDetails;
