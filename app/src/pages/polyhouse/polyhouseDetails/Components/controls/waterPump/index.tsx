import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { equipmentMap } from "@/pages/devices/types";
import { Control } from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import EllipsisedName from "@/utilities/ellipsisedName";
import { addSpaceBetweenStringAndNumber } from "@/utilities/regex";
import { Switch } from "antd";
import { useState } from "react";
import "./style.scss";
import RotatingWaterPump from "./waterPump";

interface WaterPumpProps {
  data: Control;
}

const selectError = makeSelectErrorModel();

const WaterPump: React.FC<WaterPumpProps> = ({ data }) => {
  const dispatch = useAppDispatch();

  const [isRunning, setIsRunning] = useState(data.active);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.UPDATE_CONTROL_VALUE])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
  );

  const handleToggle = () => {
    dispatch(
      PolyhouseActions.updateControl(
        {
          control: {
            active: !isRunning,
            gpio: data.gpio,
            deviceId: data.deviceId,
          },
          schedule: {
            start: 200,
            endTime: 300,
          },
        },
        data.controlId,
        (result: any) => {
          setIsRunning(result.active);
        }
      )
    );
  };

  return (
    <div>
      <FullAlertError error={error} />
      <div className="pump-system">
        <div>
          <div style={{ marginBottom: "10px" }}>
            <EllipsisedName
              name={equipmentMap[data.componentId as keyof typeof equipmentMap]}
              width="120px"
              style={{
                color: "black",
                fontSize: "16px",
                fontWeight: 600,
              }}
            />

            <h5>{addSpaceBetweenStringAndNumber(data.gpio)}</h5>
          </div>
          <Switch
            checked={isRunning}
            onChange={handleToggle}
            loading={loading}
          />
        </div>
        <RotatingWaterPump isOn={isRunning} />
      </div>
    </div>
  );
};

export default WaterPump;
