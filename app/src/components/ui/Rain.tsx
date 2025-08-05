import React from "react";
import styled, { keyframes } from "styled-components";

interface RainProps {
  width?: number;
  height?: number;
}

const float = keyframes`
  0% {
    transform: translateY(0px) translateX(0px);
  }
  50% {
    transform: translateY(-2px) translateX(2px);
  }
  100% {
    transform: translateY(0px) translateX(0px);
  }
`;

const fall = keyframes`
  0% {
    transform: translateY(-10px);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateY(30px);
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
  .cloud {
    fill: #e7f5ff;
    stroke: #4dabf7;
    stroke-width: 1.5;
    animation: ${float} 3s ease-in-out infinite;
  }

  .drop {
    fill: #4dabf7;
    stroke: none;
    animation: ${fall} 1.5s linear infinite;
    transform-origin: center;
  }

  .drop:nth-child(2) {
    animation-delay: 0.3s;
  }
  .drop:nth-child(3) {
    animation-delay: 0.6s;
  }
  .drop:nth-child(4) {
    animation-delay: 0.9s;
  }
`;

const Rain: React.FC<RainProps> = ({ width = 40, height = 40 }) => {
  return (
    <StyledContainer>
      <StyledSvg width={width} height={height} viewBox="0 0 40 40">
        {/* Fluffy cloud shape remains the same */}
        <path
          className="cloud"
          d="M12 20
             C12 16, 15 15, 18 15
             C18 12, 22 11, 25 13
             C28 11, 32 13, 32 17
             C32 21, 28 23, 25 23
             L15 23
             C12 23, 12 21, 12 20
             Z"
        />

        {/* Teardrop-shaped raindrops */}
        <g>
          {[...Array(2)].map((_, i) => (
            <path
              key={i}
              className="drop"
              d={`M${15 + i * 8} 25
                 L${17 + i * 8} 30
                 Q${15 + i * 8} 32, ${13 + i * 8} 30
                 Z`}
            />
          ))}
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default Rain;
