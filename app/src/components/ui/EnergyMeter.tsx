import React from "react";
import styled from "styled-components";

interface EnergyMeterProps {
  value: number;
  width?: number;
  height?: number;
  minValue?: number;
  maxValue?: number;
  unit?: string;
  color?: string; // Add color property
}

// Update StyledContainer to accept color prop
const StyledContainer = styled.div<{ meterColor: string }>`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

// Update StyledSvg to accept color prop
const StyledSvg = styled.svg<{ meterColor: string }>`
  .meter-scale {
    fill: none;
    stroke: #ccc;
    stroke-width: 1;
  }

  .meter-needle {
    stroke: ${(props) => props.meterColor}; // Use the passed color
    stroke-width: 2;
  }

  .meter-center {
    fill: #333;
  }

  .tick-mark-major {
    stroke: #333;
    stroke-width: 2;
  }

  .tick-mark-minor {
    stroke: #999;
    stroke-width: 1;
  }

  .tick-label {
    font-size: 12px;
    font-family: Arial, sans-serif;
    fill: #333;
    font-weight: 500;
  }

  .center-label {
    font-size: 14px;
    font-family: Arial, sans-serif;
    fill: ${(props) => props.meterColor}; // Use the passed color
    text-anchor: middle;
  }
`;

// Update ValueDisplay to accept color prop
const ValueDisplay = styled.div<{ meterColor: string }>`
  font-family: "DS-Digital", "DSEG7 Classic", monospace;
  font-size: 28px;
  font-weight: normal;
  color: ${(props) => props.meterColor}; // Use the passed color
  margin-top: -15px;
  text-align: center;
  border-radius: 4px;
  padding: 2px 8px;
  min-width: 120px;
  letter-spacing: 2px;
  text-shadow: 0 0 5px ${(props) => `${props.meterColor}70`}; // Use the passed color with transparency
`;

const EnergyMeter: React.FC<EnergyMeterProps> = ({
  value,
  width = 200,
  height = 200,
  minValue = 0,
  maxValue: propMaxValue,
  unit = "kWh",
  color = "#0088ff",
}) => {
  // Calculate the appropriate maxValue based on the input value
  const calculateMaxValue = (value: number, defaultMax: number = 300) => {
    if (value <= defaultMax) return defaultMax;
    // Find the next multiple of 10 that's greater than the value
    return Math.ceil(value / 10) * 10;
  };

  const maxValue = calculateMaxValue(value, propMaxValue || 300);

  // Calculate percentage for color coding
  const range = maxValue - minValue;
  const normalizedValue = Math.min(Math.max(value, minValue), maxValue);

  // Calculate angle for the needle (from -210 to 30 degrees, covering 240 degrees)
  // This ensures 0 is at the left bottom and 300 is at the right bottom
  const startAngle = -210;
  const endAngle = 30;
  const angleRange = endAngle - startAngle;
  const angle =
    startAngle + (angleRange * (normalizedValue - minValue)) / range;

  // Calculate needle endpoint using trigonometry
  const centerX = width / 2;
  const centerY = height / 2;
  const needleLength = Math.min(width, height) * 0.35;
  const radians = (angle * Math.PI) / 180;
  const needleX = centerX + needleLength * Math.cos(radians);
  const needleY = centerY + needleLength * Math.sin(radians);

  // Generate tick marks
  const generateTicks = () => {
    const ticks = [];
    // Calculate number of major ticks needed (multiples of 10)
    const tickCount = 6; // We want 7 major ticks (including start and end)
    const step = Math.ceil(maxValue / tickCount / 10) * 10; // Ensure step is multiple of 10
    const majorTickValues = Array.from(
      { length: tickCount + 1 },
      (_, i) => i * step
    );

    for (let i = 0; i < majorTickValues.length; i++) {
      const tickValue = majorTickValues[i];
      const tickPercentage = (tickValue - minValue) / range;
      const tickAngle = startAngle + angleRange * tickPercentage;
      const tickRadians = (tickAngle * Math.PI) / 180;

      const outerRadius = needleLength + 10;
      const innerRadius = needleLength;

      const outerX = centerX + outerRadius * Math.cos(tickRadians);
      const outerY = centerY + outerRadius * Math.sin(tickRadians);
      const innerX = centerX + innerRadius * Math.cos(tickRadians);
      const innerY = centerY + innerRadius * Math.sin(tickRadians);

      // Major tick
      ticks.push(
        <line
          key={`major-${i}`}
          x1={innerX}
          y1={innerY}
          x2={outerX}
          y2={outerY}
          className="tick-mark-major"
        />
      );

      // Improved label positioning to keep all labels within bounds
      const labelRadius = Math.min(width, height) * 0.42; // Reduce radius to keep labels inside
      let labelX = centerX + labelRadius * Math.cos(tickRadians);
      let labelY = centerY + labelRadius * Math.sin(tickRadians);

      // Adjust text-anchor based on position
      const textAnchor = "middle";
      const dominantBaseline = "middle";

      // Fine-tune positions for specific labels
      if (tickValue === 0) {
        labelX -= 5;
        labelY += 5;
      } else if (tickValue === 50) {
        labelX -= 5;
      } else if (tickValue === 100) {
        labelY -= 2;
      } else if (tickValue === 150) {
        labelY -= 5;
      } else if (tickValue === 200) {
        labelY -= 2;
      } else if (tickValue === 250) {
        labelX += 5;
      } else if (tickValue === 300) {
        labelX += 5;
        labelY += 5;
      }

      ticks.push(
        <text
          key={`label-${i}`}
          x={labelX}
          y={labelY}
          textAnchor={textAnchor}
          dominantBaseline={dominantBaseline}
          className="tick-label"
        >
          {tickValue}
        </text>
      );

      // Minor ticks
      if (i < majorTickValues.length - 1) {
        const minorTickCount = 4; // 4 minor ticks between major ticks
        const currentMajorValue = majorTickValues[i];
        const nextMajorValue = majorTickValues[i + 1];
        const majorTickDiff = nextMajorValue - currentMajorValue;

        for (let j = 1; j <= minorTickCount; j++) {
          const minorTickValue =
            currentMajorValue + (majorTickDiff * j) / (minorTickCount + 1);
          const minorTickPercentage = (minorTickValue - minValue) / range;
          const minorTickAngle = startAngle + angleRange * minorTickPercentage;
          const minorTickRadians = (minorTickAngle * Math.PI) / 180;

          const minorOuterRadius = needleLength + 5;
          const minorInnerRadius = needleLength;

          const minorOuterX =
            centerX + minorOuterRadius * Math.cos(minorTickRadians);
          const minorOuterY =
            centerY + minorOuterRadius * Math.sin(minorTickRadians);
          const minorInnerX =
            centerX + minorInnerRadius * Math.cos(minorTickRadians);
          const minorInnerY =
            centerY + minorInnerRadius * Math.sin(minorTickRadians);

          ticks.push(
            <line
              key={`minor-${i}-${j}`}
              x1={minorInnerX}
              y1={minorInnerY}
              x2={minorOuterX}
              y2={minorOuterY}
              className="tick-mark-minor"
            />
          );
        }
      }
    }

    return ticks;
  };

  // Generate dotted circle
  const generateDottedCircle = () => {
    const radius = needleLength + 2;

    return (
      <circle
        cx={centerX}
        cy={centerY}
        r={radius}
        fill="none"
        stroke="#ccc"
        strokeWidth="1"
        strokeDasharray="2,3"
      />
    );
  };

  // Generate highlight arc
  const generateHighlightArc = () => {
    // Use the actual value for highlighting
    const highlightValue = normalizedValue;
    const highlightPercentage = (highlightValue - minValue) / range;

    // Create segmented highlights
    const segments = [];
    const segmentCount = 40;
    const segmentAngle = angleRange / segmentCount;
    const highlightedSegments = Math.floor(highlightPercentage * segmentCount);

    // Position the segments below the calibration ring
    const outerRadius = needleLength - 3;
    const innerRadius = needleLength - 10;

    for (let i = 0; i < highlightedSegments; i++) {
      const startSegmentAngle = startAngle + i * segmentAngle;
      const endSegmentAngle = startAngle + (i + 0.8) * segmentAngle; // 0.8 to create gaps

      const startRadians = (startSegmentAngle * Math.PI) / 180;
      const endRadians = (endSegmentAngle * Math.PI) / 180;

      const outerStartX = centerX + outerRadius * Math.cos(startRadians);
      const outerStartY = centerY + outerRadius * Math.sin(startRadians);
      const outerEndX = centerX + outerRadius * Math.cos(endRadians);
      const outerEndY = centerY + outerRadius * Math.sin(endRadians);
      const innerStartX = centerX + innerRadius * Math.cos(startRadians);
      const innerStartY = centerY + innerRadius * Math.sin(startRadians);
      const innerEndX = centerX + innerRadius * Math.cos(endRadians);
      const innerEndY = centerY + innerRadius * Math.sin(endRadians);

      // Use the passed color instead of hardcoded blue
      const segmentColor = color;

      // Create a path for each segment
      const path = `
        M ${outerStartX} ${outerStartY}
        A ${outerRadius} ${outerRadius} 0 0 1 ${outerEndX} ${outerEndY}
        L ${innerEndX} ${innerEndY}
        A ${innerRadius} ${innerRadius} 0 0 0 ${innerStartX} ${innerStartY}
        Z
      `;

      segments.push(
        <path key={`segment-${i}`} d={path} fill={segmentColor} stroke="none" />
      );
    }

    return segments;
  };

  return (
    <StyledContainer meterColor={color}>
      <StyledSvg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        meterColor={color}
      >
        {/* Dotted circle */}
        {generateDottedCircle()}

        {/* Highlight segments - now positioned below the calibration ring */}
        {generateHighlightArc()}

        {/* Tick marks */}
        {generateTicks()}

        {/* Center point */}
        <circle className="meter-center" cx={centerX} cy={centerY} r="4" />

        {/* Phase label */}
        <text x={centerX} y={centerY - 35} className="center-label">
          {unit === "A" ? "Amp" : unit}
        </text>

        {/* Needle */}
        <line
          className="meter-needle"
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
        />
      </StyledSvg>

      <ValueDisplay meterColor={color}>
        {normalizedValue.toFixed(1)}
      </ValueDisplay>
    </StyledContainer>
  );
};

export default EnergyMeter;
