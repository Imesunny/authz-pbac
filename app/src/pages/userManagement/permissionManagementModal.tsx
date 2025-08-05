import React from 'react';
import ManageUserPermissions from './manageUserPermissions';

interface PermissionManagementModalProps {
  user: any;
  organisationId: string;
  visible: boolean;
  onClose: () => void;
}

const PermissionManagementModal: React.FC<PermissionManagementModalProps> = ({
  user,
  organisationId,
  visible,
  onClose
}) => {
  return (
    <ManageUserPermissions
      user={user}
      organisationId={organisationId}
      visible={visible}
      onClose={onClose}
    />
  );
};

export default PermissionManagementModal; 