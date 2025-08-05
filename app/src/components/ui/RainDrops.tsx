import React from "react";
import styled, { keyframes } from "styled-components";

interface RainDropsProps {
  width?: number;
  height?: number;
}

const dropFall = keyframes`
  0% {
    transform: translateY(-10px);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateY(10px);
    opacity: 0;
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg`
  .raindrop {
    fill: #4dabf7;
  }

  .drop-1 {
    animation: ${dropFall} 1.5s ease-in infinite;
  }

  .drop-2 {
    animation: ${dropFall} 1.5s ease-in infinite 0.5s;
  }

  .drop-3 {
    animation: ${dropFall} 1.5s ease-in infinite 1s;
  }

  .highlight {
    fill: rgba(255, 255, 255, 0.3);
  }
`;

const RainDrops: React.FC<RainDropsProps> = ({ width = 40, height = 50 }) => {
  return (
    <StyledContainer>
      <StyledSvg width={width} height={height} viewBox="0 0 40 50">
        {/* First drop */}
        <g className="drop-1">
          <path
            className="raindrop"
            d="M15 5 
               C15 5, 18 15, 18 18
               C18 21, 12 21, 12 18
               C12 15, 15 5, 15 5"
          />
        </g>

        {/* Second drop */}
        <g className="drop-2">
          <path
            className="raindrop"
            d="M25 10
               C25 10, 28 20, 28 23
               C28 26, 22 26, 22 23
               C22 20, 25 10, 25 10"
          />
        </g>

        {/* Third drop */}
        <g className="drop-3">
          <path
            className="raindrop"
            d="M20 15
               C20 15, 23 25, 23 28
               C23 31, 17 31, 17 28
               C17 25, 20 15, 20 15"
          />
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default RainDrops;
