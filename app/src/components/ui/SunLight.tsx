import React from "react";
import styled, { keyframes } from "styled-components";

interface SunLightProps {
  width?: number;
  height?: number;
}

const pulse = keyframes`
  0%, 100% {
    transform: scale(1);
    opacity: 0.9;
  }
  50% {
    transform: scale(1.05);
    opacity: 1;
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg`
  .sun-circle {
    fill: none;
    stroke: #ffd43b;
    stroke-width: 2;
  }

  .sun-rays {
    fill: #ffd43b;
    animation: ${pulse} 2s ease-in-out infinite;
  }
`;

const SunLight: React.FC<SunLightProps> = ({ width = 40, height = 40 }) => {
  return (
    <StyledContainer>
      <StyledSvg width={width} height={height} viewBox="0 0 40 40">
        {/* Center circle with outline */}
        <circle className="sun-circle" cx="20" cy="20" r="10" />

        {/* Longer rays */}
        <g className="sun-rays">
          <rect x="19" y="2" width="2" height="6" />
          <rect x="19" y="32" width="2" height="6" />
          <rect x="32" y="19" width="6" height="2" />
          <rect x="2" y="19" width="6" height="2" />

          {/* Longer diagonal rays */}
          <rect
            x="28"
            y="7"
            width="2"
            height="6"
            transform="rotate(45 29 10)"
          />
          <rect x="7" y="28" width="2" height="6" transform="rotate(45 8 31)" />
          <rect
            x="28"
            y="28"
            width="2"
            height="6"
            transform="rotate(-45 29 31)"
          />
          <rect x="7" y="7" width="2" height="6" transform="rotate(-45 8 10)" />
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default SunLight;
