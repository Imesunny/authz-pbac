/* eslint-disable */
import Card from "@/components/ui/card";
import GpioPinConfigrationModal from "@/pages/onboarding/dosingUnit/dosingSteps/gpioPinConfigrationModal";
// import OnboardingActions from "@/redux/onboarding/action";

import { NoImage } from "@/assets/images";
import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import OnboardingActions from "@/redux/onboarding/action";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { LoadingOutlined } from "@ant-design/icons";
import { Flex, Spin } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Device, GPIOIcon, ZoneType } from "../types";
import "./style.scss";
import { removeByActionType } from "@/redux/error/errorAction";
import SwitchControl from "./switch";
import UserActions from "@/redux/user/actions";

const selectError = makeSelectErrorModel();

const defaultPinConfigration: { [k: string]: string | boolean }[] = [
  {
    label: "",
    name: "GPIO 1",
    active: false,
    id: "gpio1",
  },
  // {
  //   label: "FAN",
  //   name: "GPIO 1",
  //   active: false,
  //   id: "gpio1",
  //   componentId: "1",
  // },
  {
    label: "",
    name: "GPIO 2",
    active: false,
    id: "gpio2",
  },
  {
    label: "",
    name: "GPIO 3",
    active: false,
    id: "gpio3",
  },
  {
    label: "",
    name: "GPIO 4",
    active: false,
    id: "gpio4",
  },
  {
    label: "",
    name: "GPIO 5",
    active: false,
    id: "gpio5",
  },
  {
    label: "",
    name: "GPIO 6",
    active: false,
    id: "gpio6",
  },
  {
    label: "",
    name: "GPIO 7",
    active: false,
    id: "gpio7",
  },
  {
    label: "",
    name: "GPIO 8",
    active: false,
    id: "gpio8",
  },
  {
    label: "",
    name: "GPIO 9",
    active: false,
    id: "gpio9",
  },
  {
    label: "",
    name: "GPIO 10",
    active: false,
    id: "gpio10",
  },
  {
    label: "",
    name: "GPIO 11",
    active: false,
    id: "gpio11",
  },
  {
    label: "",
    name: "GPIO 12",
    active: false,
    id: "gpio12",
  },
  {
    label: "",
    name: "GPIO 13",
    active: false,
    id: "gpio13",
  },
  {
    label: "",
    name: "GPIO 14",
    active: false,
    id: "gpio14",
  },
  {
    label: "",
    name: "GPIO 15",
    active: false,
    id: "gpio15",
  },
  {
    label: "",
    name: "GPIO 16",
    active: false,
    id: "gpio16",
  },
  {
    label: "",
    name: "GPIO 17",
    active: false,
    id: "gpio17",
  },
  {
    label: "",
    name: "GPIO 18",
    active: false,
    id: "gpio18",
  },
  {
    label: "",
    name: "GPIO 19",
    active: false,
    id: "gpio19",
  },
  {
    label: "",
    name: "GPIO 20",
    active: false,
    id: "gpio20",
  },
  {
    label: "",
    name: "GPIO 21",
    active: false,
    id: "gpio21",
  },
  {
    label: "",
    name: "GPIO 22",
    active: false,
    id: "gpio22",
  },
  {
    label: "",
    name: "GPIO 23",
    active: false,
    id: "gpio23",
  },
  {
    label: "",
    name: "GPIO 24",
    active: false,
    id: "gpio24",
  },
];

const SwitchScheduling = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dispatch = useDispatch();
  const parms = useParams();
  const navigate = useNavigate();
  const [selectedPin, setSelectedPin] = useState<{
    [k: string]: string | boolean;
  } | null>(null);

  const [pinConfigrations, setPinConfigrations] = useState<
    {
      [k: string]: string | boolean;
    }[]
  >([]);
  const [pinUnConfigrations, setPinUnConfigrations] = useState<
    {
      label: string;
      value: string;
    }[]
  >([]);

  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );

  const queueItems = useAppSelector(DeviceSelectors.SelectQueueItems);

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const deviceConfigError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED)
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const polyhouseList = useAppSelector(
    PolyhouseSelectors.SelectPolyhouseOptions
  );
  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);
  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);

  const devicesError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const updateControlValueError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
  );

  const updateControlValueLoading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.UPDATE_CONTROL_VALUE])
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      DeviceActions.REQUEST_DEVICE_CONFIG,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const handelOnClick = () => {
    setIsModalOpen(true);
  };
  const handelEditClick = (pin: any) => {
    setSelectedPin(pin);
    setIsModalOpen(true);
  };

  const handleModalDone = (values: { [k: string]: string | boolean }) => {
    let areaName = "";
    const areaType =
      !values.zoneId && !values.nurseryId
        ? ZoneType.POLYHOUSE
        : values.zoneId
        ? ZoneType.ZONE
        : ZoneType.NURSERY;

    const areaId =
      !values.zoneId && !values.nurseryId
        ? values.polyhouseId
        : values.zoneId
        ? values.zoneId
        : values.nurseryId;

    const schedule = {
      startTime: values.startTime
        ? dayjs(values.startTime as string).format("HH:mm:ss")
        : null,
      endTime: values.endTime
        ? dayjs(values.endTime as string).format("HH:mm:ss")
        : null,
    };

    if (areaType === ZoneType.NURSERY && values.nurseryId) {
      areaName = nurseryList.find(
        (nursery) => nursery.value === values?.nurseryId
      ).label;
    } else if (areaType === ZoneType.ZONE && values.zoneId) {
      areaName = zoneList.find((zone) => zone.value === values?.zoneId).label;
    } else if (areaType === ZoneType.POLYHOUSE && values.polyhouseId) {
      areaName = polyhouseList.find(
        (polyhouse) => polyhouse.value === values?.polyhouseId
      ).label;
    }

    let control = {
      label: values.label,
      description: values.description,
      componentId: values.componentId,
      areaType,
      areaId,
      areaName,
      farmId: values.farmId,
      polyhouseId: values.polyhouseId,
      gpio: values.gpio,
      workflowId: values.workflowId,
      deviceId: selectedDevice ? selectedDevice.id : "",
    };

    if (!areaId && !areaName && !values.polyhouseId) {
      control = {
        ...control,
        farmId: selectedFarmId,
        areaName: selectedFarm?.name,
        areaId: selectedFarmId,
        areaType: ZoneType.FARM,
      };
    }

    if (
      selectedPin &&
      typeof selectedPin.id === "string" &&
      deviceConfig.gpios[selectedPin.id]
    )
      dispatch(
        OnboardingActions.updateGpio(
          {
            control: {
              ...control,
              componentId: control.componentId,
            },
            schedule: {
              ...schedule,
            },
          },
          typeof selectedPin?.controlId === "string"
            ? selectedPin.controlId
            : "",
          (result) => {
            const updatedPinConfigrations =
              pinConfigrations &&
              pinConfigrations.map(
                (pinConfigration: { [k: string]: string | boolean }) => {
                  if (selectedPin && pinConfigration.id === selectedPin.id) {
                    return {
                      ...pinConfigration,
                      ...result,
                      ...schedule,
                    };
                  }

                  return pinConfigration;
                }
              );
            setPinConfigrations(updatedPinConfigrations);
            setIsModalOpen(false);
            setSelectedPin(null);
          }
        )
      );
    else
      dispatch(
        DeviceActions.configureGPIO({ control, schedule }, (result) => {
          const updatedPinConfigrations =
            pinConfigrations &&
            pinConfigrations.map(
              (pinConfigration: { [k: string]: string | boolean }) => {
                if (selectedPin && pinConfigration.name === selectedPin.name) {
                  return {
                    ...pinConfigration,
                    ...result,
                    ...schedule,
                  };
                }

                return pinConfigration;
              }
            );
          setPinConfigrations(updatedPinConfigrations);
          setIsModalOpen(false);
          setSelectedPin(null);
        })
      );
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setSelectedPin(null);
  };

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId, devices]);
  useEffect(() => {
    if (currentFarmId)
      dispatch(
        DeviceActions.requestDeviceWorkflowStatus(parms.deviceId as string)
      );
  }, [currentFarmId]);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === parms.deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
      if (selectedDeviceByParam)
        dispatch(DeviceActions.requestDeviceConfig(selectedDeviceByParam.id));
    }
  }, [selectedDevice, devices]);

  const handleClose = () => {
    if (parms.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", parms.deviceId));
    }
  };

  const handleToggle = (isActive: boolean, data: any) => {
    dispatch(
      PolyhouseActions.updateControl(
        {
          control: {
            active: isActive,
            gpio: data.id,
            deviceId: parms.deviceId,
          },
          schedule: {
            startTime: data.startTime,
            endTime: data.endTime,
          },
        },
        data.controlId,
        (result: any) => {
          const updatedPinConfigrations =
            pinConfigrations &&
            pinConfigrations.map(
              (pinConfigration: { [k: string]: string | boolean }) => {
                if (pinConfigration.id === data.id) {
                  return {
                    ...pinConfigration,
                    ...result,
                  };
                }
                return pinConfigration;
              }
            );

          setPinConfigrations(updatedPinConfigrations);
        }
      )
    );
  };

  const handleLocationRedirect = (gpio: any) => {
    if (!gpio?.areaType) return;

    const isPolyhouse = ZoneType.POLYHOUSE === gpio.areaType;

    dispatch(PolyhouseActions.setSelectedPolyhouse(null));
    dispatch(PolyhouseActions.setSelectedZone(null));
    dispatch(PolyhouseActions.setSelectedNursery(null));

    navigate(
      isPolyhouse
        ? isFarmTypeOpen
          ? routePaths.plotDetails.replace(":polyhouseId", gpio?.polyhouseId)
          : routePaths.polyhouseDetails.replace(
              ":polyhouseId",
              gpio?.polyhouseId
            )
        : isFarmTypeOpen
        ? routePaths[
            (gpio?.areaType?.toLowerCase() +
              "Details") as keyof typeof routePaths
          ]
            .replace("polyhouse", "plot")
            .replace(":polyhouseId", gpio?.polyhouseId)
            .replace(`:${gpio?.areaType?.toLowerCase()}Id`, gpio?.areaId)
        : routePaths[
            (gpio?.areaType?.toLowerCase() +
              "Details") as keyof typeof routePaths
          ]
            .replace(":polyhouseId", gpio?.polyhouseId)
            .replace(`:${gpio?.areaType?.toLowerCase()}Id`, gpio?.areaId)
    );
  };

  useEffect(() => {
    dispatch(UserActions.fetchUsers());

    return () => {
      dispatch(
        removeByActionType(PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
      );
    };
  }, []);

  useEffect(() => {
    if (deviceConfig?.gpios) {
      const updatedPinConfigrations: any = [];
      const pinUnConfigrationList: any = [];

      defaultPinConfigration.forEach((pin) => {
        const pinData = deviceConfig?.gpios?.[pin.id as string];

        if (typeof pin.id === "string" && deviceConfig?.gpios?.[pin.id]) {
          updatedPinConfigrations.push({
            ...pin,
            zoneId:
              pinData?.control?.areaType === ZoneType.ZONE
                ? pinData?.control?.areaId
                : null,
            nurseryId:
              pinData?.control?.areaType === ZoneType.NURSERY
                ? pinData?.control?.areaId
                : null,
            ...pinData?.control,
            ...pinData?.schedule,
          });
        } else {
          pinUnConfigrationList.push({
            label: pin.name,
            value: pin.id,
          });
        }
      });

      setPinConfigrations(updatedPinConfigrations);
      setPinUnConfigrations(pinUnConfigrationList);
    }
  }, [JSON.stringify(deviceConfig?.gpios), deviceConfig?.gpios]);

  return (
    <Card
      title={getTranslation("global.gpioControls")}
      extra={
        <Flex gap={20}>
          <Button
            label="Configure GPIO"
            style={{ width: "150px", padding: "0" }}
            onClick={handelOnClick}
          />
          <IoClose
            className="close-icon"
            data-testid="zone-close-icon"
            onClick={handleClose}
          />
        </Flex>
      }
    >
      {deviceConfigError && <FullAlertError error={deviceConfigError} />}
      {devicesError && <FullAlertError error={devicesError} />}
      <FullAlertError error={updateControlValueError} />

      {(loading || !pinConfigrations) && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {pinConfigrations && !loading && !deviceConfigError && !devicesError && (
        <div className="gpio-switch-cards">
          {pinConfigrations.map((gpio: any) => {
            const Icon =
              gpio.componentId != null &&
              typeof gpio.componentId === "number" &&
              GPIOIcon[gpio.componentId as keyof typeof GPIOIcon]
                ? GPIOIcon[gpio.componentId as keyof typeof GPIOIcon]
                : NoImage;

            const isRequestQueue =
              queueItems &&
              Array.isArray(queueItems) &&
              queueItems?.find(
                (queueItem: any) =>
                  queueItem?.metadata?.control?.controlId === gpio?.controlId
              );

            let queueItem = null;
            if (queueItems && Array.isArray(queueItems)) {
              queueItem = queueItems?.find(
                (queueItem: any) =>
                  queueItem?.metadata?.control?.controlId === gpio?.controlId
              );
            }
            // console.log("isRequestQueue", isRequestQueue,gpio,queueItems);
            return (
              <SwitchControl
                Icon={Icon}
                gpio={gpio}
                isRequestQueue={isRequestQueue}
                handelEditClick={handelEditClick}
                handleToggle={handleToggle}
                updateControlValueLoading={updateControlValueLoading}
                handleLocationRedirect={handleLocationRedirect}
                queueItem={queueItem}
                // setIsShowLoading={setIsShowLoading}
              />
            );
          })}
        </div>
      )}

      <GpioPinConfigrationModal
        gpioPin={selectedPin}
        isModalOpen={isModalOpen}
        handleModalDone={handleModalDone}
        handleCancel={handleModalCancel}
        unconfigratedPins={pinUnConfigrations}
      />
    </Card>
  );
};

export default SwitchScheduling;
