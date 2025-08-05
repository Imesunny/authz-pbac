import { Spin, Card, Tag, Collapse } from "antd";
import Fields from "@/utilities/fields/field";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { Device } from "./types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppSelector } from "@/hooks/redux";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmActions from "@/redux/farm/action";
import { getTranslation } from "@/translation/i18n";
import { useEffect, useState } from "react";
import { DeviceImage } from "./deviceDetails/deviceHeader";
import { DeviceType } from "./utills";

const { Panel } = Collapse;
const selectError = makeSelectErrorModel();

export const PanelName = {
  [DeviceType.DOSING_TYPE]: "Control units",
  [DeviceType.STANDALONE_TYPE]: "Climate and soil sensors",
  [DeviceType.WEATHER_STATION]: "Weather stations",
  [DeviceType.EXTERNAL_DOSING_UNIT]: "Fertigation units",
  [DeviceType.CAMERA_UNIT]: "Cameras",
  [DeviceType.WATER_FLOW_METER]: "Water flow meters",
  [DeviceType.WATER_PRESSURE_SENSOR]: "Water pressure sensors",
};

const DeviceCard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const devices = useAppSelector(DeviceSelectors.SelectDevices) || [];

  const activeTab = useAppSelector(DeviceSelectors.SelectActiveTab);
  const [selectActiveTab, setActiveTab] = useState<string>("");
  const [groupedDevices, setGroupedDevices] = useState<Record<
    string,
    Device[]
  > | null>(null);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const handleOnClick = (device: Device) => {
    dispatch(DeviceActions.setDevice(device));
    navigate(routePaths.deviceDetils.replace(":deviceId", device.id));
  };

  const groupDevicesByType = () => {
    const groupedDevices: Record<string, Device[]> = {};

    devices.forEach((device: Device) => {
      const deviceType = device.type || "Unknown";
      if (!groupedDevices[deviceType]) {
        groupedDevices[deviceType] = [];
      }
      groupedDevices[deviceType].push(device);
    });

    return groupedDevices;
  };

  useEffect(() => {
    if (devices.length > 0) {
      setGroupedDevices(groupDevicesByType());
    }
  }, [devices]);

  useEffect(() => {
    if (activeTab && groupedDevices && Object.keys(groupedDevices).length > 0) {
      setActiveTab(activeTab);
    } else if (
      groupedDevices &&
      Object.keys(groupedDevices).length > 0 &&
      !activeTab &&
      activeTab !== ""
    ) {
      dispatch(
        DeviceActions.setActiveDeviceTab(Object.keys(groupedDevices)[0])
      );
      setActiveTab(Object.keys(groupedDevices)[0]);
    }
  }, [groupedDevices, activeTab]);

  const handleCollapseChange = (key: string | string[]) => {
    if (key.length > 0) {
      setActiveTab(key[0] as string);
      dispatch(DeviceActions.setActiveDeviceTab(key[0] as string));
    } else {
      setActiveTab("");
      dispatch(DeviceActions.setActiveDeviceTab(""));
    }
  };

  return (
    <div>
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}

      {error && <FullAlertError error={error} />}

      {!loading && !error && devices.length === 0 && (
        <span
          style={{ color: "gray", display: "flex", justifyContent: "center" }}
        >
          {getTranslation("device.noDevices")}
        </span>
      )}

      {!loading && devices.length > 0 && groupedDevices && (
        <div className="device-groups-container">
          <Collapse
            // defaultActiveKey={
            //   Object.keys(groupedDevices).length > 0 ? [selectActiveTab] : []
            // }
            accordion={true}
            className="device-group-collapse no-border"
            bordered={false}
            onChange={handleCollapseChange}
            activeKey={selectActiveTab}
          >
            {Object.entries(groupedDevices).map(([deviceType, deviceList]) => (
              <Panel
                header={
                  <div className="device-group-header">
                    <span className="device-group-title">
                      {PanelName[deviceType as keyof typeof PanelName]
                        ? PanelName[deviceType as keyof typeof PanelName]
                        : ""}
                    </span>
                    <Tag className="device-count-tag">{deviceList.length}</Tag>
                  </div>
                }
                key={deviceType}
              >
                <div className="grid-container">
                  {deviceList.map((card: Device, i: number) => (
                    <div key={i} className="grid-item">
                      <Card
                        title={
                          <div className="device-card-header">
                            <img
                              src={DeviceImage[card.type]}
                              alt={card.type}
                              className="device-card-image"
                            />
                            <span>{card?.deviceName}</span>
                          </div>
                        }
                        bordered={false}
                        className={`cursor_pointer shadow-box device-card`}
                        onClick={() => handleOnClick(card)}
                      >
                        <div>
                          <Fields
                            info={[
                              {
                                label: getTranslation("device.version"),
                                value: card.version,
                              },
                              {
                                label: getTranslation("device.status"),
                                value: (
                                  <Tag
                                    color={
                                      card?.networkDevice?.status === "ONLINE"
                                        ? "success"
                                        : "error"
                                    }
                                  >
                                    {card?.networkDevice?.status}
                                  </Tag>
                                ),
                              },
                              {
                                label: getTranslation(
                                  "device.installationDate"
                                ),
                                value: card.installationDetails?.installedDate
                                  ? moment(
                                      card.installationDetails.installedDate *
                                        1000
                                    ).format("DD-MM-YYYY")
                                  : moment(1740741843 * 1000).format(
                                      "DD-MM-YYYY"
                                    ),
                              },
                              {
                                label: getTranslation("global.location"),
                                value: card?.zone?.name ? (
                                  <p
                                    className="link"
                                    // onClick={handleLocationRedirect}
                                  >
                                    {card?.zone?.name}
                                  </p>
                                ) : (
                                  "-"
                                ),
                              },
                            ]}
                          />
                        </div>
                      </Card>
                    </div>
                  ))}
                </div>
              </Panel>
            ))}
          </Collapse>
        </div>
      )}
    </div>
  );
};

export default DeviceCard;
