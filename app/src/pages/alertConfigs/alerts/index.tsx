import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import { calculateInAgo } from "@/utilities/time";
import {
  Avatar,
  Collapse,
  CollapseProps,
  Flex,
  List,
  theme,
  Tooltip,
  Typography,
} from "antd";
import { BellOutlined } from "@ant-design/icons";
import { useEffect } from "react";
import FarmSelectors from "@/redux/farm/farmSelectors";
import AlertConfigActions from "@/redux/alertConfigs/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import AlertTimieline from "./alertTImeline";
import InfiniteScroll from "react-infinite-scroll-component";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { getTranslation } from "@/translation/i18n";
import { Alert } from "../types";
import Button from "@/components/common/button";
import { ReloadOutlined } from "@ant-design/icons";

const { useToken } = theme;

const setSpinner = () => {
  const antIcon = (
    <LoadingOutlined data-testid="loader" style={{ fontSize: 24 }} spin />
  );
  Spin.setDefaultIndicator(antIcon);
};
const selectError = makeSelectErrorModel();
const Alerts = () => {
  setSpinner();
  const { token } = useToken();

  const dispatch = useAppDispatch();
  const alerts = useAppSelector(AlertConfigsSelectors.selectAlerts);
  const totalAlerts = useAppSelector(AlertConfigsSelectors.selectTotalAlerts);
  const alertLoading = useAppSelector((state) =>
    requestingSelector(state, [AlertConfigActions.FETCH_ALERTS])
  );
  const error = useAppSelector((state) =>
    selectError(state, [AlertConfigActions.FETCH_ALERTS_FINISHED])
  );
  const refresh = () => {
    dispatch(AlertConfigActions.fetchAlerts("0", "10", { refresh: true }));
  };
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const onFetchMore = () => {
    dispatch(AlertConfigActions.fetchAlerts(alerts.length.toString(), "6"));
  };
  useEffect(() => {
    if (currentFarmId && alerts?.length === 0) {
      dispatch(AlertConfigActions.fetchAlerts("0", "10"));
    }
  }, [currentFarmId]);
  return (
    <Card
      title={getTranslation("alertConfig.alert")}
      extra={
        <Flex gap={10}>
          <div style={{ width: "20%" }}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={refresh}
                loading={alertLoading}
                icon={<ReloadOutlined />}
                label={""}
                data-testid="refresh-button"
                type="default"
              />
            </Tooltip>
          </div>
        </Flex>
      }
    >
      {error && <FullAlertError error={error} />}
      <div id="scrollableDiv" style={{ height: "75vh", overflow: "auto" }}>
        <InfiniteScroll
          dataLength={totalAlerts}
          next={onFetchMore}
          hasMore={true}
          loader={""}
          scrollableTarget="scrollableDiv"
        >
          <List
            itemLayout="horizontal"
            loading={alertLoading}
            dataSource={alerts}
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
        </InfiniteScroll>
      </div>
    </Card>
  );
};

export default Alerts;
