import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import Button from "@/components/common/button";
import { useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";
import OnboardingActions from "@/redux/onboarding/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useDispatch, useSelector } from "react-redux";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { DeviceType, NetworkDeviceStatus } from "@/pages/onboarding/utilities";
import FullAlertError from "@/components/common/error/FullAlertError";
import { LuPartyPopper } from "react-icons/lu";

const selectError = makeSelectErrorModel();

const VerifyConnectionStep = () => {
  const param = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loading = useAppSelector((state) =>
    requestingSelector(state, [OnboardingActions.REQUEST_DEVICE])
  );

  const error = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_DEVICE_FINISHED)
  );

  const selectedDevice = useSelector(OnboardingSelector.SelectSelectedDevice);
  const selectedBundle = useSelector(OnboardingSelector.SelectDevices);

  const handleRetryOnClick = () => {
    dispatch(OnboardingActions.requestDevice(param.deviceId));
  };

  useEffect(() => {
    if (!selectedDevice) handleRetryOnClick();
  }, [selectedDevice]);

  const handleDoneClick = () => {
    let selectedDevice1 = selectedBundle.devices.find((device: any) => {
      if (
        device.type === DeviceType.ROUTER &&
        device.networkDevice.status === NetworkDeviceStatus.OFFLINE &&
        device.id !== selectedDevice.id
      ) {
        return device;
      }
    });
    if (!selectedDevice1) {
      selectedDevice1 = selectedBundle.devices.find((device: any) => {
        if (
          device.type === DeviceType.STANDALONE_DEVICE
          // &&
          // device.networkDevice.status === NetworkDeviceStatus.OFFLINE
        ) {
          return device;
        }
      });
    }
    dispatch(OnboardingActions.setSelectedDevice(selectedDevice1));

    if (selectedDevice1.type === DeviceType.ROUTER)
      navigate(
        routePaths.routerOnboarding
          .replace(":bundleId", param.bundleId || "")
          .replace(":deviceId", selectedDevice1.id)
      );
    else if (selectedDevice1.type === DeviceType.STANDALONE_DEVICE) {
      navigate(
        routePaths.onboardingStandaloneDevice
          .replace(":bundleId", param.bundleId || "")
          .replace(":deviceId", selectedDevice1.id)
      );
    }
  };

  return (
    <div>
      {!loading && error && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <FullAlertError error={error} />
          <Button
            style={{ width: "auto" }}
            label="Back To Dashboard"
            onClick={() => navigate("/")}
          />
        </div>
      )}
      {loading && (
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
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>

          <p style={{ color: "gray" }}>
            Please wait, we are checking the internet connection. This will take
            a few seconds.
          </p>
        </div>
      )}
      {!loading &&
        !error &&
        selectedDevice.networkDevice.status !== NetworkDeviceStatus.OFFLINE && (
          <div
            style={{
              height: "30dvh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <LuPartyPopper fontSize={20} />
            <p>
              Congratulations! Your router is successfully connected to the
              Growloc cloud.
            </p>
          </div>
        )}

      {!loading &&
        selectedDevice.networkDevice.status === NetworkDeviceStatus.OFFLINE &&
        !error && (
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
            />
          </div>
        )}

      <div className="router-steps-buttons">
        <Button
          disabled={
            loading ||
            error ||
            selectedDevice.networkDevice.status === NetworkDeviceStatus.OFFLINE
          }
          label={"Done"}
          style={{ width: "10rem" }}
          onClick={handleDoneClick}
        />
      </div>
    </div>
  );
};

export default VerifyConnectionStep;
