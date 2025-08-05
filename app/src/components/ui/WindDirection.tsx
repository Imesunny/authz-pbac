import React from "react";
import styled, { keyframes, css } from "styled-components";

interface WindDirectionProps {
  degree: number;
  width?: number;
  height?: number;
}

const pulse = keyframes`
  0% {
    stroke-width: 2;
    opacity: 0.8;
  }
  50% {
    stroke-width: 2.5;
    opacity: 1;
  }
  100% {
    stroke-width: 2;
    opacity: 0.8;
  }
`;

const floatAnimation = (degree: number) => keyframes`
  0%, 100% {
    transform: rotate(${degree}deg);
  }
  50% {
    transform: rotate(${degree + 5}deg);
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg<{ rotation: number }>`
  .direction-circle {
    fill: none;
    stroke: #748ffc;
    stroke-width: 2;
    animation: ${pulse} 2s ease-in-out infinite;
  }

  .direction-arrow {
    fill: #748ffc;
    transform-origin: center;
    animation: ${(props) =>
      css`
        ${floatAnimation(props.rotation)} 2s ease-in-out infinite
      `};
  }
`;

const WindDirection: React.FC<WindDirectionProps> = ({
  degree,
  width = 40,
  height = 40,
}) => {
  return (
    <StyledContainer>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 40 40"
        rotation={degree}
      >
        <circle className="direction-circle" cx="20" cy="20" r="18" />

        <path className="direction-arrow" d="M20 6 L24 24 L20 21 L16 24 Z" />
      </StyledSvg>
    </StyledContainer>
  );
};

export default WindDirection;
