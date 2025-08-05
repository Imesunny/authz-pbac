import Card from "@/components/ui/card";
import "./style.scss";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
// import routePaths from "@/config/routePaths";
import React, { useEffect } from "react";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import { Device } from "../../types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import requestingSelector from "@/redux/requesting/requestingSelector";
import FarmActions from "@/redux/farm/action";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import {
  TbSquareRoundedLetterKFilled,
  TbSquareRoundedLetterNFilled,
  TbSquareRoundedLetterPFilled,
} from "react-icons/tb";
import { IconType } from "react-icons/lib";

const selectError = makeSelectErrorModel();

interface RecipeEntityProps {
  label: string;
  icon?: IconType;
  value?: string | number;
  unit?: string;
}

const RecipeEntity = ({
  icon,
  label,
  value = "",
  unit = "",
}: RecipeEntityProps) => {
  return (
    <Card
      style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
      className="hideCardHeaderDivider"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {icon && (
            <div style={{ paddingTop: "10px" }}>
              {/* <img src={icon} className="configureIcon" /> */}
              <div style={{ fontSize: "30px", color: "#2C7F79" }}>
                {React.createElement(icon)}
              </div>
            </div>
          )}
          <span
            style={{
              color: "rgba(0,0,0,0.88)",
              fontWeight: 600,
              fontSize: "17px",
            }}
          >
            {label}
          </span>
        </div>

        <span>
          {value ? (
            `${value} ${unit}`
          ) : (
            <span style={{ color: "rgba(79, 78, 78, 0.88)" }}>not set</span>
          )}
        </span>
      </div>
    </Card>
  );
};

const Recipe = () => {
  const param = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const deviceConfigError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED)
  );

  const devicesError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      DeviceActions.REQUEST_DEVICE_CONFIG,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const handleOnClick = () => {
    // if (param.deviceId) {
    //   navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    // }
    navigate(-1);
  };

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId, devices]);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === param.deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
      if (selectedDeviceByParam)
        dispatch(DeviceActions.requestDeviceConfig(selectedDeviceByParam.id));
    }
  }, [selectedDevice, devices]);
  return (
    <div>
      <Card
        title="Recipe"
        style={{ borderRadius: "10px" }}
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnClick}
          />
        }
      >
        {deviceConfigError && <FullAlertError error={deviceConfigError} />}
        {devicesError && <FullAlertError error={devicesError} />}

        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}
        {/* {!loading && !deviceConfigError && !devicesError && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
            }}
          >
            <RecipeEntity
              label="EC calibration"
              icon={ecLockoutIcon}
              value={deviceConfig?.calibration?.ec || ""}
            />
            <RecipeEntity
              label="PH calibration"
              icon={phLockoutIcon}
              value={deviceConfig?.calibration?.ph || ""}
            />
          </div>
        )} */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
          }}
        >
          <RecipeEntity
            label="Nitrogen"
            icon={TbSquareRoundedLetterNFilled}
            value={deviceConfig?.calibration?.ec || ""}
          />
          <RecipeEntity
            label="Phosphorus"
            icon={TbSquareRoundedLetterPFilled}
            value={deviceConfig?.calibration?.ph || ""}
          />
          <RecipeEntity
            label="Potassium"
            icon={TbSquareRoundedLetterKFilled}
            value={deviceConfig?.calibration?.ph || ""}
          />
        </div>
      </Card>
    </div>
  );
};

export default Recipe;
