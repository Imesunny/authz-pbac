import React from "react";
import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0% {
    stroke-width: 3;
    opacity: 1;
  }
  50% {
    stroke-width: 4;
    opacity: 0.8;
  }
  100% {
    stroke-width: 3;
    opacity: 1;
  }
`;

interface PressureMeterProps {
  value: number;
  width?: number;
  height?: number;
}

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg<{ pressure: number }>`
  .meter-outer {
    fill: none;
    stroke: #4dabf7;
    stroke-width: 3;
    animation: ${pulse} 3s ease-in-out infinite;
  }

  .meter-inner {
    fill: none;
    stroke: #74c0fc;
    stroke-width: 2;
    opacity: 0.7;
  }

  .meter-ticks {
    fill: none;
    stroke: #4dabf7;
    stroke-width: 2;
    opacity: 0.8;
  }

  .needle {
    fill: #4dabf7;
    transform-origin: center center;
    transition: transform 1s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .base {
    fill: #4dabf7;
    animation: ${pulse} 3s ease-in-out infinite;
  }

  &:hover .needle {
    filter: drop-shadow(0 0 2px #4dabf7);
  }
`;

const PressureMeter: React.FC<PressureMeterProps> = ({
  value,
  width = 40,
  height = 40,
}) => {
  // Adjust the range for typical atmospheric pressure (900-1100 hPa)
  const normalizedValue = Math.min(
    Math.max(((value - 900) / (1100 - 900)) * 100, 0),
    100
  );
  // Rotate from -135 to 135 degrees for full range
  const rotation = -135 + (normalizedValue / 100) * 270;

  return (
    <StyledContainer>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 40 40"
        pressure={value}
      >
        {/* Outer circle */}
        <circle className="meter-outer" cx="20" cy="20" r="16" />
        <circle className="meter-inner" cx="20" cy="20" r="14" />

        {/* Tick marks */}
        {[...Array(15)].map((_, i) => {
          const angle = -180 + i * 24;
          const radians = (angle * Math.PI) / 180;
          const x1 = 20 + 12 * Math.cos(radians);
          const y1 = 20 + 12 * Math.sin(radians);
          const x2 = 20 + 14 * Math.cos(radians);
          const y2 = 20 + 14 * Math.sin(radians);
          return (
            <line
              key={i}
              className="meter-ticks"
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            />
          );
        })}

        {/* Needle */}
        {/* Updated needle rotation */}
        <g transform={`rotate(${rotation} 20 20)`}>
          <rect className="needle" x="19.5" y="10" width="1" height="12" />
          <circle className="needle" cx="20" cy="20" r="2" />
        </g>

        {/* Base stand */}
        <path className="base" d="M15 36 L25 36 L23 38 L17 38 Z" />
        <rect className="base" x="19" y="34" width="2" height="2" />
      </StyledSvg>
    </StyledContainer>
  );
};

export default PressureMeter;
