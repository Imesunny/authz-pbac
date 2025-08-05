import { TableProps, Avatar, Typography, Tag, Space, Button, Popconfirm } from "antd";
import { getAlphabetColor, getRoleColor, rolesToLabel } from "./utils";
import { getTranslation } from "@/translation/i18n";
import { LockOutlined, DeleteOutlined } from "@ant-design/icons";

const columns: TableProps["columns"] = [
  {
    title: getTranslation("global.name"),
    dataIndex: "name",
    render: (_, record) => {
      const backgroundColor = getAlphabetColor(record?.firstName[0]);
      return (
        <>
          <Avatar
            shape="square"
            style={{
              backgroundColor: backgroundColor,
              verticalAlign: "middle",
            }}
          >
            {`${record?.firstName[0]}${record.lastName[0]}`}
          </Avatar>
          <Typography.Text style={{ marginLeft: "10px" }}>
            {`${record?.firstName} ${record?.lastName}`}
          </Typography.Text>
        </>
      );
    },
    key: "1",
  },

  {
    title: getTranslation("global.contactNumber"),
    dataIndex: "phone",
    key: "2",
  },
  {
    title: getTranslation("global.roles") || "User Type",
    dataIndex: "roles",
    render: (_, record) => {
      const roles = record?.roles;
      return (
        <>
          {roles?.map((role: string) => {
            const color = getRoleColor(role);
            return (
              <Tag color={color} key={role}>
                {rolesToLabel[role]}
              </Tag>
            );
          })}
          {(!roles || roles.length === 0) && (
            <Tag color="default">PBAC User</Tag>
          )}
        </>
      );
    },
    key: "3",
  },
  {
    title: getTranslation("userManagement.permissions.title") || "Permissions",
    key: "permissions",
    render: (_, record) => (
      <Space>
        <Button
          type="text"
          icon={<LockOutlined />}
          size="small"
          style={{ color: "#1890ff" }}
          onClick={() => {
            // This will be handled by the parent component
            console.log("Manage permissions for user:", record.userId);
          }}
        >
          Manage
        </Button>
      </Space>
    ),
  },
  {
    title: getTranslation("global.actions") || "Actions",
    key: "actions",
    render: (_, record) => (
      <Space>
        <Popconfirm
          title={getTranslation("userManagement.deleteUser.confirmTitle") || "Delete User"}
          description={getTranslation("userManagement.deleteUser.confirmMessage") || "Are you sure you want to delete this user? This action cannot be undone."}
          onConfirm={() => {
            // This will be handled by the parent component
            console.log("Delete user:", record.userId);
          }}
          okText={getTranslation("global.yes") || "Yes"}
          cancelText={getTranslation("global.no") || "No"}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
          >
            Delete
          </Button>
        </Popconfirm>
      </Space>
    ),
  },
];

export default columns;
