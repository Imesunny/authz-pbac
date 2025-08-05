import React from "react";
import styled, { keyframes } from "styled-components";

interface CloudProps {
  value: number;
  width?: number;
  height?: number;
  color?: string;
}

const float = keyframes`
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-3px);
  }
  100% {
    transform: translateY(0px);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const StyledContainer = styled.div<{ cloudColor: string }>`
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: 5px;
  position: relative;
  animation: ${float} 3s ease-in-out infinite;
`;

const StyledSvg = styled.svg<{ cloudColor: string }>`
  .cloud {
    fill: ${(props) => props.cloudColor};
    transition: all 0.5s ease;
    animation: ${pulse} 3s ease-in-out infinite;
    transform-origin: center;
  }

  .cloud-outline {
    fill: none;
    stroke: ${(props) => props.cloudColor};
    stroke-width: 1.2;
  }
`;

const Cloud: React.FC<CloudProps> = ({
  value,
  width = 24,
  height = 24,
  color = "#0088ff",
}) => {
  // Ensure value is between 0 and 100
  const normalizedValue = Math.min(Math.max(value, 0), 100);

  // Calculate opacity with more dramatic range (10% to 95%)
  const opacity = 0.1 + (normalizedValue * 0.85) / 100;

  // Calculate color darkness
  const getDarkerColor = (baseColor: string, value: number) => {
    // Convert hex to RGB
    const hex = baseColor.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Darken based on value (0-100)
    const darkenFactor = 1 - value / 200; // Less aggressive darkening

    const newR = Math.round(r * darkenFactor);
    const newG = Math.round(g * darkenFactor);
    const newB = Math.round(b * darkenFactor);

    return `rgb(${newR}, ${newG}, ${newB})`;
  };

  // Cloud path
  const cloudPath =
    "M18.5,12.5c2.5,0,4.5-2,4.5-4.5c0-2.5-2-4.5-4.5-4.5c-0.7,0-1.4,0.2-2,0.5 C15.7,1.7,13.5,0,11,0C7.7,0,5,2.7,5,6c0,0.3,0,0.6,0.1,0.9C3.3,7.5,2,9.1,2,11c0,2.2,1.8,4,4,4h12.5";

  return (
    <StyledContainer cloudColor={color}>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 24 16"
        preserveAspectRatio="xMidYMid meet"
        cloudColor={color}
      >
        {/* Cloud with dynamic opacity and color */}
        <path
          className="cloud"
          d={cloudPath}
          style={{
            opacity,
            fill: getDarkerColor(color, normalizedValue),
          }}
        />

        {/* Cloud outline */}
        <path className="cloud-outline" d={cloudPath} />
      </StyledSvg>
    </StyledContainer>
  );
};

export default Cloud;
