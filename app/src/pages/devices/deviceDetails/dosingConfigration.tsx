import Card from "@/components/ui/card";
import Fields from "@/utilities/fields/field";
import { useEffect, useState } from "react";
import DosingConfigrationModal from "./dosingConfigrationModal";
import { Spin, Tag } from "antd";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Device } from "../types";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { LoadingOutlined } from "@ant-design/icons";
import FarmActions from "@/redux/farm/action";
import requestingSelector from "@/redux/requesting/requestingSelector";

const selectError = makeSelectErrorModel();

const defaultDosingPinCofigration = [
  {
    name: "Dosing 1",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing1",
  },
  {
    name: "Dosing 2",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing2",
  },
  {
    name: "Dosing 3",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing3",
  },
  {
    name: "Dosing 4",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing4",
  },
  {
    name: "Dosing 5",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing5",
  },
  {
    name: "Dosing 6",
    label: "",
    nutrientType: "",
    status: "",
    id: "dosing6",
  },
];

const DosingConfiguration = ({
  isDosing = false,
  device = null,
}: {
  isDosing?: boolean;
  device?: Device | null;
}) => {
  const param = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [dosingPinCofigration, setDosingPinCofigration] = useState(
    defaultDosingPinCofigration
  );
  const deviceConfig =
    useAppSelector(DeviceSelectors.SelectDeviceConfig) || device?.settings;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedDosingChannel, setSelectedDosingChannel] = useState<{
    [k: string]: string;
  } | null>(null);

  const selectedDevice: Device | null =
    useAppSelector(DeviceSelectors.SelectSelectedDevice) || device;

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

  const handleModalDone = (values: { [k: string]: string }) => {
    const { id, ...restParameter } = {
      ...selectedDosingChannel,
      ...values,
    };

    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            dosing: {
              channelConfigs: {
                [id]: {
                  ...restParameter,
                },
              },
            },
          },
          () => {
            const updatedPinConfigrations = dosingPinCofigration.map(
              (pinConfigration) => {
                if (
                  selectedDosingChannel &&
                  pinConfigration.name === selectedDosingChannel.name
                ) {
                  return {
                    ...pinConfigration,
                    ...values,
                  };
                }

                return pinConfigration;
              }
            );
            setDosingPinCofigration(updatedPinConfigrations);
            setIsModalOpen(false);
            setSelectedDosingChannel(null);
          }
        )
      );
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

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const handleOnClick = (dosingChannel: { [k: string]: string }) => {
    setSelectedDosingChannel(dosingChannel);
    setIsModalOpen(true);
  };

  const handleOnCancel = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
  };

  useEffect(() => {
    if (
      deviceConfig &&
      deviceConfig?.dosing?.channelConfigs &&
      selectedDevice
    ) {
      const updatedPinConfigrations = dosingPinCofigration.map(
        (pinConfigration) => {
          if (deviceConfig.dosing.channelConfigs[pinConfigration.id]) {
            return {
              ...pinConfigration,
              ...deviceConfig.dosing.channelConfigs[pinConfigration.id],
            };
          }

          return pinConfigration;
        }
      );

      setDosingPinCofigration(updatedPinConfigrations);
    }
  }, [deviceConfig, selectedDevice]);

  const cardContent = () => (
    <div>
      <DosingConfigrationModal
        dosingChannel={selectedDosingChannel}
        isModalOpen={isModalOpen}
        handleModalDone={handleModalDone}
        handleCancel={handleModalCancel}
      />
      {deviceConfigError && <FullAlertError error={deviceConfigError} />}
      {devicesError && <FullAlertError error={devicesError} />}
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {!loading && !deviceConfigError && !devicesError && (
        <div className="grid-container">
          {dosingPinCofigration.map(
            (card: { [k: string]: string }, i: number) => {
              return (
                <div key={i} className="grid-item">
                  <Card
                    title={card.label || card.name}
                    // bordered={false}
                    className={`cursor_pointer `}
                    onClick={() => handleOnClick(card)}
                    style={{ backgroundColor: "#F5F9FC" }}
                  >
                    <div>
                      <Fields
                        info={[
                          {
                            label: `Nutrient type`,
                            value: card.nutrientType || "-",
                          },
                          {
                            label: `Status`,
                            value: (
                              <>
                                {card.status ? (
                                  card.status === "Enabled" ? (
                                    <Tag color="success">Enabled</Tag>
                                  ) : (
                                    <Tag color="error">Disabled</Tag>
                                  )
                                ) : (
                                  "-"
                                )}
                              </>
                            ),
                          },
                        ]}
                      />
                    </div>
                  </Card>
                </div>
              );
            }
          )}
        </div>
      )}
    </div>
  );

  if (isDosing) {
    return cardContent();
  }

  return (
    <div>
      <Card
        title="Dosing Configuration"
        bordered={false}
        className="shadow-box"
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnCancel}
          />
        }
      >
        {cardContent()}
      </Card>
    </div>
  );
};

export default DosingConfiguration;
