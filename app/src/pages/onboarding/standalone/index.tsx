import Checkbox from "@/components/common/checkbox";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Select from "@/components/ui/select";
import { ONBOARDING_API_ACTIONS } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Farm } from "@/pages/farm/types";
import { Polyhouse } from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import OnboardingActions from "@/redux/onboarding/action";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import Fields from "@/utilities/fields/field";
import { Images } from "@/utilities/imagesPath";
import { successToast } from "@/utilities/toast";
import { Empty } from "antd";
import { useEffect, useState } from "react";
import { IoIosCloseCircle, IoMdInformationCircleOutline } from "react-icons/io";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DeviceConnectionStatusCard from "../deviceConnectionStatusCard";
import OnboardingLayout from "../onboardingLayout";
import StepCard from "../step-card";
import { DeviceType, NetworkDeviceStatus } from "../utilities";
import "./style.scss";

const selectLoading = makeRequestingSelector();
const selectError = makeSelectErrorModel();

const Standalone = () => {
  const param = useParams();
  const dispatch = useAppDispatch();
  const [deviceDetailsForm] = useForm();
  const [sensorPlacingForm] = useForm();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentStep, setCurrentStep] = useState(1);
  const [stepDetails, setStepDetails] = useState<any>({
    deviceName: "",
    farm: {},
    polyhouseId: "",
    zoneId: "",
    nurseryId: "",
  });
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>();

  const selectedBundle = useSelector(OnboardingSelector.SelectDevices);
  const loading = useAppSelector((state) =>
    selectLoading(state, [
      OnboardingActions.REQUEST_UPDATE_DEVICE_DETAILS,
      OnboardingActions.REQUEST_ASSIGN_DEVICE_LOCATION,
    ])
  );
  const updateError = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_UPDATE_DEVICE_DETAILS_FINISHED)
  );
  const deviceError = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_DEVICE_FINISHED)
  );
  const farmError = useAppSelector((state) =>
    selectError(state, FarmActions.REQUEST_FARMS_FINISHED)
  );
  const deviceLocationError = useAppSelector((state) =>
    selectError(
      state,
      OnboardingActions.REQUEST_ASSIGN_DEVICE_LOCATION_FINISHED
    )
  );

  const polyhouseList: Polyhouse[] = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );
  const polyhouses = useAppSelector(PolyhouseSelectors.SelectPolyhouseOptions);
  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);
  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);
  const farmList: Farm[] = useAppSelector(FarmSelectors.SelectDenormalizeFarm);
  const selectedDevice = useAppSelector(
    OnboardingSelector.SelectSelectedDevice
  );

  const handleDoneClick = () => {
    let selectedDevice1 = selectedBundle.devices.find((device: any) => {
      if (
        device.type === DeviceType.STANDALONE_DEVICE &&
        // device.networkDevice.status === NetworkDeviceStatus.OFFLINE &&
        device.id !== selectedDevice.id &&
        !device.location.farmId
      ) {
        return device;
      }
    });

    if (!selectedDevice1) {
      selectedDevice1 = selectedBundle.devices.find((device: any) => {
        if (
          device.type === DeviceType.DOSING_UNIT
          // &&
          // device.networkDevice.status === NetworkDeviceStatus.OFFLINE
        ) {
          return device;
        }
      });
    }

    if (selectedDevice1) {
      dispatch(OnboardingActions.setSelectedDevice(selectedDevice1));

      if (selectedDevice1.type === DeviceType.STANDALONE_DEVICE)
        navigate(
          routePaths.onboardingStandaloneDevice
            .replace(":bundleId", param.bundleId || "")
            .replace(":deviceId", selectedDevice1.id)
        );
      else if (selectedDevice1.type === DeviceType.DOSING_UNIT) {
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

  const handleUpdateStep = (step: number | null = null) => {
    sensorPlacingForm.resetFields();

    setCurrentStep(step || currentStep + 1);
  };

  const handleSubmitDeviceDetails = (values: any) => {
    setStepDetails({
      ...stepDetails,
      deviceName: values.deviceName,
    });

    dispatch(
      OnboardingActions.updateDeviceDetails(
        values,
        selectedDevice.id,
        handleUpdateStep
      )
    );
  };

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
            polyhouseId: "",
            zoneId: "",
            nurseryId: "",
          });
          dispatch(PolyhouseActions.fetchPolyhouses());
          sensorPlacingForm.resetFields();
          handleUpdateStep();
        }
      )
    );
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

  const handleSelectFarm = (farm: Farm) => {
    setSelectedFarm(farm);
    dispatch(FarmActions.selectFarm(farm.farmId));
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

  const handleResetState = () => {
    setStepDetails({
      deviceName: "",
      farm: {},
      polyhouseId: "",
      zoneId: "",
      nurseryId: "",
    });

    setCurrentStep(1);
    setSelectedFarm(null);
  };

  useEffect(() => {
    if (!selectedBundle) {
      dispatch(OnboardingActions.requestDevices(param.bundleId));
    }

    dispatch(FarmActions.fetchFarms());
    dispatch(OnboardingActions.requestDevice(param.deviceId));
  }, [location]);

  // useEffect(() => {
  //   if (!selectedDevice)
  //     dispatch(OnboardingActions.requestDevice(param.deviceId));
  // }, [selectedDevice]);

  // useEffect(() => {
  //   if (currentStep === 2)
  //     dispatch(OnboardingActions.requestDevice(param.deviceId));
  // }, [currentStep]);

  useEffect(() => {
    if (selectedDevice) {
      handleResetState();

      deviceDetailsForm.setFieldValue("deviceName", selectedDevice.deviceName);
      setStepDetails({
        deviceName: selectedDevice.deviceName,
        farm: {},
        polyhouseId: "",
        zoneId: "",
        nurseryId: "",
      });
    }
  }, [selectedDevice]);

  return (
    <OnboardingLayout
      title="Onboarding controller and standalone unit"
      deviceImage={Images.DEVICE}
      deviceName="Standalone Device"
      deviceDescription="The Standalone Device is the main box that controls your farm system. It connects all your devices, takes information from sensors, and sends it to your phone or computer using the internet. It’s like the 'boss' that makes sure everything works properly."
    >
      <div className="standalone-container">
        <StepCard
          btnLabel="Save"
          label="Device details"
          stepNumber={1}
          isOpen={currentStep === 1}
          saveLoading={loading}
          onSaveClick={() => deviceDetailsForm.submit()}
          isCompleted={currentStep !== 1 && stepDetails.deviceName !== ""}
          isSaveDisable={stepDetails.deviceName === ""}
          onChangeClick={() => handleUpdateStep(1)}
          details={
            <Fields
              fieldClassName="device-details"
              info={[{ label: "Device Name", value: stepDetails.deviceName }]}
            />
          }
        >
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
        </StepCard>
        <StepCard
          btnLabel="Save"
          label="Device connection status"
          stepNumber={2}
          isOpen={currentStep === 2}
          onSaveClick={() => handleUpdateStep()}
          onChangeClick={() => handleUpdateStep(2)}
          isCompleted={
            currentStep > 2 &&
            selectedDevice?.networkDevice?.status === NetworkDeviceStatus.ONLINE
          }
          details="All devices are connected successfully!"
        >
          <div className="device-connection-status">
            <div className="device-connection-info">
              <IoMdInformationCircleOutline fontSize={15} />
              <p className="description">
                Make sure sensors are connected to the standalone device
                properly as well as standalone device connected to internet
              </p>
            </div>

            <div className="device-connection-card-container">
              {selectedDevice?.sensors && selectedDevice?.sensors.length > 0 ? (
                selectedDevice.sensors.map((sensor: any) => (
                  <DeviceConnectionStatusCard
                    sensor={sensor}
                    status={selectedDevice?.networkDevice?.status}
                  />
                ))
              ) : (
                <Empty />
              )}
            </div>
          </div>
        </StepCard>
        <StepCard
          btnLabel="Save"
          label="Farms"
          stepNumber={3}
          isOpen={currentStep === 3}
          onSaveClick={handleAssignFarm}
          isSaveDisable={!selectedFarm?.farmId}
          saveLoading={loading}
          isCompleted={currentStep !== 3 && stepDetails?.farm?.farmId !== ""}
          details={
            stepDetails?.farm?.name ? (
              <Fields
                fieldStyle={{ flex: "0.2" }}
                info={[{ label: "Farm", value: stepDetails?.farm?.name }]}
              />
            ) : null
          }
          onChangeClick={() => handleUpdateStep(3)}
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
          label="Sensor placing"
          stepNumber={4}
          isOpen={currentStep === 4}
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

            <Form layout="vertical" form={sensorPlacingForm}>
              <div className="sensor-placing-container">
                <FormItem label="Polyhouse">
                  <Select
                    onChange={onSelectPolyhouse}
                    style={{ width: "100%" }}
                    placeholder="Select Polyhouse"
                    options={polyhouses}
                    value={stepDetails.polyhouseId}
                  />
                </FormItem>
                <FormItem label="Zone">
                  <Select
                    onChange={onSelectZone}
                    style={{ width: "100%" }}
                    placeholder="Select Zone"
                    options={zoneList}
                    allowClear={{
                      clearIcon: (
                        <IoIosCloseCircle
                          fontSize={20}
                          style={{
                            marginTop: "-4px",
                            color: "red",
                            marginRight: "10px",
                          }}
                        />
                      ),
                    }}
                    disabled={Boolean(stepDetails.nurseryId)}
                    value={stepDetails.zoneId ?? null}
                  />
                </FormItem>
                <FormItem label="Nursery">
                  <Select
                    onChange={onSelectNursery}
                    style={{ width: "100%" }}
                    placeholder="Select Nursery"
                    options={nurseryList}
                    allowClear={{
                      clearIcon: (
                        <IoIosCloseCircle
                          fontSize={20}
                          style={{
                            marginTop: "-4px",
                            color: "red",
                            marginRight: "10px",
                          }}
                        />
                      ),
                    }}
                    value={stepDetails.nurseryId}
                    disabled={Boolean(stepDetails.zoneId)}
                  />
                </FormItem>
              </div>
            </Form>
          </div>
        </StepCard>
      </div>
    </OnboardingLayout>
  );
};

export default Standalone;
