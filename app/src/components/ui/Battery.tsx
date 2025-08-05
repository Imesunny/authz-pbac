import React from "react";
import styled, { keyframes, css } from "styled-components";

interface BatteryProps {
  value: number;
  width?: number;
  height?: number;
}

const pulse = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
  100% {
    opacity: 1;
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg<{ percentage: number }>`
  .battery-outline {
    fill: none;
    stroke: ${(props) => (props.percentage <= 20 ? "#ff6b6b" : "#000000")};
    stroke-width: 2;
  }

  .battery-cap {
    fill: ${(props) => (props.percentage <= 20 ? "#ff6b6b" : "#000000")};
  }

  .battery-fill {
    fill: ${(props) =>
      props.percentage <= 20
        ? "#ff6b6b"
        : props.percentage >= 90
        ? "#40c057"
        : "#40c057"};
    transition: all 0.3s ease;
    ${(props) =>
      props.percentage <= 20
        ? css`
            animation: ${pulse} 1s ease-in-out infinite;
          `
        : props.percentage >= 90
        ? css`
            animation: ${pulse} 3s ease-in-out infinite;
          `
        : "none"}
  }
`;

const Battery: React.FC<BatteryProps> = ({
  value,
  width = 40,
  height = 40,
}) => {
  const percentage = Math.min(Math.max(value, 0), 100);
  const fillWidth = 24 * (percentage / 100);

  return (
    <StyledContainer>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 40 40"
        percentage={percentage}
      >
        {/* Battery body */}
        <rect
          className="battery-outline"
          x="8"
          y="12"
          width="28"
          height="16"
          rx="3"
        />

        {/* Battery cap */}
        <rect
          className="battery-cap"
          x="36"
          y="16"
          width="4"
          height="8"
          rx="1"
        />

        {/* Battery fill */}
        <rect
          className="battery-fill"
          x="10"
          y="14"
          width={fillWidth}
          height="12"
          rx="2"
        />
      </StyledSvg>
    </StyledContainer>
  );
};

export default Battery;
