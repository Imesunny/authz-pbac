import Input from "@/components/common/input";
import StepCard from "../../step-card";
import GpioPinConfigration from "./gpioPinConfigration";
import { useEffect, useState } from "react";
import GpioPinTesting from "./gpioPinTesting";
import SensorConfigration from "./sensorConfigration";
import { useAppSelector } from "@/hooks/redux";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { Form } from "antd";
import { Polyhouse, Sensor } from "@/pages/polyhouse/types";
import FullAlertError from "@/components/common/error/FullAlertError";
import OnboardingActions from "@/redux/onboarding/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useForm } from "antd/es/form/Form";
import { useDispatch, useSelector } from "react-redux";
import Fields from "@/utilities/fields/field";
import Button from "@/components/common/button";
import { useNavigate, useParams } from "react-router-dom";
import { DeviceType, NetworkDeviceStatus } from "../../utilities";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { ONBOARDING_API_ACTIONS } from "@/config/consts";
import { Farm } from "@/pages/farm/types";
import FarmActions from "@/redux/farm/action";
import PolyhouseActions from "@/redux/polyhouse/action";
import Checkbox from "@/components/common/checkbox";
import FarmSelectors from "@/redux/farm/farmSelectors";
import routePaths from "@/config/routePaths";
import { successToast } from "@/utilities/toast";
import { IoMdInformationCircleOutline } from "react-icons/io";
import FormItem from "antd/es/form/FormItem";
import Select from "@/components/ui/select";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { ZoneType } from "@/pages/devices/types";

const selectError = makeSelectErrorModel();
const selectLoading = makeRequestingSelector();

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

// const recievedPayload: {
//   gpios: {
//     [key: string]: object;
//   };
// } = {
//   gpios: {
//     gpio1: {
//       active: true,
//       label: "label",
//       startTime: "2025-02-14T10:00:00.000Z",
//       endTime: "2025-02-14T10:00:00.000Z",
//       description: "sbc",
//       componentId: 1,
//     },
//   },
// };

export const chunkArray = (
  arr: typeof defaultPinConfigration,
  columns: number
) => {
  const rows = Math.ceil(arr.length / columns);
  const chunked = Array.from({ length: rows }, (_, rowIndex) =>
    Array.from(
      { length: columns },
      (_, colIndex) => arr[rowIndex + colIndex * rows]
    ).filter(Boolean)
  );
  return chunked;
};

const DosingSteps = () => {
  const navigate = useNavigate();
  const [deviceDetailsForm] = useForm();
  const param = useParams();
  const dispatch = useDispatch();

  const farmError = useAppSelector((state) =>
    selectError(state, FarmActions.REQUEST_FARMS_FINISHED)
  );
  const deviceLocationError = useAppSelector((state) =>
    selectError(
      state,
      OnboardingActions.REQUEST_ASSIGN_DEVICE_LOCATION_FINISHED
    )
  );

  const [pinConfigration, setPinConfigration] = useState(
    defaultPinConfigration
  );

  const [selectedFarm, setSelectedFarm] = useState<Farm | null>();

  const [deviceName, setDeviceName] = useState<string>("");

  const [stepDetails, setStepDetails] = useState<any>({
    farm: {},
    polyhouseId: "",
    zoneId: "",
    nurseryId: "",
  });

  const farmList: Farm[] = useAppSelector(FarmSelectors.SelectDenormalizeFarm);
  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);
  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);

  const polyhouseList: Polyhouse[] = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );

  const selectedBundle = useSelector(OnboardingSelector.SelectDevices);

  const [current, setCurrent] = useState(2);

  const selectedDevice = useAppSelector(
    OnboardingSelector.SelectSelectedDevice
  );

  const isConnectionSuccess =
    selectedDevice?.networkDevice?.status === NetworkDeviceStatus.ONLINE;

  const updateError = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_UPDATE_DEVICE_DETAILS_FINISHED)
  );
  const deviceError = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_DEVICE_FINISHED)
  );

  const polyhouses = useAppSelector(PolyhouseSelectors.SelectPolyhouseOptions);

  const gpioConfigError = useAppSelector((state) =>
    selectError(state, OnboardingActions.UPDATE_GPIO_PIN_FINISHED)
  );

  const loading = useAppSelector((state) =>
    selectLoading(state, [OnboardingActions.UPDATE_GPIO_PIN])
  );

  const retryLoading = useAppSelector((state) =>
    selectLoading(state, [
      OnboardingActions.REQUEST_DEVICE,
      OnboardingActions.REQUEST_UPDATE_DEVICE_DETAILS,
      OnboardingActions.REQUEST_ASSIGN_DEVICE_LOCATION,
    ])
  );

  const handleUpdateStep = (step: number | null = null) => {
    setCurrent(step || current + 1);
  };

  const handleSubmitDeviceDetails = (values: { deviceName: string }) => {
    setDeviceName(values.deviceName);

    dispatch(
      OnboardingActions.updateDeviceDetails(
        values,
        selectedDevice.id,
        handleUpdateStep
      )
    );
  };

  useEffect(() => {
    if (selectedDevice) {
      deviceDetailsForm.setFieldValue("deviceName", selectedDevice.deviceName);
      setDeviceName(selectedDevice.deviceName);
    }
  }, [selectedDevice]);

  const handleRetryOnClick = () => {
    dispatch(OnboardingActions.requestDevice(param.deviceId));
  };

  useEffect(() => {
    if (isConnectionSuccess) setCurrent(2);
  }, [isConnectionSuccess]);

  const handleDoneClick = () => {
    const selectedDevice1 = selectedBundle.devices.find((device: any) => {
      if (
        device.type === DeviceType.DOSING_UNIT &&
        device.networkDevice.status === NetworkDeviceStatus.OFFLINE
      ) {
        return device;
      }
    });

    if (selectedDevice1) {
      dispatch(OnboardingActions.setSelectedDevice(selectedDevice1));
      if (selectedDevice1.type === DeviceType.DOSING_UNIT) {
        navigate(
          routePaths.dosingOnboarding
            .replace(":bundleId", param.bundleId || "")
            .replace(":deviceId", selectedDevice1.id)
        );
      }
    } else {
      successToast("Congratulations your device is onboarded");
      navigate("/");
    }
  };

  const handleGpioConfigration = () => {
    const pinConfigObject = pinConfigration
      .filter((pin: { [k: string]: string | boolean }) => {
        if (pin.componentId) return pin;
      })
      .reduce((acc: any, pin) => {
        const { id, ...restValues } = pin as {
          id: string;
          [k: string]: string | boolean;
        };

        const areaType =
          !restValues.zoneId && !restValues.nurseryId
            ? ZoneType.POLYHOUSE
            : restValues.zoneId
            ? ZoneType.ZONE
            : ZoneType.NURSERY;

        const areaId =
          !restValues.zoneId && !restValues.nurseryId
            ? restValues.polyhouseId
            : restValues.zoneId
            ? restValues.zoneId
            : restValues.nurseryId;

        acc[id] = {
          label: restValues.label,
          description: restValues.description,

          control: {
            componentId: restValues.componentId,
            areaType,
            areaId,
            farmId: restValues.farmId,
            polyhouseId: restValues.polyhouseId,
          },
          schedule: {
            startTime: new Date().getMilliseconds(),
            endTime: new Date().getMilliseconds(),
          },
        };
        return acc;
      }, {});

    dispatch(
      OnboardingActions.updateGpioPins(
        selectedDevice.id,
        { gpios: pinConfigObject },
        handleUpdateStep
      )
    );
  };

  useEffect(() => {
    if (!selectedDevice) handleRetryOnClick();
  }, [selectedDevice]);

  useEffect(() => {
    if (!selectedBundle) {
      dispatch(OnboardingActions.requestDevices(param.bundleId));
    }
  }, [selectedBundle]);

  useEffect(() => {
    if (selectedDevice?.settings?.gpios) {
      const updatedPinConfigrations = pinConfigration.map((pin) => {
        const pinData =
          selectedDevice.settings.gpios.configs?.[pin.id as string];

        if (typeof pin.id === "string" && pinData) {
          return {
            ...pin,
            label: pinData.label,
            description: pinData.description,
            active: pinData?.active,
            componentId: pinData?.control?.componentId,
            farmId: pinData?.control?.farmId,
            polyhouseId: pinData?.control?.polyhouseId,
            zoneId:
              pinData?.control?.areaType === ZoneType.ZONE
                ? pinData?.control?.areaId
                : null,
            nurseryId:
              pinData?.control?.areaType === ZoneType.NURSERY
                ? pinData?.control?.areaId
                : null,
            ...pinData,
          };
        }

        return pin;
      });

      setPinConfigration(updatedPinConfigrations);
    }
  }, [selectedDevice]);

  const handleAssignFarm = () => {
    const payload = {
      farmId: selectedFarm?.farmId,
    };

    dispatch(
      OnboardingActions.assignDeviceLocation(
        payload,
        selectedDevice.id,
        ONBOARDING_API_ACTIONS.onboardFarm,
        () => {
          setStepDetails({
            ...stepDetails,
            farm: selectedFarm as Farm,
          });
          dispatch(PolyhouseActions.fetchPolyhouses());
          handleUpdateStep();
        }
      )
    );
  };

  const handleSelectFarm = (farm: Farm) => {
    setSelectedFarm(farm);
    dispatch(FarmActions.selectFarm(farm.farmId));
  };

  const handleAssignPolyhouse = () => {
    const payload: any = {
      polyhouseId: stepDetails.polyhouseId,
      farmId: stepDetails.farm.farmId,
    };

    if (stepDetails.zoneId) {
      payload.zoneId = stepDetails.zoneId;
    }

    if (stepDetails.nurseryId) {
      payload.nurseryId = stepDetails.nurseryId;
    }

    dispatch(
      OnboardingActions.assignDeviceLocation(
        payload,
        selectedDevice.id,
        ONBOARDING_API_ACTIONS.onboardSensor,
        handleDoneClick
      )
    );
  };

  const onSelectPolyhouse = (polyhouseId: string) => {
    const polyhouseDetails: Polyhouse | undefined = polyhouseList.find(
      (polyhouse) => polyhouse.polyhouseId === polyhouseId
    );

    dispatch(
      PolyhouseActions.setSelectedPolyhouse(polyhouseDetails as Polyhouse)
    );

    setStepDetails({
      ...stepDetails,
      polyhouseId,
    });
  };

  const onSelectZone = (zoneId: string) => {
    setStepDetails({
      ...stepDetails,
      zoneId,
    });
  };

  const onSelectNursery = (nurseryId: string) => {
    setStepDetails({
      ...stepDetails,
      nurseryId,
    });
  };

  return (
    <div
      className="dosing-unit-onboarding-steps"
      style={{ marginBottom: "15px" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <StepCard
          isOpen
          label="Sensor connection status"
          stepNumber={1}
          isSaveHide
        >
          <>
            {selectedDevice?.sensors &&
            isConnectionSuccess &&
            selectedDevice?.sensors.length > 0 ? (
              selectedDevice.sensors.map((sensor: Sensor) => (
                <SensorConfigration
                  sensor={sensor}
                  status={selectedDevice?.networkDevice?.status}
                />
              ))
            ) : (
              <div
                style={{
                  height: "30dvh",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "20px",
                }}
              >
                <p>
                  we didn't see you online, Please check the power and internet
                  connection is properly connected
                </p>
                <Button
                  label={"Retry"}
                  style={{ width: "10rem" }}
                  className="retry-btn"
                  variant="solid"
                  onClick={handleRetryOnClick}
                  loading={retryLoading}
                />
              </div>
            )}
          </>
        </StepCard>
        <StepCard
          isOpen={current === 2}
          btnLabel="Done"
          label="Device details"
          stepNumber={2}
          onSaveClick={() => deviceDetailsForm.submit()}
          onChangeClick={() => setCurrent(2)}
          isCompleted={current !== 2 && current > 2}
          details={
            <Fields
              fieldStyle={{ flex: "0.2" }}
              info={[{ label: "Device Name", value: deviceName }]}
            />
          }
        >
          <div style={{ marginBottom: "60px" }}>
            <FullAlertError error={updateError} />
            <FullAlertError error={deviceError} />
            <Form form={deviceDetailsForm} onFinish={handleSubmitDeviceDetails}>
              <div className="device-details-container">
                <Input
                  label="Device name"
                  name="deviceName"
                  placeholder="Enter device name"
                />
              </div>
            </Form>
          </div>
        </StepCard>

        <StepCard
          isOpen={current === 3}
          btnLabel="Done"
          label="GPIO pin configration"
          stepNumber={3}
          onSaveClick={handleGpioConfigration}
          onChangeClick={() => setCurrent(3)}
          saveLoading={loading}
          isCompleted={current !== 3 && current > 3}
          details={
            <span style={{ fontSize: "14px", color: "gray" }}>
              GPIO pin configured successfully
            </span>
          }
        >
          {gpioConfigError && <FullAlertError error={gpioConfigError} />}
          <GpioPinConfigration
            pinConfigrations={pinConfigration}
            setPinConfigrations={setPinConfigration}
          />
        </StepCard>

        <StepCard
          isOpen={current === 4}
          btnLabel="Done"
          label="GPIO pin testing"
          stepNumber={4}
          onSaveClick={() => setCurrent(5)}
          onChangeClick={() => setCurrent(4)}
          isCompleted={current !== 4 && current > 4}
          details={
            <span style={{ fontSize: "14px", color: "gray" }}>
              GPIO pin testing done
            </span>
          }
        >
          {gpioConfigError && <FullAlertError error={gpioConfigError} />}
          <GpioPinTesting
            pinConfigrations={pinConfigration}
            setPinConfigrations={setPinConfigration}
          />
        </StepCard>

        <StepCard
          btnLabel="Save"
          label="Farms"
          stepNumber={5}
          isOpen={current === 5}
          onSaveClick={handleAssignFarm}
          isSaveDisable={!selectedFarm?.farmId}
          saveLoading={loading}
          isCompleted={current !== 5 && stepDetails?.farm?.farmId !== ""}
          details={
            stepDetails?.farm?.name ? (
              <Fields
                fieldStyle={{ flex: "0.2" }}
                info={[{ label: "Farm", value: stepDetails?.farm?.name }]}
              />
            ) : null
          }
          onChangeClick={() => handleUpdateStep(5)}
        >
          <FullAlertError error={farmError} />
          <FullAlertError error={deviceLocationError} />

          <div className="farm-list-container">
            {farmList.map((farm) => {
              return (
                <div
                  className="farm-card"
                  onClick={() => handleSelectFarm(farm)}
                >
                  <Checkbox
                    label={farm.name}
                    checked={farm.farmId === selectedFarm?.farmId}
                  />
                </div>
              );
            })}
          </div>
        </StepCard>

        <StepCard
          btnLabel="Save"
          label="Dosing placing"
          stepNumber={6}
          isOpen={current === 6}
          onSaveClick={handleAssignPolyhouse}
          saveLoading={loading}
        >
          <FullAlertError error={deviceLocationError} />

          <div>
            <div className="sensor-placing-info">
              <IoMdInformationCircleOutline fontSize={15} />
              <p className="description">
                Device can be placed either at the polyhouse level, zone level,
                or nursery level.
              </p>
            </div>
            <div className="sensor-description">
              <p className="description">
                {" "}
                - If you want to place the device at the zone level or nursery
                level, then you have to select the appropriate polyhouse and
                then zone or nursery.
              </p>
              <p className="description">
                - If you want to place the device at the polyhouse level, then
                select only the polyhouse and zone and nursery shall be empty.
              </p>
            </div>

            <Form layout="vertical">
              <div className="sensor-placing-container">
                <FormItem label="Polyhouse">
                  <Select
                    onChange={onSelectPolyhouse}
                    style={{ width: "100%" }}
                    placeholder="Select Polyhouse"
                    options={polyhouses}
                  />
                </FormItem>
                <FormItem label="Zone">
                  <Select
                    onChange={onSelectZone}
                    style={{ width: "100%" }}
                    placeholder="Select Zone"
                    options={zoneList}
                    allowClear
                    disabled={Boolean(stepDetails.nurseryId)}
                  />
                </FormItem>
                <FormItem label="Nursery">
                  <Select
                    onChange={onSelectNursery}
                    style={{ width: "100%" }}
                    placeholder="Select Nursery"
                    options={nurseryList}
                    allowClear
                    disabled={Boolean(stepDetails.zoneId)}
                  />
                </FormItem>
              </div>
            </Form>
          </div>
        </StepCard>
      </div>
    </div>
  );
};

export default DosingSteps;
