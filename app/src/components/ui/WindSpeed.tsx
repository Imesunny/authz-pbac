import React from "react";
import styled, { keyframes } from "styled-components";

interface WindSpeedProps {
  width?: number;
  height?: number;
}

const windFlow = keyframes`
  0% {
    transform: translateX(-5px);
    opacity: 0.3;
  }
  50% {
    opacity: 1;
    transform: translateX(0);
  }
  100% {
    transform: translateX(5px);
    opacity: 0.3;
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg`
  .wind-icon {
    fill: none;
    stroke: #15aabf;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .wind-line {
    animation: ${windFlow} 2s ease-in-out infinite;
  }
`;

const WindSpeed: React.FC<WindSpeedProps> = ({ width = 40, height = 40 }) => {
  return (
    <StyledContainer>
      <StyledSvg width={width} height={height} viewBox="0 0 40 40">
        {/* Taller cloud shape */}
        <path
          className="wind-icon"
          d="M32 15
             C36 15, 36 10, 32 10
             C32 5, 26 5, 24 8
             C22 3, 14 5, 14 10
             C10 10, 10 15, 14 15
             Z"
        />

        {/* Rounded wind lines */}
        <g className="wind-line">
          <path className="wind-icon" d="M10 15 H18 C20 15, 20 13, 18 13" />

          <path className="wind-icon" d="M8 22 H22 C24 22, 24 20, 22 20" />

          <path className="wind-icon" d="M12 29 H26 C28 29, 28 27, 26 27" />
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default WindSpeed;
