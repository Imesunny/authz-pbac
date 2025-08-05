import React from "react";
import styled, { keyframes } from "styled-components";

const flowAnimation = keyframes`
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(50px);  // Changed direction to right
  }
`;

const StyledSvg = styled.svg<{ isActive: boolean }>`
  .bubble-flow {
    animation: ${flowAnimation} 1.5s linear infinite;
  }
`;

interface PipeProps {
  isActive: boolean;
  width?: number;
  height?: number;
  className?: string;
}

const Pipe: React.FC<PipeProps> = ({
  isActive,
  width = 800,
  height = 200,
  className,
}) => {
  const pipeColor = isActive ? "#B8E2F2" : "#D9D9D9";
  const bubbleColor = "#0078D4"; // Changed to dark blue

  return (
    <StyledSvg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="none"
      viewBox="0 0 800 200"
      className={className}
      isActive={isActive}
    >
      {/* Main pipe */}
      <path d="m14 64h772v72h-772v-72z" fill={pipeColor} />

      {/* Bubble Flow Pattern - Only visible when active */}
      {isActive && (
        <g className="bubble-flow">
          <pattern
            id="bubblePattern"
            width="100"
            height="72"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="20" cy="36" r="3" fill={bubbleColor} opacity="0.8" />
            <circle cx="40" cy="46" r="2" fill={bubbleColor} opacity="0.7" />
            <circle cx="60" cy="26" r="4" fill={bubbleColor} opacity="0.9" />
            <circle cx="80" cy="40" r="3" fill={bubbleColor} opacity="0.8" />
          </pattern>
          <rect
            x="14"
            y="64"
            width="772"
            height="72"
            fill="url(#bubblePattern)"
          />
        </g>
      )}

      {/* Pipe border */}
      <path
        d="m15.5 65.5h769v69h-769v-69z"
        stroke="#727171"
        strokeOpacity=".5"
        strokeWidth="2"
      />
      <rect
        x="1.5"
        y="51.5"
        width="11"
        height="97"
        rx="5.5"
        fill="#D9D9D9"
        stroke="#727171"
        strokeWidth="3"
      />
      <rect
        x="787.5"
        y="51.5"
        width="11"
        height="97"
        rx="5.5"
        fill="#D9D9D9"
        stroke="#727171"
        strokeWidth="3"
      />
    </StyledSvg>
  );
};

export default Pipe;
