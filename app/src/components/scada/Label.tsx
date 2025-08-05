interface LabelProps {
  x: number;
  y: number;
  label: string;
  width?: number | "auto"; // Allow 'auto' as an option
  height?: number;
  fill?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: string;
  opacity?: number;
  rectX?: number;
  rectY?: number;
  textX?: number;
  textY?: number;
  borderRadius?: number;
  maxWidth?: number; // Add maxWidth prop
  centerX?: boolean; // Add centerX prop for horizontal centering
  rotation?: number; // Add rotation prop
}

const Label = ({
  x,
  y,
  label,
  width = "auto",
  height = 30,
  fill = "#FFD700",
  textColor = "black",
  fontSize = 10,
  fontWeight = "bold",
  opacity = 1,
  rectX,
  rectY = 10,
  textX,
  textY,
  borderRadius,
  maxWidth = 500,
  centerX,
  rotation = 0, // Default to no rotation
}: LabelProps) => {
  // Calculate width based on text length but cap it at maxWidth
  const calculatedWidth =
    width === "auto"
      ? Math.min(Math.max(label.length * (fontSize * 0.6), 30), maxWidth)
      : width;

  // Calculate positions for centering if centerX is provided
  const calculatedRectX = centerX ? -calculatedWidth / 2 : rectX ?? -47;
  const calculatedTextX = centerX ? 0 : textX ?? -40;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
      <rect
        x={calculatedRectX}
        y={rectY}
        width={calculatedWidth}
        height={height}
        rx={borderRadius ?? height / 2}
        fill={fill}
        opacity={opacity}
      />
      <text
        y={textY ?? height / 2 + 18}
        x={calculatedTextX}
        // textAnchor="middle"
        fill={textColor}
        fontSize={fontSize}
        fontWeight={fontWeight}
      >
        {label}
      </text>
    </g>
  );
};

export default Label;
