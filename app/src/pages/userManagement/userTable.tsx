import Table from "../../components/ui/table";
import { Input, Tooltip, message, Button, Space, Tag, Avatar, Typography } from "antd";
import AddUserButton from "./addUserButton";
import columns from "./columns";
import FullAlertError from "@/components/common/error/FullAlertError";
import UserSelectors from "@/redux/user/selectors";
import { useEffect, useState } from "react";
import UserActions from "@/redux/user/actions";
import { User } from "./types";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { 
  ReloadOutlined, 
  LockOutlined, 
  DeleteOutlined, 
  UserOutlined,
  SearchOutlined,
  FilterOutlined
} from "@ant-design/icons";
import PermissionManagementModal from "./permissionManagementModal";

const selectError = makeSelectErrorModel();
const { Search } = Input;
const { Text } = Typography;

const UserTable = () => {
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [selectedUserForPermissions, setSelectedUserForPermissions] = useState<User | null>(null);
  const dispatch = useAppDispatch();
  const users = useAppSelector(UserSelectors.selectFilteredUsers);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [UserActions.FETCH_USERS], "")
  );
  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [UserActions.DELETE_USER], "")
  );
  const error = useAppSelector((state) =>
    selectError(state, UserActions.FETCH_USERS_FINISHED)
  );

  const onRow = (record: User) => {
    return {
      onClick: () => {
        dispatch(UserActions.selectUser(record));
      },
      style: {
        cursor: "pointer",
        transition: "background-color 0.2s",
      },
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        (e.currentTarget as HTMLElement).style.backgroundColor = "#f5f5f5";
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        (e.currentTarget as HTMLElement).style.backgroundColor = "";
      },
    };
  };

  const onSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    dispatch(UserActions.setUserFilter({ search: value }));
  };

  const onRefresh = () => {
    dispatch(UserActions.fetchUsers());
  };

  const handleDeleteUser = (userId: string) => {
    dispatch(UserActions.deleteUser(userId));
    message.success("User deleted successfully");
  };

  const handleManagePermissions = (user: User) => {
    setSelectedUserForPermissions(user);
    setPermissionModalVisible(true);
  };

  const handlePermissionModalClose = () => {
    setPermissionModalVisible(false);
    setSelectedUserForPermissions(null);
  };

  useEffect(() => {
    if (!users || users.length === 0) dispatch(UserActions.fetchUsers());
  }, []);

  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  // Enhanced columns with AWS IAM-like styling
  const enhancedColumns = (columns || []).map((column: Record<string, unknown>) => {
    if (column.key === 'permissions') {
      return {
        ...column,
        render: (_: unknown, record: User) => (
          <Button
            type="primary"
            size="small"
            icon={<LockOutlined />}
            style={{ 
              borderRadius: "6px",
              height: "28px",
              fontSize: "12px"
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleManagePermissions(record);
            }}
          >
            Manage Permissions
          </Button>
        ),
      };
    }
    if (column.key === 'actions') {
      return {
        ...column,
        render: (_: unknown, record: User) => (
          <Space>
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              size="small"
              loading={deleteLoading}
              style={{ 
                borderRadius: "6px",
                height: "28px"
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteUser(record.userId);
              }}
            >
              Delete
            </Button>
          </Space>
        ),
      };
    }
    if (column.key === 'userId') {
      return {
        ...column,
        render: (userId: string, record: User) => (
          <Space>
            <Avatar 
              size="small" 
              icon={<UserOutlined />}
              style={{ backgroundColor: "#1890ff" }}
            />
            <div>
              <Text strong>{userId}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: "12px" }}>
                {record.role || "User"}
              </Text>
            </div>
          </Space>
        ),
      };
    }
    if (column.key === 'status') {
      return {
        ...column,
        render: (status: string) => (
          <Tag 
            color={status === 'active' ? 'green' : 'red'}
            style={{ borderRadius: "4px" }}
          >
            {status === 'active' ? 'Active' : 'Inactive'}
          </Tag>
        ),
      };
    }
    return column;
  });

  return (
    <>
      {/* Table Header */}
      <div style={{ 
        marginBottom: "16px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <div>
          <Text strong style={{ fontSize: "16px" }}>
            Users ({filteredUsers.length})
          </Text>
          <br />
          <Text type="secondary">
            Manage user accounts and their permissions
          </Text>
        </div>
        
        <Space>
          <Search
            placeholder="Search users..."
            allowClear
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
            onChange={onSearch}
          />
          <Button
            icon={<FilterOutlined />}
            style={{ borderRadius: "6px" }}
          >
            Filters
          </Button>
          <Tooltip title="Refresh users">
            <Button
              icon={<ReloadOutlined />}
              loading={loading}
              onClick={onRefresh}
              style={{ borderRadius: "6px" }}
            />
          </Tooltip>
          <AddUserButton />
        </Space>
      </div>

      {/* Error Display */}
      {error && <FullAlertError error={error} />}

      {/* User Table */}
      <Table
        columns={enhancedColumns}
        dataSource={filteredUsers}
        loading={loading}
        onRow={onRow}
        rowKey="userId"
        pagination={{
          total: filteredUsers.length,
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} users`,
          style: { marginTop: "16px" }
        }}
        style={{
          borderRadius: "8px",
          overflow: "hidden"
        }}
      />

      {/* Permission Management Modal */}
      <PermissionManagementModal
        user={selectedUserForPermissions}
        organisationId="your-org-id" // This should come from context
        visible={permissionModalVisible}
        onClose={handlePermissionModalClose}
      />
    </>
  );
};

export default UserTable;
