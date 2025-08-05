import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { useEffect } from "react";

interface HorizontalWheelValveProps {
  x: number;
  y: number;
  width: number;
  height: number;
  controlId: string;
  openedColor?: string;
  gpio?: string;
  closedColor?: string;
  openedRotationAngle?: number;
  closedRotationAngle?: number;
  rotation?: number; // Add this new prop
  isOpen?: boolean;
  onClick?: () => void;
}
const selectLoading = makeRequestingSelector();

const HorizontalWheelValve = ({
  x,
  y,
  width,
  height,
  openedColor = "#1C943E",
  closedColor = "#F04438",
  openedRotationAngle = -45,
  closedRotationAngle = 45,
  rotation = 0,
  isOpen = false,
  onClick,
  gpio,
  controlId,
}: HorizontalWheelValveProps) => {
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

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!loading || !isRequestQueue) {
      onClick && onClick();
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
      transform={`translate(${x}, ${y}) rotate(${rotation})`}
      style={{ cursor: "pointer" }}
      onClick={handleClick}
    >
      <svg
        width={rotation === 90 ? height : width}
        height={rotation === 90 ? width : height}
        viewBox="0 0 400 200"
      >
        {/* Main valve body */}
        <path
          d="m200 29.489c-28.161 0-44.15 0.82311-72 5-28.662 4.2988-72 17-72 17v-13.99c0-4.4182-3.5817-8-8-8h-26c-4.4183 0-8 3.5818-8 8v126c0 4.418 3.5817 8 8 8h26c4.4183 0 8-3.582 8-8v-14.01s43.238 12.711 72 17c27.834 4.151 43.859 5.195 72 5 28.16-0.19499 44.15-1.823 72-6 28.663-4.299 72-16 72-16v14.01c0 4.418 3.582 8 8 8h26c4.418 0 8-3.582 8-8v-126c0-4.4182-3.582-8-8-8h-26c-4.418 0-8 3.5818-8 8v13.99s-43.337-12.701-72-17c-27.85-4.1769-43.839-5-72-5z"
          fill={isOpen ? openedColor : closedColor}
        />

        {/* Side connectors */}
        <rect
          x="1.5"
          y="52.5"
          width="11"
          height="97"
          rx="5.5"
          fill="#d9d9d9"
          stroke="#727171"
          strokeWidth="3"
        />
        <rect
          x="387.5"
          y="52.5"
          width="11"
          height="97"
          rx="5.5"
          fill="#d9d9d9"
          stroke="#727171"
          strokeWidth="3"
        />

        {/* Wheel/handle group with all gradients */}
        <defs>
          <filter
            id="filter0_ii_1343_53957"
            x="166.88"
            y="67.863"
            width="66.25"
            height="66.25"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend
              in="SourceGraphic"
              in2="BackgroundImageFix"
              result="shape"
            />
            <feColorMatrix
              in="SourceAlpha"
              result="hardAlpha"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            />
            <feOffset dx="3.12497" dy="-3.12497" />
            <feGaussianBlur stdDeviation="3.12497" />
            <feComposite in2="hardAlpha" k2="-1" k3="1" operator="arithmetic" />
            <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0" />
            <feBlend in2="shape" result="effect1_innerShadow" />
          </filter>
          <radialGradient
            id="paint3_radial"
            cx="0"
            cy="0"
            r="1"
            gradientTransform="matrix(0,100,-100,0,200,100)"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#727171" offset="0" />
            <stop stopColor="#727171" offset=".75112" />
            <stop stopColor="#fff" offset=".87301" />
            <stop stopColor="#727171" offset="1" />
          </radialGradient>
        </defs>

        <g
          style={{
            transition: "transform 0.5s ease",
            transform: `rotate(${
              isOpen ? openedRotationAngle : closedRotationAngle
            }deg)`,
            transformOrigin: "200px 100px",
          }}
        >
          {/* Wheel spokes with gradients */}
          <path
            d="m300 100c0 55.229-44.772 100-100 100s-100-44.771-100-100c0-55.228 44.772-100 100-100s100 44.772 100 100zm-175.01 0c0 41.428 33.584 75.012 75.012 75.012s75.012-33.584 75.012-75.012-33.584-75.012-75.012-75.012-75.012 33.584-75.012 75.012z"
            fill="url(#paint3_radial)"
          />

          {/* Wheel spokes lines */}
          <path
            d="m194.12 74.998c-1.726 0-3.125-1.3991-3.125-3.125v-46.625c0-3.4517 2.798-6.2499 6.25-6.2499h5.5c3.452 0 6.25 2.7982 6.25 6.2499v46.625c0 1.7259-1.399 3.125-3.125 3.125z"
            fill="#dedede"
          />
          <path
            d="m222.98 88.918c-0.612-1.6137 0.2-3.418 1.814-4.0301l43.595-16.534c3.227-1.2241 6.836 0.3999 8.06 3.6273l2.217 5.8439c1.224 3.2274-0.4 6.8361-3.628 8.0602l-43.595 16.535c-1.613 0.612-3.418-0.2-4.03-1.814l-4.433-11.688z"
            fill="#dedede"
          />
          <path
            d="m190.37 125.55c1.37 1.05 1.63 3.012 0.58 4.382l-28.362 37.006c-2.1 2.74-6.023 3.259-8.762 1.159l-4.961-3.802c-2.74-2.099-3.259-6.022-1.159-8.762l28.362-37.007c1.05-1.37 3.011-1.629 4.381-0.579z"
            fill="#dedede"
          />
          <path
            d="m211.85 125.55c-1.37 1.05-1.63 3.012-0.58 4.382l28.362 37.006c2.1 2.74 6.023 3.259 8.762 1.159l4.961-3.802c2.74-2.099 3.259-6.022 1.159-8.762l-28.362-37.007c-1.05-1.37-3.011-1.629-4.381-0.579z"
            fill="#dedede"
          />
          <path
            d="m173.44 97.473c-0.506 1.2506-2.253 1.9776-3.903 1.5716l-44.578-10.664c-3.3-0.7616-5.156-3.407-4.144-5.9072l1.832-4.5756c1.011-2.5002 4.507-3.9555 7.807-3.1439l44.578 10.664c1.65 0.3858 2.577 1.7535 2.072 2.9036l-3.664 9.151z"
            fill="#dedede"
          />

          {/* Center handle with filters */}
          <g filter="url(#filter0_ii_1343_53957)">
            <circle cx="200" cy="100" r="30" fill="#d9d9d9" />
          </g>
          <path
            d="m223 100c0 12.703-10.297 23-23 23s-23-10.297-23-23c0-12.702 10.297-23 23-23s23 10.298 23 23z"
            fill={isOpen ? openedColor : closedColor}
          />
          <path
            d="m222 100c0 12.15-9.85 22-22 22s-22-9.85-22-22 9.85-22 22-22 22 9.8497 22 22z"
            stroke="#fff"
            strokeWidth="2"
          />

          {/* Power symbol */}
          <path
            d="m197.28 91.614c0-0.647-0.611-1.1214-1.216-0.8901-4.132 1.5826-7.067 5.5867-7.067 10.276 0 6.075 4.925 11 11 11s11-4.925 11-11c0-4.5645-2.78-8.4795-6.739-10.144-0.609-0.2563-1.244 0.2209-1.244 0.882 0 0.4223 0.269 0.7938 0.655 0.9649 3.181 1.4097 5.399 4.5944 5.399 8.2976 0 5.01-4.061 9.071-9.071 9.071s-9.071-4.061-9.071-9.071c0-3.8069 2.344-7.0659 5.668-8.4119 0.402-0.1627 0.686-0.5409 0.686-0.9745z"
            fill="#fff"
          />
          <path
            d="m199.51 88.637c0-0.3519 0.285-0.6372 0.637-0.6372s0.637 0.2853 0.637 0.6372v10.401c0 0.3519-0.285 0.6372-0.637 0.6372s-0.637-0.2853-0.637-0.6372z"
            fill="#fff"
          />
        </g>
      </svg>

      {(loading || isRequestQueue) && (
        <g
          transform={`translate(${rotation === 90 ? height / 2 : width / 2}, ${
            rotation === 90 ? width / 2 : height / 2
          })`}
        >
          <circle
            cx="0"
            cy="0"
            r={Math.min(width, height) / 6} // Changed from /4 to /6 for smaller loading spinner
            fill="none"
            stroke="#ffffff"
            strokeWidth="3" // Reduced from 4 to 3
            strokeDasharray="20" // Reduced from 30 to 20
            strokeLinecap="round"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 0 0"
              to="360 0 0"
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      )}
    </g>
  );
};

export default HorizontalWheelValve;
