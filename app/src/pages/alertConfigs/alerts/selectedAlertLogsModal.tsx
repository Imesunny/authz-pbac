import Modal from "@/components/ui/modal";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigActions from "@/redux/alertConfigs/action";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import { getTranslation } from "@/translation/i18n";
import { calculateInAgo } from "@/utilities/time";
import {
  List,
  CollapseProps,
  Avatar,
  Flex,
  Typography,
  Collapse,
  theme,
} from "antd";
import AlertTimieline from "./alertTImeline";
import { Alert } from "../types";
import { BellOutlined } from "@ant-design/icons";

const { useToken } = theme;

const SelectedAlertLogsModal = () => {
  const { token } = useToken();

  const dispatch = useAppDispatch();
  const selectedAlertsLogs = useAppSelector(
    AlertConfigsSelectors.selectSelectedAlertLogs
  );
  const onClose = () => {
    dispatch(AlertConfigActions.selectAlertsByConfigId(null));
  };
  return (
    <Modal
      open={!!selectedAlertsLogs}
      // onClose={onClose}
      onCancel={onClose}
      width={1000}
      title={getTranslation("alertConfig.alerts")}
      footer={null}
    >
      <List
        itemLayout="horizontal"
        dataSource={selectedAlertsLogs}
        renderItem={(item: Alert) => {
          const items: CollapseProps["items"] = [
            {
              key: "1",
              label: getTranslation("alertConfig.alert.history"),
              children: <AlertTimieline history={item.history} />,
            },
          ];
          return (
            <List.Item
              style={{
                padding: "10px 10px",
              }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar
                    size={40}
                    style={{
                      color: token.colorPrimary,
                      backgroundColor: "#fff",
                    }}
                    icon={<BellOutlined />}
                  />
                }
                title={
                  <Flex justify="space-between">
                    <Typography.Title
                      style={{
                        fontSize: "20px",
                      }}
                    >
                      {`${getTranslation("alertConfig.alert")} ${
                        item.alertConfigName
                      }`}
                    </Typography.Title>
                    <Typography.Text
                      style={{ fontSize: "12px" }}
                      type="secondary"
                    >
                      {calculateInAgo(
                        item.history[item.history.length - 1].date
                      )}
                    </Typography.Text>
                  </Flex>
                }
                description={
                  <>
                    <Typography.Text
                      style={{ fontSize: "18px" }}
                      type="secondary"
                    >
                      {item.message}
                    </Typography.Text>
                    <Collapse bordered={false} items={items} />
                  </>
                }
              />
            </List.Item>
          );
        }}
      />
    </Modal>
  );
};

export default SelectedAlertLogsModal;
