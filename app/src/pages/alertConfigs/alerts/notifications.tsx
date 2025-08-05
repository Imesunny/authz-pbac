import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import { Avatar, Button, Flex, List, theme, Typography } from "antd";
import "../style.scss";
import { calculateInAgo } from "@/utilities/time";
import { useEffect } from "react";
import FarmSelectors from "@/redux/farm/farmSelectors";
import AlertConfigActions from "@/redux/alertConfigs/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useNavigate } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { getTranslation } from "@/translation/i18n";
import { Alert } from "../types";
import requestingSelector from "@/redux/requesting/requestingSelector";

const selectError = makeSelectErrorModel();

const setSpinner = () => {
  const antIcon = (
    <LoadingOutlined data-testid="loader" style={{ fontSize: 24 }} spin />
  );
  Spin.setDefaultIndicator(antIcon);
};

const { useToken } = theme;

const Notifications = ({
  setIsNotificationOpen,
}: {
  setIsNotificationOpen: Function;
}) => {
  setSpinner();

  const { token } = useToken();
  const alerts = useAppSelector(
    AlertConfigsSelectors.selectAlertsInNotification
  );
  const alertLoading = useAppSelector((state) =>
    requestingSelector(
      state,
      [AlertConfigActions.FETCH_ALERTS],
      "alertNotifications"
    )
  );

  const navigate = useNavigate();
  const error = useAppSelector((state) =>
    selectError(
      state,
      [AlertConfigActions.FETCH_ALERTS_FINISHED],
      "alertNotifications"
    )
  );
  const onViewAll = () => {
    navigate(routePaths.alerts);
    setIsNotificationOpen(false);
  };
  const dispatch = useAppDispatch();
  let recentAlerts;
  if (alerts.length > 5) {
    recentAlerts = alerts.slice(0, 5);
  } else {
    recentAlerts = alerts;
  }
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  useEffect(() => {
    if (currentFarmId && alerts?.length === 0) {
      dispatch(
        AlertConfigActions.fetchAlerts("0", "6", {
          alertNotifications: true,
          scope: "alertNotifications",
        })
      );
    }
  }, [currentFarmId]);
  return (
    <Card
      title={getTranslation("alertConfig.notifications")}
      className="notifications"
      style={{
        width: "400px",
        boxShadow: "none",
      }}
      // bordered={false}
      // extra={
      //   <Button
      //     type="link"
      //   >
      //     View All
      //   </Button>

      // }
      actions={[
        <Button type="link" onClick={onViewAll}>
          {getTranslation("alertConfig.viewAll")}
        </Button>,
      ]}
    >
      {error && <FullAlertError error={error} />}
      <List
        loading={alertLoading}
        itemLayout="horizontal"
        dataSource={recentAlerts}
        renderItem={(item: Alert) => {
          return (
            <List.Item
              onClick={onViewAll}
              style={{
                backgroundColor: "rgba(0, 199, 30, 0.1)",
                padding: "10px 10px",
              }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar
                    size={10}
                    style={{
                      backgroundColor: token.colorPrimary,
                      color: "#000",
                    }}
                  />
                }
                title={
                  <Flex justify="space-between">
                    <a href="#">{item?.alertConfigName}</a>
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
                  <Typography.Text
                    style={{ fontSize: "12px" }}
                    type="secondary"
                  >
                    {item?.message}
                  </Typography.Text>
                }
              />
            </List.Item>
          );
        }}
      />
    </Card>
  );
};

export default Notifications;
