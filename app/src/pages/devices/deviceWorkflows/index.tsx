import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import PageLoading from "@/components/common/loading/PageLoading";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import {
  CalendarOutlined,
  OrderedListOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Card, Col, Empty, Flex, Row, Tooltip } from "antd";
import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import "./style.scss";
import { DeviceWorkflow } from "./type";

const WorkflowCard = ({
  workflow,
  onClick,
}: {
  workflow: DeviceWorkflow;
  onClick: () => void;
}) => {
  return (
    <Card className="workflow-card" onClick={onClick} bordered={false}>
      <Card.Meta
        title={workflow.name}
        description={
          <div className="workflow-card-content">
            <div className="workflow-stats">
              <span className="stat-item">
                <OrderedListOutlined className="stat-icon" />
                {workflow.steps.length} steps
              </span>
              <span className="stat-item">
                <CalendarOutlined className="stat-icon" />
                {new Date(workflow.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        }
      />
    </Card>
  );
};

const selectError = makeSelectErrorModel();

const DeviceWorkflows = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { deviceId } = useParams();

  const workflows: DeviceWorkflow[] = useAppSelector(
    DeviceSelectors.SelectDenormalizeDeviceWorkflow
  );

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICE_WORKFLOWS])
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICE_WORKFLOWS_FINISHED)
  );

  const handleCardClick = (id: string) => {
    navigate(
      routePaths.updateDeviceWorkflow
        .replace(":deviceId", deviceId || "")
        .replace(":workflowId", id)
    );
  };

  const handleBack = () => {
    navigate(routePaths.devices);
  };

  useEffect(() => {
    if (currentFarmId && deviceId) {
      dispatch(DeviceActions.requestDeviceWorkflows(deviceId as string));
    }
  }, [currentFarmId, deviceId]);

  return (
    <Card
      title={getTranslation("global.workflows")}
      extra={
        <Flex gap={20}>
          <Tooltip title={getTranslation("global.refresh")}>
            <Button
              className="refreshButton"
              loading={loading}
              icon={<ReloadOutlined />}
              label={""}
              data-testid="refresh-button"
              type="default"
            />
          </Tooltip>
          <Button
            label={getTranslation("workflow.addWorkflow")}
            style={{ padding: "0 20px" }}
            onClick={() => {
              navigate(
                routePaths.createDeviceWorkflow.replace(
                  ":deviceId",
                  deviceId || ""
                )
              );
            }}
          />
          <div style={{ marginTop: "5px" }}>
            <IoClose
              className="close-icon"
              fontSize={40}
              onClick={handleBack}
            />
          </div>
        </Flex>
      }
    >
      <FullAlertError error={error} />
      {loading && <PageLoading />}
      {!loading && (
        <>
          {workflows.length === 0 ? (
            <Empty
              description="No workflows found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <Row gutter={[16, 16]} className="workflow-grid">
              {workflows.map((workflow) => (
                <Col xs={24} sm={12} md={12} lg={8} key={workflow.id}>
                  <WorkflowCard
                    workflow={workflow}
                    onClick={() => handleCardClick(workflow.id)}
                  />
                </Col>
              ))}
            </Row>
          )}
        </>
      )}
    </Card>
  );
};

export default DeviceWorkflows;
