import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import Fields from "@/utilities/fields/field";
import { STANDARD_DATE_TIME_FORMAT } from "@/utilities/time";
import { ClockCircleOutlined, LoadingOutlined } from "@ant-design/icons";
import { Divider, Spin } from "antd";
import moment from "moment";
import { useEffect, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Device, timeZoneOptions } from "../types";
import "./style.scss";
import { getTranslation } from "@/translation/i18n";

const selectError = makeSelectErrorModel();

// interface AlarmSettingProps {
//   label: string;
//   icon?: string;
//   value: React.ReactNode;
// }

// const AlarmSetting = ({ icon = "", label, value }: AlarmSettingProps) => {
//   return (
//     <Card
//       style={{
//         borderRadius: "10px",
//         backgroundColor: "#F5F9FC",
//         marginBottom: "0",
//       }}
//       className="hideCardHeaderDivider"
//     >
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//         }}
//       >
//         <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
//           {icon && (
//             <div className="divConfigureIcon">
//               <img src={icon} className="configureIcon" />
//             </div>
//           )}

//           <span
//             style={{
//               color: "rgba(0,0,0,0.88)",
//               fontWeight: 600,
//               fontSize: "17px",
//             }}
//           >
//             {label}
//           </span>
//         </div>

//         <span>{value}</span>
//       </div>
//     </Card>
//   );
// };

interface ClockSettingProps {
  style?: React.CSSProperties;
  isCloseIconHide?: boolean;
}

const ClockSetting: React.FC<ClockSettingProps> = ({
  style = {},
  isCloseIconHide = false,
}) => {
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

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      FarmActions.REQUEST_FARMS,
      DeviceActions.REQUEST_DEVICE_CONFIG,
    ])
  );

  const updateDeviceConfigLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const [timeZone, setTimeZone] = useState("");
  const [isEditingOpen, setIsEditingOpen] = useState(false);

  const handleFormChange = (
    label: string,
    changedValues: string,
    allValues: { time: string; date: string }
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(selectedDevice.id, {
          preferences: {
            ...allValues,
            [label]: changedValues,
          },
        })
      );
    // dispatch(
    //   DeviceActions.updateDeviceConfig(selectedDevice.id, {
    //     preferences: { [label]: new Date(changedValues) },
    //   })
    // );
  };

  const handleOnCancel = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
  };

  const handleEditOpenClose = () => {
    setIsEditingOpen(!isEditingOpen);
  };

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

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
    if (deviceConfig) {
      setTimeZone(deviceConfig?.configurations?.timezone);
    }
  }, [deviceConfig]);

  useEffect(() => {
    if (!updateDeviceConfigLoading) {
      setIsEditingOpen(false);
    }
  }, [updateDeviceConfigLoading]);

  return (
    <div>
      <Card
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <ClockCircleOutlined />
            <p>{getTranslation("global.clockSettings")}</p>
          </div>
        }
        style={{ borderRadius: "10px" }}
        extra={
          !isCloseIconHide && (
            <IoClose
              className="close-icon"
              data-testid="close-icon"
              onClick={handleOnCancel}
            />
          )
        }
      >
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}
        {error && <FullAlertError error={error} />}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            ...style,
          }}
        >
          <div
            style={{
              backgroundColor: "#F5F9FC",
              padding: "15px",
              borderRadius: "4px",
            }}
          >
            <Fields
              info={[
                {
                  label: getTranslation("device.deviceDateAndTime"),
                  value: moment(deviceConfig?.clockSettings?.time).format(
                    STANDARD_DATE_TIME_FORMAT
                  ),
                },
                {
                  label: getTranslation("device.timeZone"),
                  value: !isEditingOpen ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      {deviceConfig?.configurations.timezone || "-"}
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={handleEditOpenClose}
                      >
                        <FiEdit2 />
                      </div>
                    </div>
                  ) : (
                    <Select
                      options={timeZoneOptions}
                      placeholder={getTranslation("device.selectTimeZone")}
                      value={timeZone}
                      onChange={(value) => {
                        setTimeZone(value);
                      }}
                      style={{ width: "100%" }}
                    />
                  ),
                },
              ]}
            />

            {isEditingOpen && (
              <div>
                <Divider />
                <div
                  style={{
                    marginTop: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    type="default"
                    label={getTranslation("global.cancel")}
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleEditOpenClose}
                    disabled={loading}
                  />
                  <Button
                    label={getTranslation("global.sync")}
                    style={{ padding: 0, width: "90px" }}
                    onClick={() =>
                      handleFormChange(
                        "zone",
                        timeZone,
                        deviceConfig?.clockSettings
                      )
                    }
                    loading={updateDeviceConfigLoading}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ClockSetting;
