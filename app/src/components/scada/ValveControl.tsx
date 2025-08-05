// import { useState } from "react";

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { useEffect } from "react";

// interface ValveProps {
//   x: number;
//   y: number;
//   width: number;
//   height: number;
// }

// const ValveControl = ({ x, y, width, height }: ValveProps) => {
//   const [isOpen, setIsOpen] = useState(false);

//   const handleClick = () => {
//     setIsOpen(!isOpen);
//   };

//   return (
//     <g
//       transform={`translate(${x}, ${y})`}
//       style={{ cursor: "pointer" }}
//       onClick={handleClick}
//     >
//       <image
//         href="/scada/horizontal-ball-valve.svg"
//         width={width}
//         height={height}
//         style={{
//           transition: "transform 0.5s ease",
//         }}
//       />
//     </g>
//   );
// };

// export default ValveControl;

interface ValveControlProps {
  x: number;
  y: number;
  width: number;
  height: number;
  isOpen: boolean;
  onClick: () => void;
  gpio: string;
  controlId: string;
  rotation?: number; // Add rotation prop
}

const selectLoading = makeRequestingSelector();

const ValveControl: React.FC<ValveControlProps> = ({
  x,
  y,
  width,
  height,
  isOpen,
  onClick,
  gpio,
  controlId,
  rotation = 0, // Default to 0 degrees
}) => {
  const dispatch = useAppDispatch();

  const loading = useAppSelector((state) =>
    selectLoading(state, [PolyhouseActions.UPDATE_CONTROL_VALUE], gpio)
  );

  const queueItems = useAppSelector(DeviceSelectors.SelectQueueItems);

  const isRequestQueue =
    queueItems &&
    Array.isArray(queueItems) &&
    queueItems?.find(
      (queueItem: any) => queueItem?.metadata?.control?.controlId === controlId
    );

  let queueItem = null;
  if (queueItems && Array.isArray(queueItems)) {
    queueItem = queueItems?.find(
      (queueItem: any) => queueItem?.metadata?.control?.controlId === controlId
    );
  }

  const actualWidth = rotation === 90 || rotation === 270 ? height : width;
  const actualHeight = rotation === 90 || rotation === 270 ? width : height;

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); // Prevent default touch behavior
    if (loading || isRequestQueue) return;

    // For touch events, only trigger on touchend
    if ("touches" in e) {
      if (e.type === "touchend") {
        onClick();
      }
    } else {
      // For mouse events, trigger on click
      onClick();
    }
  };

  useEffect(() => {
    if (isRequestQueue) {
      setTimeout(() => {
        dispatch(DeviceActions.updateQueueBySSE(queueItem._id));
      }, 300000);
    }
  }, [isRequestQueue]);

  return (
    <g
      transform={`translate(${x}, ${y})  rotate(${rotation})`}
      onTouchStart={(e) => e.preventDefault()}
      onTouchEnd={handleInteraction}
      onClick={loading || isRequestQueue ? undefined : onClick}
      style={{ cursor: loading || isRequestQueue ? "wait" : "pointer" }}
    >
      <svg width={actualWidth} height={actualHeight} viewBox="0 0 200 200">
        {/* Valve body - static parts */}
        <rect
          x="1.5"
          y="51.5"
          width="11"
          height="97"
          rx="5.5"
          fill="#d9d9d9"
          stroke="#727171"
          stroke-width="3"
        />
        <path
          d="m14 63.075s25.882-5.5691 43-8.8079c16.632-3.1469 26.182-3.767 43-3.767 16.818 0 26.368 0.6201 43 3.767 17.118 3.2388 43 8.8079 43 8.8079v73.833s-25.882 4.816-43 8.055c-16.632 3.147-26.182 4.374-43 4.52-16.807 0.147-26.377-0.639-43-3.767-17.177-3.231-43-8.808-43-8.808z"
          fill={isOpen ? "#27AE60" : "#F04438"}
        />
        <rect
          x="187.5"
          y="51.5"
          width="11"
          height="97"
          rx="5.5"
          fill="#d9d9d9"
          stroke="#727171"
          stroke-width="3"
        />

        {/* Wheel/handle - animated part */}
        <g
          style={{
            transition: "transform 0.5s ease",
            transform: `rotate(${isOpen ? 0 : 90}deg)`,
            transformOrigin: "100px 100px",
          }}
        >
          <path
            d="m100 80.174s21.238 7.876 45.5 8c14.198 0.0726 28.327-1.0525 38.64-2.1526 8.35-0.8908 15.86 5.581 15.86 13.979 0 8.3981-7.51 14.869-15.86 13.979-10.313-1.1-24.442-2.226-38.64-2.153-24.262 0.124-45.5 8-45.5 8z"
            fill="url(#paint1_radial_1595_99338)"
          />
          <g filter="url(#filter2_ii_1595_99338)">
            <circle cx="100" cy="100" r="27" fill="#d9d9d9" />
          </g>
          <path
            d="m123 100c0 12.703-10.297 23-23 23-12.702 0-23-10.297-23-23 0-12.702 10.298-23 23-23 12.703 0 23 10.298 23 23z"
            fill="#000"
            fill-opacity=".05"
            filter="url(#filter0_d_1595_99338)"
          />
          <g filter="url(#filter3_i_1595_99338)">
            <path
              d="m123 100c0 12.703-10.297 23-23 23-12.702 0-23-10.297-23-23 0-12.702 10.298-23 23-23 12.703 0 23 10.298 23 23z"
              fill={isOpen ? "#27AE60" : "#F04438"}
            />
          </g>
          <path
            d="m122 100c0 12.15-9.85 22-22 22-12.15 0-22-9.85-22-22 0-12.15 9.8497-22 22-22 12.15 0 22 9.8497 22 22z"
            stroke="#fff"
            stroke-width="2"
          />
          <path
            d="m97.283 90.614c0-0.647-0.6112-1.1214-1.2155-0.8901-4.133 1.5825-7.0677 5.5867-7.0677 10.276 0 6.0751 4.9249 11 11 11 6.075 0 11-4.925 11-11 0-4.5642-2.78-8.4791-6.739-10.144-0.609-0.2563-1.243 0.2209-1.243 0.882 0 0.4223 0.268 0.7938 0.655 0.9649 3.18 1.4098 5.398 4.5944 5.398 8.2973 0 5.0101-4.061 9.0711-9.071 9.0711-5.01 0-9.0714-4.061-9.0714-9.0711 0-3.8068 2.3447-7.0658 5.6688-8.4117 0.4019-0.1628 0.6858-0.541 0.6858-0.9746z"
            fill="#fff"
          />
          <path
            d="m99.514 87.637c0-0.3519 0.2852-0.6372 0.6373-0.6372 0.352 0 0.637 0.2853 0.637 0.6372v10.401c0 0.3519-0.285 0.6372-0.637 0.6372-0.3521 0-0.6373-0.2853-0.6373-0.6372z"
            fill="#fff"
          />
        </g>

        {/* Add the filters/gradients definitions */}
        <defs>
          <radialGradient
            id="paint1_radial_1595_99338"
            cx="0"
            cy="0"
            r="1"
            gradientTransform="matrix(0 10.846 -89.342 0 180.83 100.52)"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#fff" offset="0" />
            <stop stopColor="#9B9B9B" offset="1" />
          </radialGradient>
          {/* Add other filter definitions as needed */}
        </defs>
      </svg>

      {(loading || isRequestQueue) && (
        <circle
          cx={actualWidth / 2}
          cy={actualHeight / 2}
          r={15}
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeDasharray="15"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${actualWidth / 2} ${actualHeight / 2}`}
            to={`360 ${actualWidth / 2} ${actualHeight / 2}`}
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
      )}
    </g>
  );
};

export default ValveControl;
