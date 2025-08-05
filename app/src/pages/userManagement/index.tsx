import "./style.scss";
import { Layout, Typography, Space, Card, Row, Col, Statistic, Tag } from "antd";
import { UserOutlined, TeamOutlined, LockOutlined, SafetyOutlined } from "@ant-design/icons";
import UserTable from "./userTable";
import UserSidebar from "./sidebar";
import { useAppSelector } from "@/hooks/redux";
import UserSelectors from "@/redux/user/selectors";

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const UserManagement = () => {
  const users = useAppSelector(UserSelectors.selectFilteredUsers);
  const selectedUser = useAppSelector(UserSelectors.selectSelectedUser);

  const totalUsers = users?.length || 0;
  const activeUsers = users?.filter(user => user.isActive)?.length || 0;
  const usersWithPermissions = users?.filter(user => user.permissions?.length > 0)?.length || 0;
  const pbacUsers = users?.filter(user => !user.roles || user.roles.length === 0)?.length || 0;

  return (
    <Layout style={{ height: "100vh", background: "#f5f5f5" }}>
      {/* Header */}
      <Header style={{ 
        background: "#fff", 
        borderBottom: "1px solid #e8e8e8",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <Space>
          <TeamOutlined style={{ fontSize: "24px", color: "#1890ff" }} />
          <Title level={3} style={{ margin: 0, color: "#262626" }}>
            User Management
          </Title>
        </Space>
        <Text type="secondary">
          Manage users and their permissions across your organization
        </Text>
      </Header>

      <Layout>
        {/* Main Content */}
        <Content style={{ padding: "24px", overflow: "auto" }}>
          {/* Statistics Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Total Users"
                  value={totalUsers}
                  prefix={<UserOutlined style={{ color: "#1890ff" }} />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Active Users"
                  value={activeUsers}
                  prefix={<SafetyOutlined style={{ color: "#52c41a" }} />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="PBAC Users"
                  value={pbacUsers}
                  prefix={<LockOutlined style={{ color: "#722ed1" }} />}
                  valueStyle={{ color: "#722ed1" }}
                />
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Users with Permissions"
                  value={usersWithPermissions}
                  prefix={<LockOutlined style={{ color: "#1890ff" }} />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
          </Row>

          {/* User Table Section */}
          <Card
            style={{
              borderRadius: "8px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <UserTable />
          </Card>
        </Content>

        {/* Sidebar for User Details */}
        {selectedUser && (
          <Sider
            width={400}
            style={{
              background: "#fff",
              borderLeft: "1px solid #e8e8e8",
              overflow: "auto"
            }}
          >
            <UserSidebar />
          </Sider>
        )}
      </Layout>
    </Layout>
  );
};

export default UserManagement;
