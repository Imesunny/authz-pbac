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
import React, { useState } from "react";
import GlowingLedTubeLight from "./ledTubeLight";
import "./style.scss";

interface LEDTubeLightProps {
  data: Control;
}

const selectError = makeSelectErrorModel();

const LEDTubeLight: React.FC<LEDTubeLightProps> = ({ data }) => {
  const dispatch = useAppDispatch();

  const [isOn, setIsOn] = useState(data.active);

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
            active: !isOn,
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
          setIsOn(result.active);
        }
      )
    );
  };

  return (
    <div>
      <FullAlertError error={error} />
      <div className="light-container">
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
          <Switch loading={loading} checked={isOn} onChange={handleToggle} />
        </div>

        <GlowingLedTubeLight isOn={isOn} />

        {/* <div className={`led-light ${isOn ? "on" : ""}`}>
        <div className="led-grid">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={`led ${isOn ? "on" : ""}`} />
          ))}
          </div>
          </div> */}
      </div>
    </div>
  );
};

export default LEDTubeLight;
