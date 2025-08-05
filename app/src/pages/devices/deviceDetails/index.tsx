import Card from "@/components/ui/card";
import { Divider, Empty, Flex, Spin } from "antd";
import "../style.scss";

import Button from "@/components/common/button";
import InputNumber from "@/components/common/input/inputNumber";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DeviceConnectionStatusCard from "@/pages/onboarding/deviceConnectionStatusCard";

import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import OnboardingActions from "@/redux/onboarding/action";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import Fields from "@/utilities/fields/field";
import {
  AlertOutlined,
  ClockCircleOutlined,
  ExperimentOutlined,
  FireOutlined,
  LoadingOutlined,
  ScheduleOutlined,
  SettingOutlined,
  SyncOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Device } from "../types";
import { DeviceType } from "../utills";
import ClockSetting from "./clockSetting";
import DeviceHeader from "./deviceHeader";
import { getTranslation } from "@/translation/i18n";
import SessionSelectors from "@/redux/session/selectors";
import { GiChemicalTank } from "react-icons/gi";
import DeviceNetworkDetails from "./deviceNetworkDetails";
import { LuWorkflow } from "react-icons/lu";
import { isHigronicsFarm } from "@/config/consts";

export const externalDosingMenu = [
  {
    name: "Recipe",
    icon: <GiChemicalTank />,
    path: routePaths.recipe,
  },
  {
    name: "Dosing",
    icon: <ExperimentOutlined />,
    path: routePaths.externalDosing,
  },
  {
    name: "Schedule",
    icon: <SettingOutlined />,
    path: routePaths.externalDosingSchedule,
  },
];

const DeviceDeatils = () => {
  const dispatch = useDispatch();
  const parms = useParams();
  const navigate = useNavigate();

  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const selectedDeviceSensors = useAppSelector(
    OnboardingSelector.SelectSelectedDevice
  );
  const selectedLanguage = useAppSelector(
    SessionSelectors.SelectSelectedLanguage
  );

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const [standaloneFormValues, setStandaloneFormValues] = useState({
    uplinkInterval: 15,
    timeZone: "",
  });

  const [uplinkTimeInterval, setUplinkTimeInterval] = useState(0);
  const [isEditingConfigOpen, setIsEditingConfigOpen] = useState(false);

  const [selectedMenu, setSelectedMenu] = useState<
    Array<{ name: string; icon: JSX.Element; path?: string }>
  >([]);

  const updateDeviceConfigLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const sensorLoading = useAppSelector((state) =>
    requestingSelector(state, [OnboardingActions.REQUEST_DEVICE])
  );

  const dosingMenu = [
    {
      name: getTranslation("global.dosing"),
      icon: <ExperimentOutlined />,
      path: routePaths.deviceDosings,
    },
    {
      name: getTranslation("global.calibration"),
      icon: <ToolOutlined />,
      path: routePaths.deviceCalibration,
    },
    {
      name: getTranslation("global.overrides"),
      icon: <SyncOutlined />,
      path: routePaths.deviceOverrides,
    },
    {
      name: getTranslation("global.irrigation"),
      icon: <FireOutlined />,
      path: routePaths.irrigation,
    },
    {
      name: getTranslation("global.alarms"),
      icon: <AlertOutlined />,
      path: routePaths.deviceAlarmSetting,
    },
    {
      name: getTranslation("global.clockSettings"),
      icon: <ClockCircleOutlined />,
      path: routePaths.deviceClockSetting,
    },
    {
      name: getTranslation("global.gpioControls"),
      icon: <ScheduleOutlined />,
      path: routePaths.switchScheduling,
    },
    {
      name: getTranslation("global.configure"),
      icon: <SettingOutlined />,
      path: routePaths.deviceConfigure,
    },
    // {
    //   name: getTranslation("global.workflows"),
    //   icon: <LuWorkflow />,
    //   path: routePaths.deviceWorkflows,
    // },
  ];

  const standaloneMenu = [
    {
      name: getTranslation("global.clockSettings"),
      icon: <ClockCircleOutlined />,
      path: routePaths.deviceClockSetting,
    },
    {
      name: getTranslation("global.configure"),
      icon: <SettingOutlined />,
      path: routePaths.deviceConfigure,
    },
  ];

  const handleEditConfigOpenClose = () => {
    setIsEditingConfigOpen(!isEditingConfigOpen);
  };

  const handleStandaloneFormChange = (
    label: string,
    changedValues: number | string | boolean,
    allValues: typeof standaloneFormValues
  ) => {
    setStandaloneFormValues({ ...allValues, [label]: changedValues });

    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(selectedDevice.id, {
          preferences: {
            ...allValues,
            [label]: changedValues,
          },
        })
      );
  };

  // const selectedDeviceWithSensor = useAppSelector(
  //   OnboardingSelector.SelectSelectedDevice
  // );

  useEffect(() => {
    if (selectedDevice) {
      if (
        selectedDevice.type === DeviceType.DOSING_TYPE ||
        selectedDevice.type === DeviceType.STANDALONE_TYPE
      )
        dispatch(DeviceActions.requestDeviceConfig(selectedDevice.id));

      if (selectedDevice.type === DeviceType.DOSING_TYPE) {
        const filteredMenu = dosingMenu.filter(
          (menu) =>
            menu.path !== routePaths.deviceDosings &&
            menu.path !== routePaths.irrigation
        );

        setSelectedMenu(
          selectedDevice?.isExternalDosingPresent ? filteredMenu : dosingMenu
        );
      }

      if (selectedDevice.type === DeviceType.STANDALONE_TYPE)
        setSelectedMenu(standaloneMenu);
      if (selectedDevice.type === DeviceType.EXTERNAL_DOSING_UNIT)
        setSelectedMenu(externalDosingMenu);
    }
  }, [selectedDevice, selectedLanguage]);

  useEffect(() => {
    if (currentFarmId && devices.length === 0) {
      dispatch(DeviceActions.fetchDevices());
    }
  }, [currentFarmId, devices]);

  useEffect(() => {
    dispatch(OnboardingActions.setSelectedDevice(null));
    dispatch(OnboardingActions.requestDevice(parms.deviceId));
  }, [parms.deviceId]);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === parms.deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
    }
  }, [selectedDevice, devices]);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const handleClose = () => {
    navigate(routePaths.devices);
  };

  useEffect(() => {
    if (deviceConfig) {
      setStandaloneFormValues({
        ...standaloneFormValues,
        timeZone: deviceConfig?.clockSettings?.timeZone,
      });
    }
  }, [deviceConfig]);

  useEffect(() => {
    dispatch(OnboardingActions.requestDevice(parms.deviceId));
  }, []);

  useEffect(() => {
    if (deviceConfig) {
      setUplinkTimeInterval(deviceConfig?.configurations?.uplinkInterval);
    }
  }, [deviceConfig]);

  useEffect(() => {
    if (!updateDeviceConfigLoading) {
      setIsEditingConfigOpen(false);
    }
  }, [updateDeviceConfigLoading]);

  const sensorVisible = [
    DeviceType.STANDALONE_TYPE,
    DeviceType.DOSING_TYPE,
    DeviceType.WEATHER_STATION,
    DeviceType.WATER_FLOW_METER,
    DeviceType.WATER_PRESSURE_SENSOR,
  ];

  if (
    isHigronicsFarm(currentFarmId) &&
    selectedDevice?.type === DeviceType.DOSING_TYPE
  ) {
    const workflowsMenuExists = selectedMenu.some(
      (menu) => menu.path === routePaths.deviceWorkflows
    );

    if (!workflowsMenuExists) {
      selectedMenu.push({
        name: getTranslation("global.workflows"),
        icon: <LuWorkflow />,
        path: routePaths.deviceWorkflows,
      });
    }
  }

  return (
    <div>
      <Card
        bordered={false}
        title={
          <p className="device-name">
            {selectedDevice?.deviceName
              ? selectedDevice?.deviceName.toLowerCase()
              : ""}{" "}
            {getTranslation("global.configurations")}
          </p>
        }
        style={{ borderRadius: "10px" }}
        extra={
          <Flex gap={20}>
            <IoClose
              className="close-icon"
              data-testid="zone-close-icon"
              onClick={handleClose}
            />
          </Flex>
        }
      >
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}
        <DeviceHeader />

        {selectedDevice && selectedDevice?.networkDevice && (
          <div>
            <Divider />
            <div className="device-configuration">
              <p
                className="device-config-text"
                // style={{ marginBottom: "15px" }}
              >
                Device network info
              </p>
              <div
                style={{
                  backgroundColor: "#F5F9FC",
                  padding: "15px",
                  borderRadius: "4px",
                  marginTop: "10px",
                }}
              >
                <DeviceNetworkDetails />
              </div>
            </div>
          </div>
        )}
        {selectedDevice && <Divider />}

        {selectedDevice &&
          sensorVisible.includes(selectedDevice?.type) &&
          !selectedDevice?.isExternalDosingPresent &&
          selectedDevice?.networkDevice?.status === "ONLINE" && (
            <>
              <div
                className="device-configuration"
                style={{ marginTop: "15px" }}
              >
                <p className="device-config-text">
                  {/* {selectedDevice.type === DeviceType.STANDALONE_TYPE
                    ? getTranslation("device.climateReadings")
                    : getTranslation("device.dosingReadings")} */}
                  Sensor readings
                </p>
                {sensorLoading ? (
                  <span style={{ display: "flex", justifyContent: "center" }}>
                    <Spin indicator={<LoadingOutlined spin />} size="large" />
                  </span>
                ) : selectedDeviceSensors?.sensors &&
                  selectedDeviceSensors?.sensors.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                      marginTop: "15px",
                    }}
                  >
                    {selectedDeviceSensors.sensors.map((sensor: any) => (
                      <DeviceConnectionStatusCard
                        sensor={sensor}
                        status={selectedDeviceSensors?.networkDevice?.status}
                      />
                    ))}
                  </div>
                ) : (
                  <Empty description={getTranslation("device.notData")} />
                )}
              </div>
              <Divider />
            </>
          )}

        {selectedDevice &&
          selectedDevice?.type !== DeviceType.WEATHER_STATION && (
            <div className="device-configuration">
              <p className="device-config-text">Device configurations</p>

              {selectedDevice.specification && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    backgroundColor: "#F5F9FC",
                    padding: "15px",
                    borderRadius: "4px",
                    marginTop: "10px",
                  }}
                >
                  {Object.keys(selectedDevice.specification).map(
                    (specification) => (
                      <div>
                        <Fields
                          info={[
                            {
                              label: `${specification} `,
                              value:
                                selectedDevice?.specification?.[specification],
                            },
                          ]}
                        />
                      </div>
                    )
                  )}
                </div>
              )}

              {selectedDevice &&
              selectedMenu.length > 0 &&
              selectedDevice.type === DeviceType.STANDALONE_TYPE ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                    marginTop: "15px",
                  }}
                >
                  <ClockSetting
                    style={{ gridTemplateColumns: "1fr" }}
                    isCloseIconHide
                  />

                  <Card
                    title={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <SettingOutlined />
                        <p>Configure</p>
                      </div>
                    }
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
                            label: "Device uplink time interval",
                            value: `${
                              deviceConfig?.configurations?.uplinkInterval ?? 1
                            } Mins`,
                          },
                          {
                            label: "Uplink time (in mins)",
                            value: isEditingConfigOpen ? (
                              <InputNumber
                                value={uplinkTimeInterval}
                                onChange={(value: any) => {
                                  if (!value || value < 0) return;

                                  setUplinkTimeInterval(value as number);
                                }}
                                placeholder="Enter time interval"
                                style={{ width: "100%" }}
                                suffix="Mins"
                                type="number"
                              />
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "10px",
                                }}
                              >
                                {deviceConfig?.configurations?.uplinkInterval}{" "}
                                Mins
                                <div
                                  style={{ cursor: "pointer" }}
                                  onClick={handleEditConfigOpenClose}
                                >
                                  <FiEdit2 />
                                </div>
                              </div>
                            ),
                          },
                        ]}
                      />

                      {isEditingConfigOpen && (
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
                              label="Cancel"
                              style={{ padding: 0, width: "90px" }}
                              onClick={handleEditConfigOpenClose}
                              disabled={loading}
                            />
                            <Button
                              label="Sync"
                              style={{ padding: 0, width: "90px" }}
                              onClick={() =>
                                handleStandaloneFormChange(
                                  "uplinkInterval",
                                  uplinkTimeInterval,
                                  deviceConfig?.configurations
                                )
                              }
                              loading={updateDeviceConfigLoading}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ) : (
                <div className="dosing-menu-grid-container">
                  {selectedMenu.map((menu) => (
                    <Card
                      bordered={false}
                      style={{
                        borderRadius: "10px",
                        backgroundColor: "#F5F9FC",
                      }}
                      className="cursor_pointer"
                      onClick={() => {
                        if (menu.path) {
                          navigate(
                            menu.path?.replace(
                              ":deviceId",
                              parms.deviceId || ""
                            )
                          );
                        }
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexDirection: "column",
                        }}
                      >
                        <span style={{ fontSize: "30px" }}>{menu.icon}</span>
                        <span>{menu.name}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
      </Card>
    </div>
  );
};

export default DeviceDeatils;
