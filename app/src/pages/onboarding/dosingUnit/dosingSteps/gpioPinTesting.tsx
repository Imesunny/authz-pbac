/* eslint-disable */
import { useAppSelector } from "@/hooks/redux";
import OnboardingActions from "@/redux/onboarding/action";
import { getTranslation } from "@/translation/i18n";
import EllipsisedName from "@/utilities/ellipsisedName";
import { Switch } from "antd";
import { useDispatch } from "react-redux";
import { chunkArray } from ".";
// import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
// import DeviceSelectors from "@/redux/device/deviceSelectors";
// import { Device } from "@/pages/devices/types";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { useState } from "react";

const selectLoading = makeRequestingSelector();

interface GpioPinTestingProps {
  handelOnClick?: (value: { [k: string]: string | boolean }) => void;
  cardStyle?: React.CSSProperties;
  pinConfigrations: { [k: string]: string | boolean }[];
  setPinConfigrations: (value: { [k: string]: string | boolean }[]) => void;
}
const GpioPinTesting = ({
  pinConfigrations,
  setPinConfigrations,
  handelOnClick = () => {},
  cardStyle = {},
}: GpioPinTestingProps) => {
  const dispatch = useDispatch();

  const [isDispatchedPin, setIsDispatchedPin] = useState<{
    [k: string]: string | boolean;
  } | null>(null);

  const selectedDevice =
    useAppSelector(OnboardingSelector.SelectSelectedDevice) ||
    useAppSelector(DeviceSelectors.SelectSelectedDevice);

  const loading = useAppSelector((state) =>
    selectLoading(state, [
      OnboardingActions.UPDATE_GPIO_PIN,
      OnboardingActions.UPDATE_GPIO,
    ])
  );

  const handleUpdateComponent = (
    value: boolean,
    selectedPin: { [k: string]: string | boolean }
  ) => {
    setIsDispatchedPin(selectedPin);
    dispatch(
      OnboardingActions.updateGpio(
        {
          control: {
            active: value,
            gpio: selectedPin.id,
            deviceId: selectedDevice.id,
          },
          schedule: {
            start: 200,
            endTime: 300,
          },
        },
        typeof selectedPin?.controlId === "string" ? selectedPin.controlId : "",
        () => {
          const updatedPinConfigrations = pinConfigrations.map(
            (pinConfigration) => {
              if (selectedPin && pinConfigration.name === selectedPin.name) {
                return {
                  ...pinConfigration,
                  active: value,
                };
              }
              return pinConfigration;
            }
          );
          setPinConfigrations(updatedPinConfigrations);
          setIsDispatchedPin(null);
        }
      )
    );
  };

  const chunkedPins = chunkArray(pinConfigrations, 6);
  return (
    <div>
      <div className="dosing-unit-grid-container">
        {chunkedPins &&
          chunkedPins.map((row, rowIndex) => (
            <div key={rowIndex} className="dosing-unit-grid-row">
              {row.map((pin) => (
                <span
                  key={typeof pin.name === "string" ? pin.name : undefined}
                  className="dosing-unit-grid-item"
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "85px",
                      height: "85px",
                      boxShadow: "rgba(149, 157, 165, 0.2) 0px 8px 24px",
                      cursor: "pointer",
                      gap: "5px",
                      backgroundColor: pin.componentId
                        ? "rgba(0, 199, 30, 0.4)"
                        : "#e1e1e1",
                      ...cardStyle,
                    }}
                  >
                    <div onClick={() => handelOnClick(pin)}>
                      <EllipsisedName
                        name={pin.label ? String(pin.label) : String(pin.name)}
                        width="80px"
                        style={{
                          textAlign: "center",
                          color: "black",
                          fontSize: "16px",
                        }}
                      />
                    </div>

                    <Switch
                      loading={isDispatchedPin?.name === pin.name && loading}
                      checkedChildren={getTranslation("global.on")}
                      unCheckedChildren={getTranslation("global.off")}
                      checked={pin.active === true}
                      onChange={(value) => handleUpdateComponent(value, pin)}
                      size="small"
                      disabled={!pin.componentId}
                    />
                  </div>
                </span>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
};

export default GpioPinTesting;
