import Fields from "@/utilities/fields/field";
import { Images } from "@/utilities/imagesPath";
import { Divider, Empty } from "antd";
import "./style.scss";
import Button from "@/components/common/button";
import { useEffect, useState } from "react";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import { NetworkDeviceStatus, NetworkDeviceStatusType } from "../utilities";
import { useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import OnboardingActions from "@/redux/onboarding/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { roundToTwoDecimals } from "@/utilities/maths";

const selectLoading = makeRequestingSelector();

interface Sensor {
  sensorComponent: keyof typeof Images;
  parameters: {
    label: any;
    value: string;
  }[];
}

const DeviceConnectionStatusCard = ({
  sensor,
  status,
}: {
  sensor: Sensor;
  status: NetworkDeviceStatusType;
}) => {
  const param = useParams();
  const dispatch = useAppDispatch();

  const isConnectionSuccess = status === NetworkDeviceStatus.ONLINE;
  const imageName = sensor.sensorComponent.toUpperCase().replaceAll(" ", "_");

  const [connectionParameter, setConnectionParameter] = useState<
    {
      label: any;
      value: string;
    }[]
  >([]);

  const loading = useAppSelector((state) =>
    selectLoading(state, [OnboardingActions.REQUEST_DEVICE])
  );

  const handleRetry = () => {
    dispatch(OnboardingActions.requestDevice(param.deviceId));
  };

  useEffect(() => {
    const parameters = sensor.parameters.map((parameter: any) => {
      return {
        label: parameter.uiLabel,
        value: !isNaN(+parameter.currentValue)
          ? `${roundToTwoDecimals(+parameter.currentValue)} ${getSensorUnit(
              parameter.unit
            )}`
          : `${parameter.currentValue} ${getSensorUnit(parameter.unit)}`,
      };
    });

    setConnectionParameter(parameters);
  }, []);

  return (
    <div className="device-connection-card">
      <div className="image">
        <img
          src={
            Images[imageName as keyof typeof Images]
              ? Images[imageName as keyof typeof Images]
              : Images.DEVICE
          }
          alt="device"
          className="img"
        />
      </div>

      <div className="connection-details">
        <div className="detail-header">
          <p className="sensor-name">
            {sensor.sensorComponent.replaceAll("_", " ").toLowerCase()}
          </p>
          <div
            className={`connection-status ${
              isConnectionSuccess ? "success" : "error"
            }`}
          >
            {isConnectionSuccess
              ? getTranslation("device.connected")
              : getTranslation("device.error")}
          </div>
        </div>
        <Divider className="divider" />

        {!isConnectionSuccess ? (
          <div className="not-found-container">
            <p className="not-found-text">
              {getTranslation("device.connectionError")}
            </p>

            <Button
              label="Retry"
              className="retry-btn"
              onClick={handleRetry}
              loading={loading}
            />
          </div>
        ) : connectionParameter.length > 0 ? (
          <Fields info={connectionParameter} />
        ) : (
          <Empty />
        )}
      </div>
    </div>
  );
};

export default DeviceConnectionStatusCard;
