import "./style.scss";
import { Card, Flex } from "antd";
import { useEffect } from "react";
import { getTranslation } from "@/translation/i18n";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import ScrollWrapper from "@/components/common/ScrollWrapper";
import Tooltip from "@/components/common/tooltip";
import Button from "@/components/common/button";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { ReloadOutlined } from "@ant-design/icons";
import DeviceCard from "./deviceCard";
import DeviceActions from "@/redux/device/action";
import FarmSelectors from "@/redux/farm/farmSelectors";

const selectError = makeSelectErrorModel();

const Device = () => {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  useEffect(() => {
    if (!error && currentFarmId) dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  const onRefresh = () => {
    dispatch(DeviceActions.fetchDevices(true));
    dispatch(DeviceActions.setDevice(null));
  };
  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICES])
  );

  return (
    <div className="farm">
      <ScrollWrapper maxHeight={`${window.innerHeight - 100}px`}>
        <Card
          bordered={false}
          title={getTranslation("global.devices")}
          style={{ borderRadius: "10px" }}
          extra={
            <Flex gap={20}>
              <Tooltip title={getTranslation("global.refresh")}>
                <Button
                  className="refreshButton"
                  onClick={onRefresh}
                  loading={loading}
                  icon={<ReloadOutlined />}
                  label={""}
                  data-testid="refresh-button"
                  type="default"
                />
              </Tooltip>
            </Flex>
          }
        >
          <div className="tableFullHeightContainer">
            <div
              style={{
                transition: "all 0.4s",
                width: "100%",
              }}
            >
              <DeviceCard />
            </div>
          </div>
        </Card>
      </ScrollWrapper>
    </div>
  );
};

export default Device;
