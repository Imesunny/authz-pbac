import React from "react";
import styled, { keyframes } from "styled-components";

interface HumidityMeterProps {
  value: number;
  width?: number;
  height?: number;
}

const float = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
`;

const wave = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const StyledContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

const StyledSvg = styled.svg<{ fillPercentage: number }>`
  .drop-outline {
    fill: none;
    stroke: #4dabf7;
    stroke-width: 1.5;
  }

  .drop-fill {
    fill: url(#gradient);
    transition: all 0.5s ease;
  }

  .drop-container {
    animation: ${float} 3s ease-in-out infinite;
  }

  .wave {
    animation: ${wave} 2s linear infinite;
  }
`;

const HumidityMeter: React.FC<HumidityMeterProps> = ({
  value,
  width = 40,
  height = 50,
}) => {
  const clampedValue = Math.min(Math.max(value, 0), 100);
  const fillHeight = (clampedValue / 100) * 48; // 48 is the maximum fill height

  return (
    <StyledContainer>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 40 50"
        fillPercentage={clampedValue}
      >
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#74c0fc" />
            <stop offset="100%" stopColor="#4dabf7" />
          </linearGradient>

          {/* Wave pattern */}
          <pattern
            id="wave-pattern"
            width="40"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 5 Q5 0, 10 5 T20 5 T30 5 T40 5"
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
              className="wave"
            />
          </pattern>
        </defs>

        <g className="drop-container">
          {/* Drop outline */}
          <path
            className="drop-outline"
            d="M20 2 C20 2 35 25 35 35 C35 43.28 28.28 50 20 50 C11.72 50 5 43.28 5 35 C5 25 20 2 20 2Z"
          />

          {/* Filled portion */}
          <path
            className="drop-fill"
            d={`M20 ${50 - fillHeight} 
               C20 ${50 - fillHeight} 35 35 35 35 
               C35 43.28 28.28 50 20 50 
               C11.72 50 5 43.28 5 35 
               C5 35 20 ${50 - fillHeight} 20 ${50 - fillHeight}Z`}
          />

          {/* Wave pattern overlay */}
          <rect
            x="5"
            y={50 - fillHeight}
            width="30"
            height={fillHeight}
            fill="url(#wave-pattern)"
            mask="url(#drop-mask)"
          />

          {/* Mask for wave pattern */}
          <mask id="drop-mask">
            <path
              fill="white"
              d="M20 2 C20 2 35 25 35 35 C35 43.28 28.28 50 20 50 C11.72 50 5 43.28 5 35 C5 25 20 2 20 2Z"
            />
          </mask>
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default HumidityMeter;
