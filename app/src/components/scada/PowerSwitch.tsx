import React from "react";

interface PowerSwitchProps {
  x: number;
  y: number;
  height: number;
  width: number;
  isOn?: boolean;
  onToggle?: (state: boolean) => void;
}

const PowerSwitch: React.FC<PowerSwitchProps> = ({
  x,
  y,
  height,
  width,
  isOn = false,
  onToggle,
}) => {
  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();

    // For touch events, only trigger on touchend
    if ("touches" in e) {
      if (e.type === "touchend") {
        onToggle && onToggle(!isOn);
      }
    } else {
      // For mouse events, trigger on click
      onToggle && onToggle(!isOn);
    }
  };

  return (
    <image
      href={isOn ? "/scada/power-button-on.svg" : "/scada/power-button-off.svg"}
      x={x}
      y={y}
      width={width}
      height={height}
      style={{
        cursor: "pointer",
        touchAction: "none", // Prevent default touch behaviors
      }}
      onClick={handleInteraction}
      onTouchStart={(e) => e.preventDefault()}
      onTouchEnd={handleInteraction}
    />
  );
};

export default PowerSwitch;
