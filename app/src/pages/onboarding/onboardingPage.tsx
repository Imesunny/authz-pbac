/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import OnboardingActions from "@/redux/onboarding/action";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { Checkbox, Spin } from "antd";
import { useEffect, useState } from "react";
import { GoDot } from "react-icons/go";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { DeviceType, SKUs } from "./utilities";

const selectError = makeSelectErrorModel();

const skuContentMapping = {
  [SKUs.standalone]: (
    <li>
      <GoDot className="dot-icon" />
      <label htmlFor="standalone-box" className="growloc-description">
        <strong>Standalone Node</strong> - Turn it on and get it ready.
      </label>
    </li>
  ),

  [SKUs.dosingUnit]: (
    <li>
      <GoDot className="dot-icon" />

      <label htmlFor="dosing-machine" className="growloc-description">
        <strong>Dosing Machine</strong> - Connect to help with nutrients for
        your plants.
      </label>
    </li>
  ),

  [SKUs.climateSensor]: (
    <li>
      <GoDot className="dot-icon" />

      <label htmlFor="climate-sensor" className="growloc-description">
        <strong>Climate Sensor</strong> - Set it up to check temperature and
        moisture.
      </label>
    </li>
  ),

  [SKUs.soilSensor]: (
    <li>
      <GoDot className="dot-icon" />

      <label htmlFor="soil-sensor" className="growloc-description">
        <strong>Soil Sensor (NPK Sensor)</strong> - Use it to see if the soil is
        healthy.
      </label>
    </li>
  ),

  [SKUs.router]: (
    <li>
      <GoDot className="dot-icon" />

      <label htmlFor="internet-box" className="growloc-description">
        <strong>Internet Gateway</strong> - LoRaWAN enabled internet gateway
        router
      </label>
    </li>
  ),
};

const selectLoading = makeRequestingSelector();

const OnboardingPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const param = useParams();
  const selectedBundle = useSelector(OnboardingSelector.SelectDevices);
  const error = useAppSelector((state) =>
    selectError(state, OnboardingActions.REQUEST_DEVICES_FINISHED)
  );
  const loading = useAppSelector((state) =>
    selectLoading(state, [OnboardingActions.VERIFY_QR])
  );
  const [isChecked, setIsChecked] = useState(false);
  const [recivedDevices, setRecieveDevices] = useState<{
    [k: string]: number;
  } | null>(null);

  const onChange = (e: any) => {
    setIsChecked(e.target.checked);
  };

  useEffect(() => {
    dispatch(OnboardingActions.requestDevices(param.bundleId));
  }, []);

  useEffect(() => {
    if (selectedBundle) {
      const devices: { [k: string]: number } = {};
      selectedBundle.skus.forEach((skuKeys: string) => {
        if (!devices[skuKeys]) {
          devices[skuKeys] = 1;
        } else {
          devices[skuKeys] = devices[skuKeys] + 1;
        }
      });
      setRecieveDevices(devices);
    }
  }, [selectedBundle]);

  const handleStartOnClick = () => {
    const selectedDevice = selectedBundle.devices.find((device: any) => {
      if (
        device.type === DeviceType.ROUTER
        // && device.networkDevice.status === NetworkDeviceStatus.OFFLINE
      ) {
        return device;
      }
    });

    dispatch(OnboardingActions.setSelectedDevice(selectedDevice));

    navigate(
      routePaths.routerOnboarding
        .replace(":bundleId", param.bundleId || "")
        .replace(":deviceId", selectedDevice.id)
    );
  };

  return (
    <div>
      {(loading || !selectedBundle) && !error && (
        <>
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        </>
      )}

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

      {!loading && !error && selectedBundle && (
        <>
          <div className="onboarding-content">
            <p className="onboarding-p">
              Seamlessly connect your farm with Growloc cloud for smarter
              monitoring and control
            </p>
            <ul className="growloc-list">
              {recivedDevices &&
                Object.keys(recivedDevices).map((skuKeys) => {
                  return skuContentMapping[skuKeys];
                })}
            </ul>

            <div>
              <Checkbox onChange={onChange}>
                I confirmed above devices are delivered to me without any
                damages
                {/* You recived{" "}
                {recivedDevices &&
                  Object.keys(recivedDevices).map((deviceSku, i) => {
                    if (Object.keys(recivedDevices).length === i + 1)
                      return `and ${recivedDevices[deviceSku]} ${SKUsvalue[deviceSku]}`;
                    return `${recivedDevices[deviceSku]} ${SKUsvalue[deviceSku]}, `;
                  })} */}
              </Checkbox>
            </div>
          </div>
          <div className="start-button">
            <Button
              disabled={!isChecked}
              label={"Start"}
              style={{ width: "10rem" }}
              onClick={handleStartOnClick}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default OnboardingPage;
