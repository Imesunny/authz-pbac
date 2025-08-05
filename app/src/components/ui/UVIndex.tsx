import React from "react";
import styled from "styled-components";

interface UVIndexProps {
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

const StyledSvg = styled.svg<{ uvLevel: number }>`
  .uv-circle {
    fill: none;
    stroke: ${(props) => {
      if (props.uvLevel <= 2) return "#40c057"; // Low
      if (props.uvLevel <= 5) return "#fab005"; // Moderate
      if (props.uvLevel <= 7) return "#fd7e14"; // High
      if (props.uvLevel <= 10) return "#e03131"; // Very High
      return "#c2255c"; // Extreme
    }};
    stroke-width: 2;
  }

  .uv-rays {
    fill: ${(props) => {
      if (props.uvLevel <= 2) return "#40c057";
      if (props.uvLevel <= 5) return "#fab005";
      if (props.uvLevel <= 7) return "#fd7e14";
      if (props.uvLevel <= 10) return "#e03131";
      return "#c2255c";
    }};
  }
`;

const UVIndex: React.FC<UVIndexProps> = ({
  value,
  width = 40,
  height = 40,
}) => {
  return (
    <StyledContainer>
      <StyledSvg
        width={width}
        height={height}
        viewBox="0 0 40 40"
        uvLevel={value}
      >
        {/* UV Shield */}
        <path
          className="uv-circle"
          d="M20 5
             C25 5, 30 8, 30 15
             C30 25, 20 33, 20 33
             C20 33, 10 25, 10 15
             C10 8, 15 5, 20 5"
        />

        {/* UV Rays (number based on UV level) */}
        <g className="uv-rays">
          {[...Array(Math.min(Math.ceil(value), 8))].map((_, i) => (
            <rect key={i} x={16 + i * 1.2} y="15" width="1" height="8" />
          ))}
        </g>
      </StyledSvg>
    </StyledContainer>
  );
};

export default UVIndex;
