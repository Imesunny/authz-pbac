interface AnimatedPipeProps {
  x: number;
  y: number;
  width: number;
  height: number;
  isFlowing?: boolean;
  direction?: "left" | "right";
  rotation?: number; // Add rotation prop
}

const AnimatedPipe = ({
  x,
  y,
  width,
  height,
  isFlowing = false,
  direction = "left",
  rotation = 0, // Default to horizontal (0 degrees)
}: AnimatedPipeProps) => {
  const isLeftFlow = direction === "left";
  const isVertical = rotation === 90 || rotation === 270;

  // Swap width and height for vertical orientation
  const actualWidth = isVertical ? height : width;
  const actualHeight = isVertical ? width : height;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`rotate(${rotation})`}>
        <svg width={actualWidth} height={actualHeight} viewBox="0 0 800 200">
          {/* Base pipe */}
          <path d="m14 64h772v72h-772v-72z" fill="#fff" />
          <path d="m14 64h772v72h-772v-72z" fill="url(#paint0_linear_pipe)" />

          {/* Side connectors */}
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

          {/* Water flow effect */}
          <g style={{ display: isFlowing ? "block" : "none" }}>
            <rect
              x="14"
              y="64"
              width="772"
              height="72"
              fill="#1ec1f4"
              opacity="0.3"
            />
            <rect
              x="14"
              y="64"
              width="772"
              height="72"
              fill="url(#waterFlow)"
              style={{
                animation: `flowAnimation${
                  isVertical ? "Vertical" : isLeftFlow ? "Left" : "Right"
                } 2s linear infinite`,
              }}
            />

            {/* Bubbles */}
            <circle r="4" fill="#0066cc" opacity="0.6">
              <animate
                attributeName="cx"
                values={isLeftFlow ? "700;50" : "50;700"}
                dur="3s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="cy"
                values="100;80;100"
                dur="1s"
                repeatCount="indefinite"
              />
            </circle>
            <circle r="3" fill="#0066cc" opacity="0.4">
              <animate
                attributeName="cx"
                values={isLeftFlow ? "750;100" : "100;750"}
                dur="4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="cy"
                values="90;110;90"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </circle>
            <circle r="2" fill="#0066cc" opacity="0.5">
              <animate
                attributeName="cx"
                values={isLeftFlow ? "800;150" : "150;800"}
                dur="2.5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="cy"
                values="95;85;95"
                dur="0.8s"
                repeatCount="indefinite"
              />
            </circle>
          </g>

          <defs>
            {/* <style>
              {`
                @keyframes flowAnimationRight {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
                @keyframes flowAnimationLeft {
                  0% { transform: translateX(100%); }
                  100% { transform: translateX(-100%); }
                }
                @keyframes flowAnimationVertical {
                  0% { transform: translateY(-100%); }
                  100% { transform: translateY(100%); }
                }
              `}
            </style> */}
            <linearGradient
              id="paint0_linear_pipe"
              x1="214.72"
              x2="214.68"
              y1="64"
              y2="136.01"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#727171" offset="0" />
              <stop stopColor="#727171" stopOpacity=".35" offset=".26388" />
              <stop stopColor="#727171" stopOpacity=".1" offset=".41759" />
              <stop stopColor="#fff" stopOpacity="0" offset=".49829" />
              <stop stopColor="#727171" stopOpacity=".1" offset=".58094" />
              <stop stopColor="#727171" stopOpacity=".35" offset=".71855" />
              <stop stopColor="#727171" offset="1" />
            </linearGradient>

            <linearGradient id="waterFlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1ec1f4" stopOpacity="0.1">
                <animate
                  attributeName="offset"
                  values="-1;1"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="50%" stopColor="#1ec1f4" stopOpacity="0.3">
                <animate
                  attributeName="offset"
                  values="-0.5;1.5"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%" stopColor="#1ec1f4" stopOpacity="0.1">
                <animate
                  attributeName="offset"
                  values="0;2"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>

            <style>
              {`
                @keyframes flowAnimation {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
              `}
            </style>
          </defs>
        </svg>
      </g>
    </g>
  );
};

export default AnimatedPipe;
