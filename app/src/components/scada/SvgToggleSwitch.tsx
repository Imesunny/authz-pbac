import React from "react";

interface SvgToggleSwitchProps {
  x: number;
  y: number;
  isOn: boolean;
  onToggle: () => void;
  label?: string;
  width?: number;
  height?: number;
  loading?: boolean;
}

const SvgToggleSwitch: React.FC<SvgToggleSwitchProps> = ({
  x,
  y,
  isOn,
  onToggle,
  label,
  width = 60,
  height = 30,
  loading = false,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={loading ? undefined : onToggle}
      style={{ cursor: loading ? "wait" : "pointer" }}
    >
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        rx={height / 2}
        fill={loading ? "#9E9E9E" : isOn ? "#4CAF50" : "#ccc"}
      />
      <circle
        cx={isOn ? width - height / 2 : height / 2}
        cy={height / 2}
        r={height * 0.4}
        fill="white"
      >
        {loading && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${isOn ? width - height / 2 : height / 2} ${height / 2}`}
            to={`360 ${isOn ? width - height / 2 : height / 2} ${height / 2}`}
            dur="1s"
            repeatCount="indefinite"
          />
        )}
      </circle>
      {label && (
        <text
          x={4}
          y={-8}
          fill={loading ? "#9E9E9E" : "#000"}
          fontSize={height * 0.4}
          fontWeight="bold"
        >
          {label}
        </text>
      )}
    </g>
  );
};

export default SvgToggleSwitch;
