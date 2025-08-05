import Fields from "@/utilities/fields/field";
import { Images } from "@/utilities/imagesPath";
import { Divider, Empty } from "antd";
import "../../deviceConnectionStatusCard/style.scss";
import Button from "@/components/common/button";
import { useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { NetworkDeviceStatus } from "../../utilities";
import { useEffect, useState } from "react";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import OnboardingActions from "@/redux/onboarding/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { Sensor, Parameter } from "@/pages/polyhouse/types";

const selectLoading = makeRequestingSelector();

const SensorConfigration = ({
  sensor,
  status = "",
}: {
  sensor: Sensor;
  status: string;
}) => {
  const param = useParams();
  const dispatch = useAppDispatch();

  const isConnectionSuccess = status === NetworkDeviceStatus.OFFLINE;

  const [connectionParameter, setConnectionParameter] = useState<
    { label: string; value: string }[]
  >([]);

  const loading = useAppSelector((state) =>
    selectLoading(state, [OnboardingActions.REQUEST_DEVICE])
  );

  const handleRetry = () => {
    dispatch(OnboardingActions.requestDevice(param.deviceId));
  };

  useEffect(() => {
    const parameters = sensor.parameters.map((parameter: Parameter) => {
      return {
        label: parameter.uiLabel,
        value: parameter.currentValue + " " + getSensorUnit(parameter.unit),
      };
    });

    setConnectionParameter(parameters);
  }, []);

  return (
    <div className="device-connection-card">
      <div className="image">
        <img src={Images.DEVICE} alt="device" className="img" />
      </div>

      <div className="connection-details">
        <div className="detail-header">
          <p>{sensor.sensorComponent}</p>
          <div
            className={`connection-status ${
              isConnectionSuccess ? "success" : "error"
            }`}
          >
            {isConnectionSuccess ? "Connected" : "Error"}
          </div>
        </div>
        <Divider className="divider" />

        {!isConnectionSuccess ? (
          <div className="not-found-container">
            <p className="not-found-text">
              No data received from the sensor. Check if the Dosing unit and
              sensor are connected properly. If all looks fine, click the Retry
              button to try again.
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

export default SensorConfigration;
