import React from "react";

interface BatteryIconProps {
  x: number;
  y: number;
  level: number;
}

const BatteryIcon: React.FC<BatteryIconProps> = ({ x, y, level }) => {
  const batteryColor = () => {
    if (level > 60) return "#4CAF50";
    if (level > 20) return "#FFA000";
    return "#F44336";
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle
        cx="0"
        cy="0"
        r="10"
        fill="none"
        stroke={batteryColor()}
        strokeWidth="1"
        opacity="0.3"
      />

      <g>
        {[0, 120, 240].map((angle) => (
          <path
            key={angle}
            d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
            fill={batteryColor()}
            opacity="0.9"
            transform={`rotate(${angle} 0 0)`}
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`${angle} 0 0`}
              to={`${angle + 360} 0 0`}
              dur="1.5s"
              repeatCount="indefinite"
            />
          </path>
        ))}
      </g>

      <circle cx="0" cy="0" r="1.5" fill={batteryColor()} />

      <text
        x="35"
        y="5"
        fontSize="12"
        fontWeight="bold"
        fill={batteryColor()}
        textAnchor="middle"
      >
        {level}%
      </text>
    </g>
  );
};

export default BatteryIcon;
