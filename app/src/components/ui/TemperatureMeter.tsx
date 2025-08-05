import React from "react";
import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0% {
    filter: brightness(100%);
  }
  50% {
    filter: brightness(115%);
  }
  100% {
    filter: brightness(100%);
  }
`;

const wave = keyframes`
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
  100% {
    transform: translateY(0);
  }
`;

const StyledSvg = styled.svg<{ temperature: number }>`
  .thermometer-tube {
    fill: #e6e6e6;
  }

  .thermometer-mercury {
    fill: ${({ temperature }) => {
      if (temperature <= 10) return "#00B4D8"; // Cold
      if (temperature <= 20) return "#4CAF50"; // Cool
      if (temperature <= 30) return "#FFA726"; // Warm
      return "#FF4D4D"; // Hot
    }};
    transition: height 0.8s cubic-bezier(0.4, 0, 0.2, 1), fill 0.3s ease;
    transform-origin: bottom;
    animation: ${wave} 2s ease-in-out infinite;
  }

  .thermometer-bulb {
    fill: ${({ temperature }) => {
      if (temperature <= 10) return "#00B4D8";
      if (temperature <= 20) return "#4CAF50";
      if (temperature <= 30) return "#FFA726";
      return "#FF4D4D";
    }};
    animation: ${pulse} 2s ease-in-out infinite;
  }

  .scale-mark {
    transition: opacity 0.3s;
    opacity: 0.6;
  }

  .scale-mark:hover {
    opacity: 1;
    stroke-width: 1.5;
  }
`;

interface TemperatureMeterProps {
  value: number;
  minValue?: number;
  maxValue?: number;
  width?: number;
  height?: number;
}

const TemperatureMeter: React.FC<TemperatureMeterProps> = ({
  value,
  minValue = 0,
  maxValue = 100,
  width = 40,
  height = 120,
}) => {
  // Calculate mercury height based on temperature value
  const getMercuryHeight = () => {
    const percentage = ((value - minValue) / (maxValue - minValue)) * 100;
    const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
    return (clampedPercentage * 0.7).toFixed(2); // 70% of total height for mercury
  };

  const bulbRadius = width * 0.4;
  const tubeWidth = width * 0.2;

  return (
    <StyledSvg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      temperature={value}
    >
      {/* Thermometer Tube */}
      <rect
        className="thermometer-tube"
        x={(width - tubeWidth) / 2}
        y={bulbRadius}
        width={tubeWidth}
        height={height - bulbRadius * 2}
        rx={tubeWidth / 2}
      />

      {/* Mercury in Tube */}
      <rect
        className="thermometer-mercury"
        x={(width - tubeWidth) / 2}
        y={height - bulbRadius - parseFloat(getMercuryHeight())}
        width={tubeWidth}
        height={getMercuryHeight()}
        rx={tubeWidth / 2}
      />

      {/* Thermometer Bulb */}
      <circle
        className="thermometer-bulb"
        cx={width / 2}
        cy={height - bulbRadius}
        r={bulbRadius}
      />

      {/* Scale marks */}
      {Array.from({ length: 7 }, (_, i) => (
        <line
          key={i}
          x1={width * 0.6}
          y1={height * 0.2 + i * height * 0.1}
          x2={width * 0.7}
          y2={height * 0.2 + i * height * 0.1}
          stroke="#333"
          strokeWidth="1"
        />
      ))}
    </StyledSvg>
  );
};

export default TemperatureMeter;
