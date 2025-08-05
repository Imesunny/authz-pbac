import React from "react";

interface RectangleProps {
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  radius?: number;
  className?: string;
  strokeWidth?: number;
  opacity?: number;
}

const Rectangle: React.FC<RectangleProps> = ({
  x,
  y,
  width,
  height,
  fill = "rgba(33, 150, 243, 0.3)",
  stroke = "#2196F3",
  strokeWidth = 3,
  opacity = 0.8,
  className,
  radius,
}) => {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        opacity={opacity}
        className={className ? className : ""}
        rx={radius}
      />
    </g>
  );
};

export default Rectangle;
