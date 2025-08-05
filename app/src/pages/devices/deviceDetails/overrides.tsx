import Card from "@/components/ui/card";
import "./style.scss";
import { IoClose } from "react-icons/io5";
import { Form, Spin, Switch } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Device } from "../types";
import DeviceActions from "@/redux/device/action";
import { useDispatch } from "react-redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { removeByActionType } from "@/redux/error/errorAction";
import ecLockoutIcon from "@/assets/images/dosing/dosingConfigration/ecLockout.png";
import phLockoutIcon from "@/assets/images/dosing/dosingConfigration/phLockout.png";
import FarmActions from "@/redux/farm/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { getTranslation } from "@/translation/i18n";

const selectError = makeSelectErrorModel();

interface OverridesEntityProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon?: string;
  loading: boolean;
}

const OverridesEntity = ({
  icon = "",
  label,
  checked,
  onChange,
  loading,
}: OverridesEntityProps) => {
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
            <div className="divConfigureIcon">
              <img src={icon} className="configureIcon" />
            </div>
          )}
          <span
            // className="ant-card-head-title  ant-card-head-wrapper"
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
          <Form.Item>
            <Switch checked={checked} onChange={onChange} loading={loading} />
          </Form.Item>
        </span>
      </div>
    </Card>
  );
};

const Overrides = () => {
  const param = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED)
  );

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

  const updateLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const [form] = Form.useForm();
  const [formValues, setFormValues] = useState({
    EC: true,
    PH: false,
  });

  const handleFormChange = (label: string, changedValues: boolean) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            overrides: {
              [label]: changedValues,
            },
          },
          () => {
            setFormValues({ ...formValues, [label]: changedValues });
          }
        )
      );
  };

  const handleOnClick = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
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

  useEffect(() => {
    dispatch(removeByActionType(DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED));
  }, []);

  useEffect(() => {
    if (deviceConfig && deviceConfig?.overrides && selectedDevice) {
      setFormValues({ ...deviceConfig.overrides });
    }
  }, [deviceConfig, selectedDevice]);

  return (
    <div>
      <Card
        title={getTranslation("global.overrides")}
        style={{ borderRadius: "10px" }}
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnClick}
          />
        }
      >
        {error && <FullAlertError error={error} />}
        {deviceConfigError && <FullAlertError error={deviceConfigError} />}
        {devicesError && <FullAlertError error={devicesError} />}
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}

        {!loading && !deviceConfigError && !devicesError && (
          <Form layout="vertical" form={form}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
              }}
            >
              <OverridesEntity
                label={getTranslation("device.ecOverrides")}
                icon={ecLockoutIcon}
                checked={formValues.EC}
                onChange={(checked) => handleFormChange("EC", checked)}
                loading={updateLoading}
              />
              <OverridesEntity
                label={getTranslation("device.phOverrides")}
                icon={phLockoutIcon}
                checked={formValues.PH}
                onChange={(checked) => handleFormChange("PH", checked)}
                loading={updateLoading}
              />
            </div>
          </Form>
        )}
      </Card>
    </div>
  );
};

export default Overrides;
