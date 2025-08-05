import React, { useState, useEffect } from 'react';
import { Modal, Card, Typography, Space, Button, Alert, Divider, Tag, Row, Col } from 'antd';
import { LockOutlined, UserOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';

import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import requestingSelector from '@/redux/requesting/requestingSelector';
import { makeSelectErrorModel } from '@/redux/error/errorSelector';
import FullAlertError from '@/components/common/error/FullAlertError';
import UserActions from '@/redux/user/actions';
import PermissionAssignment from './permissionAssignment';
import { Permission } from '@/services/permissionService';
import { message } from 'antd';

const { Text } = Typography;

interface ManageUserPermissionsProps {
  user: any;
  organisationId: string;
  visible: boolean;
  onClose: () => void;
}

const ManageUserPermissions: React.FC<ManageUserPermissionsProps> = ({
  user,
  organisationId,
  visible,
  onClose
}) => {
  const dispatch = useAppDispatch();
  const [userPermissions, setUserPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadingState = useAppSelector((state) =>
    requestingSelector(state, ["FETCH_USER_PERMISSIONS", "UPDATE_USER_PERMISSIONS"])
  );

  const error = useAppSelector((state) =>
    makeSelectErrorModel()(state, "FETCH_USER_PERMISSIONS_FINISHED")
  );

  const updateError = useAppSelector((state) =>
    makeSelectErrorModel()(state, "UPDATE_USER_PERMISSIONS_FINISHED")
  );

  useEffect(() => {
    if (visible && user) {
      // Fetch current user permissions
      dispatch(UserActions.fetchUserPermissions(user.userId));
    }
  }, [visible, user, dispatch]);

  useEffect(() => {
    if (!loadingState && !error && !updateError) {
      setIsLoading(false);
      if (updateError === null) {
        message.success('User permissions updated successfully!');
        onClose();
      }
    } else if (!loadingState && (error || updateError)) {
      setIsLoading(false);
      message.error('Failed to update user permissions');
    }
  }, [loadingState, error, updateError, onClose]);

  const handlePermissionsChange = (permissions: Permission[]) => {
    setUserPermissions(permissions);
  };

  const handleSavePermissions = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      dispatch(UserActions.updateUserPermissions({
        userId: user.userId,
        permissions: userPermissions
      }));
    } catch (error) {
      console.error('Error updating permissions:', error);
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setUserPermissions([]);
    onClose();
  };

  if (!user) return null;

  return (
    <Modal
      title={
        <Space>
          <UserOutlined />
          <span>Manage PBAC Permissions - {user.firstName} {user.lastName}</span>
        </Space>
      }
      open={visible}
      onCancel={handleCancel}
      width={900}
      footer={[
        <Button key="cancel" onClick={handleCancel} icon={<CloseOutlined />}>
          Cancel
        </Button>,
        <Button
          key="save"
          type="primary"
          loading={isLoading}
          icon={<SaveOutlined />}
          onClick={handleSavePermissions}
        >
          Save Permissions
        </Button>
      ]}
    >
      {(error || updateError) && <FullAlertError error={error || updateError} />}
      
      

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card size="small" title="User Information">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Name:</Text> {user.firstName} {user.lastName}
              </div>
              <div>
                <Text strong>Phone:</Text> {user.phone}
              </div>
              <div>
                <Text strong>Roles:</Text>
                <Space style={{ marginLeft: 8 }}>
                  {user.roles?.map((role: string) => (
                    <Tag key={role} color="blue">{role}</Tag>
                  ))}
                </Space>
              </div>
            </Space>
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small" title="Permission Summary">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Total Permissions:</Text> {userPermissions.length}
              </div>
              <div>
                <Text strong>Permission Categories:</Text>
                <Space style={{ marginLeft: 8 }}>
                  {Array.from(new Set(userPermissions.map(p => p.metadata?.category))).map(category => (
                    <Tag key={category} color="green">{category}</Tag>
                  ))}
                </Space>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Divider />

      <Card title="Custom Permission Assignment" size="small">
        <PermissionAssignment
          organisationId={organisationId}
          onPermissionsChange={handlePermissionsChange}
          initialPermissions={userPermissions}
        />
      </Card>

     
    </Modal>
  );
};

export default ManageUserPermissions; 