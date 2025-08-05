interface ElbowPipeProps {
  x: number;
  y: number;
  width: number;
  height: number;
  isFlowing?: boolean;
  direction?: "left" | "right";
  rotation?: number;
  type?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
}

const ElbowPipe = ({
  x,
  y,
  width,
  height,
  isFlowing = false,
  direction = "left",
  rotation = 0,
}: ElbowPipeProps) => {
  const isLeftFlow = direction === "left";
  const isVertical = rotation === 90 || rotation === 270;

  const actualWidth = isVertical ? height : width;
  const actualHeight = isVertical ? width : height;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`rotate(${rotation})`}>
        <svg width={actualWidth} height={actualHeight} viewBox="0 0 800 200">
          {/* Base pipe */}
          <path d="m14 64h172v72h-172v-72z" fill="#fff" />
          <path d="m186 64v172h72v-172h-72z" fill="#fff" />

          <path d="m14 64h172v72h-172v-72z" fill="url(#paint0_linear_elbow)" />
          <path d="m186 64v172h72v-172h-72z" fill="url(#paint0_linear_elbow)" />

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
            x="173.5"
            y="151.5"
            width="97"
            height="11"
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
              width="172"
              height="72"
              fill="#1ec1f4"
              opacity="0.3"
            />
            <rect
              x="186"
              y="64"
              width="72"
              height="172"
              fill="#1ec1f4"
              opacity="0.3"
            />
            <rect
              x="14"
              y="64"
              width="172"
              height="72"
              fill="url(#waterFlowH)"
              style={{
                animation: `flowAnimationElbowH${
                  isLeftFlow ? "Left" : "Right"
                } 2s linear infinite`,
              }}
            />
            <rect
              x="186"
              y="64"
              width="72"
              height="172"
              fill="url(#waterFlowV)"
              style={{
                animation: "flowAnimationElbowV 2s linear infinite",
              }}
            />

            {/* Bubbles */}
            <circle r="4" fill="#0066cc" opacity="0.6">
              <animate
                attributeName="cx"
                values={isLeftFlow ? "150;20" : "20;150"}
                dur="2s"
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
                values="222"
                dur="2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="cy"
                values="70;200"
                dur="2s"
                repeatCount="indefinite"
              />
            </circle>
          </g>

          <defs>
            <linearGradient
              id="paint0_linear_elbow"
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

            <linearGradient id="waterFlowH" x1="0%" y1="0%" x2="100%" y2="0%">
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

            <linearGradient id="waterFlowV" x1="0%" y1="0%" x2="0%" y2="100%">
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
                @keyframes flowAnimationElbowHRight {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
                @keyframes flowAnimationElbowHLeft {
                  0% { transform: translateX(100%); }
                  100% { transform: translateX(-100%); }
                }
                @keyframes flowAnimationElbowV {
                  0% { transform: translateY(-100%); }
                  100% { transform: translateY(100%); }
                }
              `}
            </style>
          </defs>
        </svg>
      </g>
    </g>
  );
};

export default ElbowPipe;
