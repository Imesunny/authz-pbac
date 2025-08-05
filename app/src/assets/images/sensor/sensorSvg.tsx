import React from "react";

export const EC: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background square with rounded corners */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4"
        fill="url(#ecGradient)"
        stroke="#2196F3"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#2196F3;#64B5F6;#42A5F5;#2196F3"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Animated background pattern */}
      <path
        d="M4 12C6 12 6.5 10 8.5 10C10.5 10 11 12 13 12C15 12 15.5 10 17.5 10"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.5"
      >
        <animate
          attributeName="d"
          values="M4 12C6 12 6.5 10 8.5 10C10.5 10 11 12 13 12C15 12 15.5 10 17.5 10;
                 M4 12C6 12 6.5 14 8.5 14C10.5 14 11 12 13 12C15 12 15.5 14 17.5 14;
                 M4 12C6 12 6.5 10 8.5 10C10.5 10 11 12 13 12C15 12 15.5 10 17.5 10"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* EC Text */}
      <text
        x="12"
        y="15"
        fontSize="10"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        EC
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="2s"
          repeatCount="indefinite"
        />
      </text>

      {/* Sparkle effects */}
      <circle cx="6" cy="6" r="0.8" fill="#FFF">
        <animate
          attributeName="opacity"
          values="0;0.8;0"
          dur="1.5s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.6;0.8;0.6"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </circle>

      <circle cx="18" cy="18" r="0.8" fill="#FFF">
        <animate
          attributeName="opacity"
          values="0;0.8;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.75s"
        />
        <animate
          attributeName="r"
          values="0.6;0.8;0.6"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.75s"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="ecGradient"
          x1="2"
          y1="2"
          x2="22"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#1E88E5">
            <animate
              attributeName="stop-color"
              values="#1E88E5;#42A5F5;#90CAF9;#1E88E5"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#1565C0">
            <animate
              attributeName="stop-color"
              values="#1565C0;#1976D2;#2196F3;#1565C0"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const PH: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Water drop shape */}
      <path
        d="M12 3.5C12 3.5 5 12 5 16.5C5 20 8 22.5 12 22.5C16 22.5 19 20 19 16.5C19 12 12 3.5 12 3.5Z"
        fill="url(#phGradient)"
        stroke="#009688"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#009688;#4DB6AC;#80CBC4;#009688"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Ripple effect */}
      <path
        d="M12 7C12 7 7 13 7 16C7 18.5 9.5 20 12 20C14.5 20 17 18.5 17 16C17 13 12 7 12 7Z"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.5"
      >
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* PH Text */}
      <text
        x="12"
        y="17"
        fontSize="7"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        PH
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Enhanced shine effect */}
      <path
        d="M9 8C10 7 11 7.5 11.5 8C12 8.5 13 9 14 8"
        stroke="#FFFFFF"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.5"
      >
        <animate
          attributeName="opacity"
          values="0.3;0.7;0.3"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="strokeWidth"
          values="0.4;0.6;0.4"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="phGradient"
          x1="12"
          y1="3.5"
          x2="12"
          y2="22.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#26A69A">
            <animate
              attributeName="stop-color"
              values="#26A69A;#4DB6AC;#80CBC4;#26A69A"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#00897B">
            <animate
              attributeName="stop-color"
              values="#00897B;#00796B;#00695C;#00897B"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const WaterTemp: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Water base with wave effect - moved lower */}
      <path
        d="M4 13C6 13 7 12 9 12C11 12 13 13 15 13C17 13 18 12 20 12L20 20L4 20C4 20 4 13 4 13Z"
        fill="url(#waterBaseGradient)"
        stroke="#2196F3"
        strokeWidth="1"
      >
        <animate
          attributeName="d"
          values="M4 13C6 13 7 12 9 12C11 12 13 13 15 13C17 13 18 12 20 12L20 20L4 20C4 20 4 13 4 13Z;
                 M4 14C6 14 7 13 9 13C11 13 13 14 15 14C17 14 18 13 20 13L20 20L4 20C4 20 4 14 4 14Z;
                 M4 13C6 13 7 12 9 12C11 12 13 13 15 13C17 13 18 12 20 12L20 20L4 20C4 20 4 13 4 13Z"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Water ripple overlay - adjusted for new water level */}
      <path
        d="M4 14.5C6 14.5 8 15.5 10 15.5C12 15.5 14 14.5 16 14.5C18 14.5 20 15.5 20 15.5L20 20L4 20C4 20 4 14.5 4 14.5Z"
        fill="url(#waterRippleGradient)"
        opacity="0.3"
      >
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Thermometer body - smaller size */}
      <path
        d="M12 8C12 8 10.5 8 10.5 9.5V15C10.5 15 9.5 16 9.5 17.5C9.5 19 11 20 12 20C13 20 14.5 19 14.5 17.5C14.5 16 13.5 15 13.5 15V9.5C13.5 8 12 8 12 8Z"
        fill="url(#tempGradient)"
        stroke="#424242"
        strokeWidth="1"
      />

      {/* Liquid animation */}
      <path
        d="M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z"
        fill="url(#liquidGradient)"
      >
        <animate
          attributeName="d"
          values="M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z;
                 M11.5 15V13C11.5 13 12 13 12 13C12 12 12.5 13 12.5 13V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z;
                 M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Thermometer bulb - smaller size */}
      <circle cx="12" cy="17.5" r="1.5" fill="url(#bulbGradient)">
        <animate
          attributeName="r"
          values="1.4;1.5;1.4"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Shine effect */}
      <circle cx="11.5" cy="17" r="0.5" fill="#FFFFFF" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.3;0.5;0.3"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Heat wave - single wave for cleaner look */}
      <path
        d="M15 10C16 10 16.5 9 17 9"
        stroke="#FF7043"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.8;0.4"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </path>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="waterBaseGradient"
          x1="12"
          y1="11"
          x2="12"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#64B5F6">
            <animate
              attributeName="stop-color"
              values="#64B5F6;#90CAF9;#64B5F6"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#1E88E5">
            <animate
              attributeName="stop-color"
              values="#1E88E5;#2196F3;#1E88E5"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="waterRippleGradient"
          x1="12"
          y1="13.5"
          x2="12"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#90CAF9" />
          <stop offset="1" stopColor="#42A5F5" />
        </linearGradient>

        {/* Enhanced temperature gradient with transparency at top */}
        <linearGradient
          id="tempGradient"
          x1="12"
          y1="4.5"
          x2="12"
          y2="22.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF7043" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#FF7043">
            <animate
              attributeName="stop-color"
              values="#FF7043;#FF8A65;#FF7043"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#F4511E">
            <animate
              attributeName="stop-color"
              values="#F4511E;#FF5722;#F4511E"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        {/* Enhanced liquid gradient */}
        <linearGradient
          id="liquidGradient"
          x1="12"
          y1="11"
          x2="12"
          y2="21.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF7043">
            <animate
              attributeName="stop-color"
              values="#FF7043;#FF8A65;#FF7043"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FF5722">
            <animate
              attributeName="stop-color"
              values="#FF5722;#FF7043;#FF5722"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        {/* Enhanced bulb gradient */}
        <radialGradient
          id="bulbGradient"
          cx="12"
          cy="18.5"
          r="2.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFAB91">
            <animate
              attributeName="stop-color"
              values="#FFAB91;#FFB74D;#FFAB91"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FF5722">
            <animate
              attributeName="stop-color"
              values="#FF5722;#FF7043;#FF5722"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </radialGradient>
      </defs>
    </svg>
  );
};

export const Nitrogen: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Hexagon shape for Nitrogen */}
      <path
        d="M12 3L4 8V16L12 21L20 16V8L12 3Z"
        fill="url(#nitrogenGradient)"
        stroke="#673AB7"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#673AB7;#9575CD;#B39DDB;#673AB7"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Inner hexagon animation */}
      <path
        d="M12 6L7 9V15L12 18L17 15V9L12 6Z"
        fill="url(#innerNitrogenGradient)"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.7;0.4"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* N Text */}
      <text
        x="12"
        y="15"
        fontSize="10"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        N
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Particle effects */}
      <g>
        <circle cx="8" cy="8" r="0.6" fill="#E1BEE7">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="16" cy="16" r="0.6" fill="#E1BEE7">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
        </circle>
      </g>

      {/* Energy waves */}
      <g opacity="0.6">
        <path
          d="M6 10C7 10 7.5 9 8 9M16 14C17 14 17.5 13 18 13"
          stroke="#D1C4E9"
          strokeWidth="0.8"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="nitrogenGradient"
          x1="12"
          y1="3"
          x2="12"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#9575CD">
            <animate
              attributeName="stop-color"
              values="#9575CD;#B39DDB;#D1C4E9;#9575CD"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#5E35B1">
            <animate
              attributeName="stop-color"
              values="#5E35B1;#673AB7;#512DA8;#5E35B1"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="innerNitrogenGradient"
          x1="12"
          y1="6"
          x2="12"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#B39DDB">
            <animate
              attributeName="stop-color"
              values="#B39DDB;#D1C4E9;#B39DDB"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#7E57C2">
            <animate
              attributeName="stop-color"
              values="#7E57C2;#9575CD;#7E57C2"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const Phosphorous: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main octagon shape */}
      <path
        d="M8 3L3 8V16L8 21H16L21 16V8L16 3H8Z"
        fill="url(#phosphorousGradient)"
        stroke="#E91E63"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#E91E63;#F06292;#F8BBD0;#E91E63"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Inner octagon animation */}
      <path
        d="M10 6L6 10V14L10 18H14L18 14V10L14 6H10Z"
        fill="url(#innerPhosphorousGradient)"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.7;0.4"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* P Text */}
      <text
        x="12"
        y="15"
        fontSize="10"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        P
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Sparkle effects */}
      <g>
        <circle cx="7" cy="7" r="0.6" fill="#FCE4EC">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="17" cy="17" r="0.6" fill="#FCE4EC">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
        </circle>
      </g>

      {/* Energy rings */}
      <g opacity="0.6">
        <path
          d="M7 11C8 11 8.5 10 9 10M15 13C16 13 16.5 12 17 12"
          stroke="#F48FB1"
          strokeWidth="0.8"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="phosphorousGradient"
          x1="12"
          y1="3"
          x2="12"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#F06292">
            <animate
              attributeName="stop-color"
              values="#F06292;#F8BBD0;#FCE4EC;#F06292"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#D81B60">
            <animate
              attributeName="stop-color"
              values="#D81B60;#E91E63;#C2185B;#D81B60"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="innerPhosphorousGradient"
          x1="12"
          y1="6"
          x2="12"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#F8BBD0">
            <animate
              attributeName="stop-color"
              values="#F8BBD0;#FCE4EC;#F8BBD0"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#EC407A">
            <animate
              attributeName="stop-color"
              values="#EC407A;#F06292;#EC407A"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const Potassium: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Center circle */}
      <circle
        cx="12"
        cy="12"
        r="4.5"
        fill="url(#potassiumCenterGradient)"
        stroke="#4CAF50"
        strokeWidth="1.2"
      >
        <animate
          attributeName="stroke"
          values="#4CAF50;#81C784;#A5D6A7;#4CAF50"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Connecting nodes with pulsing effect */}
      <g>
        <circle cx="6" cy="6" r="3" fill="url(#potassiumNodeGradient)">
          <animate
            attributeName="r"
            values="2.8;3.2;2.8"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="18" cy="6" r="3" fill="url(#potassiumNodeGradient)">
          <animate
            attributeName="r"
            values="2.8;3.2;2.8"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>
        <circle cx="6" cy="18" r="3" fill="url(#potassiumNodeGradient)">
          <animate
            attributeName="r"
            values="2.8;3.2;2.8"
            dur="2s"
            repeatCount="indefinite"
            begin="1s"
          />
        </circle>
        <circle cx="18" cy="18" r="3" fill="url(#potassiumNodeGradient)">
          <animate
            attributeName="r"
            values="2.8;3.2;2.8"
            dur="2s"
            repeatCount="indefinite"
            begin="1.5s"
          />
        </circle>
      </g>

      {/* Connecting lines with glowing effect */}
      <g>
        <line
          x1="8.5"
          y1="8.5"
          x2="10.5"
          y2="10.5"
          stroke="url(#lineGradient)"
          strokeWidth="1.2"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
          />
        </line>
        <line
          x1="13.5"
          y1="10.5"
          x2="15.5"
          y2="8.5"
          stroke="url(#lineGradient)"
          strokeWidth="1.2"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </line>
        <line
          x1="8.5"
          y1="15.5"
          x2="10.5"
          y2="13.5"
          stroke="url(#lineGradient)"
          strokeWidth="1.2"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
            begin="1s"
          />
        </line>
        <line
          x1="13.5"
          y1="13.5"
          x2="15.5"
          y2="15.5"
          stroke="url(#lineGradient)"
          strokeWidth="1.2"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.4;0.8;0.4"
            dur="2s"
            repeatCount="indefinite"
            begin="1.5s"
          />
        </line>
      </g>

      {/* K Text with enhanced glow */}
      <text
        x="12"
        y="14"
        fontSize="8"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        K
        <animate
          attributeName="opacity"
          values="0.8;1;0.8"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Sparkle effects */}
      <g>
        <circle cx="6" cy="6" r="0.8" fill="#E8F5E9">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="18" cy="18" r="0.8" fill="#E8F5E9">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
        </circle>
      </g>

      {/* Gradient definitions */}
      <defs>
        <radialGradient
          id="potassiumCenterGradient"
          cx="12"
          cy="12"
          r="4.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#81C784">
            <animate
              attributeName="stop-color"
              values="#81C784;#A5D6A7;#C8E6C9;#81C784"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#2E7D32">
            <animate
              attributeName="stop-color"
              values="#2E7D32;#388E3C;#1B5E20;#2E7D32"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </radialGradient>

        <radialGradient
          id="potassiumNodeGradient"
          cx="0.5"
          cy="0.5"
          r="0.5"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor="#A5D6A7">
            <animate
              attributeName="stop-color"
              values="#A5D6A7;#C8E6C9;#A5D6A7"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#43A047">
            <animate
              attributeName="stop-color"
              values="#43A047;#66BB6A;#43A047"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </radialGradient>

        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#81C784">
            <animate
              attributeName="stop-color"
              values="#81C784;#A5D6A7;#81C784"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="100%" stopColor="#43A047">
            <animate
              attributeName="stop-color"
              values="#43A047;#66BB6A;#43A047"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const SoilMoisture: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Soil base with wave effect */}
      <path
        d="M4 14C6 14 7 13 9 13C11 13 13 14 15 14C17 14 18 13 20 13C20 13 20 20 20 20L4 20C4 20 4 14 4 14Z"
        fill="url(#soilGradient)"
        stroke="#8D6E63"
        strokeWidth="1"
      >
        <animate
          attributeName="d"
          values="M4 14C6 14 7 13 9 13C11 13 13 14 15 14C17 14 18 13 20 13C20 13 20 20 20 20L4 20C4 20 4 14 4 14Z;
                 M4 15C6 15 7 14 9 14C11 14 13 15 15 15C17 15 18 14 20 14C20 14 20 20 20 20L4 20C4 20 4 15 4 15Z;
                 M4 14C6 14 7 13 9 13C11 13 13 14 15 14C17 14 18 13 20 13C20 13 20 20 20 20L4 20C4 20 4 14 4 14Z"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Animated water drops */}
      <g>
        {/* First drop */}
        <path
          d="M8 4C8 4 7 6 7 7C7 8 7.5 8.5 8 8.5C8.5 8.5 9 8 9 7C9 6 8 4 8 4Z"
          fill="url(#dropGradient)"
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0; 0 4; 0 0"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1;0.8;1"
            dur="2s"
            repeatCount="indefinite"
          />
        </path>

        {/* Second drop */}
        <path
          d="M12 6C12 6 11 8 11 9C11 10 11.5 10.5 12 10.5C12.5 10.5 13 10 13 9C13 8 12 6 12 6Z"
          fill="url(#dropGradient)"
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0; 0 4; 0 0"
            dur="2s"
            repeatCount="indefinite"
            begin="0.7s"
          />
          <animate
            attributeName="opacity"
            values="1;0.8;1"
            dur="2s"
            repeatCount="indefinite"
            begin="0.7s"
          />
        </path>

        {/* Third drop */}
        <path
          d="M16 4C16 4 15 6 15 7C15 8 15.5 8.5 16 8.5C16.5 8.5 17 8 17 7C17 6 16 4 16 4Z"
          fill="url(#dropGradient)"
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0; 0 4; 0 0"
            dur="2s"
            repeatCount="indefinite"
            begin="1.4s"
          />
          <animate
            attributeName="opacity"
            values="1;0.8;1"
            dur="2s"
            repeatCount="indefinite"
            begin="1.4s"
          />
        </path>
      </g>

      {/* Moisture particles */}
      <g>
        <circle cx="10" cy="16" r="0.4" fill="#B3E5FC">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="14" cy="17" r="0.4" fill="#B3E5FC">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="soilGradient"
          x1="12"
          y1="13"
          x2="12"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#A1887F">
            <animate
              attributeName="stop-color"
              values="#A1887F;#8D6E63;#A1887F"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#795548">
            <animate
              attributeName="stop-color"
              values="#795548;#6D4C41;#795548"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="dropGradient"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor="#4FC3F7">
            <animate
              attributeName="stop-color"
              values="#4FC3F7;#81D4FA;#4FC3F7"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#0288D1">
            <animate
              attributeName="stop-color"
              values="#0288D1;#039BE5;#0288D1"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const SoilTemperature: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Solid soil base */}
      <path
        d="M4 12C6 12 7 11 9 11C11 11 13 12 15 12C17 12 18 11 20 11L20 20L4 20C4 20 4 12 4 12Z"
        fill="url(#soilTempGradient)"
        stroke="#8D6E63"
        strokeWidth="1"
      >
        <animate
          attributeName="d"
          values="M4 12C6 12 7 11 9 11C11 11 13 12 15 12C17 12 18 11 20 11L20 20L4 20C4 20 4 12 4 12Z;
                 M4 13C6 13 7 12 9 12C11 12 13 13 15 13C17 13 18 12 20 12L20 20L4 20C4 20 4 13 4 13Z;
                 M4 12C6 12 7 11 9 11C11 11 13 12 15 12C17 12 18 11 20 11L20 20L4 20C4 20 4 12 4 12Z"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Soil texture overlay */}
      <path
        d="M4 13.5C6 13.5 8 14.5 10 14.5C12 14.5 14 13.5 16 13.5C18 13.5 20 14.5 20 14.5L20 20L4 20C4 20 4 13.5 4 13.5Z"
        fill="url(#soilOverlayGradient)"
        opacity="0.3"
      >
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Thermometer body - smaller and embedded */}
      <path
        d="M12 8C12 8 10.5 8 10.5 9.5V15C10.5 15 9.5 16 9.5 17.5C9.5 19 11 20 12 20C13 20 14.5 19 14.5 17.5C14.5 16 13.5 15 13.5 15V9.5C13.5 8 12 8 12 8Z"
        fill="url(#tempGradient)"
        stroke="#424242"
        strokeWidth="1"
      />

      {/* Liquid animation */}
      <path
        d="M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z"
        fill="url(#liquidGradient)"
      >
        <animate
          attributeName="d"
          values="M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z;
                 M11.5 15V13C11.5 13 12 13 12 13C12 12 12.5 13 12.5 13V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z;
                 M11.5 15V12C11.5 12 12 12 12 12C12 12 12.5 12 12.5 12V15C12.5 15 13.5 16 13.5 17.5C13.5 18.5 12.75 19 12 19C11.25 19 10.5 18.5 10.5 17.5C10.5 16 11.5 15 11.5 15Z"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Thermometer bulb */}
      <circle cx="12" cy="17.5" r="1.5" fill="url(#bulbGradient)">
        <animate
          attributeName="r"
          values="1.4;1.5;1.4"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Shine effect */}
      <circle cx="11.5" cy="17" r="0.5" fill="#FFFFFF" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.3;0.5;0.3"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Heat wave */}
      <path
        d="M15 10C16 10 16.5 9 17 9"
        stroke="#FF7043"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.8;0.4"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </path>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="soilTempGradient"
          x1="12"
          y1="11"
          x2="12"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8D6E63">
            <animate
              attributeName="stop-color"
              values="#8D6E63;#795548;#8D6E63"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#5D4037">
            <animate
              attributeName="stop-color"
              values="#5D4037;#4E342E;#5D4037"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="soilOverlayGradient"
          x1="12"
          y1="13.5"
          x2="12"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#A1887F" />
          <stop offset="1" stopColor="#795548" />
        </linearGradient>

        {/* ... existing gradient definitions ... */}
      </defs>
    </svg>
  );
};

export const WeatherTemp: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Thermometer body */}
      <path
        d="M12 4C12 4 9 4 9 6V15C9 15 7 17 7 19C7 21.5 9.5 23 12 23C14.5 23 17 21.5 17 19C17 17 15 15 15 15V6C15 4 12 4 12 4Z"
        fill="url(#weatherTempGradient)"
        stroke="#FF5722"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#FF5722;#FF7043;#FF8A65;#FF5722"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Liquid animation */}
      <path
        d="M10 15V11C10 11 12 11 12 11C12 11 14 11 14 11V15C14 15 15.5 17 15.5 19C15.5 20.5 14 21.5 12 21.5C10 21.5 8.5 20.5 8.5 19C8.5 17 10 15 10 15Z"
        fill="url(#weatherLiquidGradient)"
      >
        <animate
          attributeName="d"
          values="M10 15V11C10 11 12 11 12 11C12 11 14 11 14 11V15C14 15 15.5 17 15.5 19C15.5 20.5 14 21.5 12 21.5C10 21.5 8.5 20.5 8.5 19C8.5 17 10 15 10 15Z;
                 M10 15V13C10 13 12 13 12 13C12 13 14 13 14 13V15C14 15 15.5 17 15.5 19C15.5 20.5 14 21.5 12 21.5C10 21.5 8.5 20.5 8.5 19C8.5 17 10 15 10 15Z;
                 M10 15V11C10 11 12 11 12 11C12 11 14 11 14 11V15C14 15 15.5 17 15.5 19C15.5 20.5 14 21.5 12 21.5C10 21.5 8.5 20.5 8.5 19C8.5 17 10 15 10 15Z"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Thermometer bulb */}
      <circle cx="12" cy="19" r="2.5" fill="url(#weatherBulbGradient)">
        <animate
          attributeName="r"
          values="2.3;2.5;2.3"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Shine effect */}
      <circle cx="11" cy="18.5" r="0.8" fill="#FFFFFF" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Heat waves */}
      <g>
        <path
          d="M17 8C18 8 18.5 7 19 7"
          stroke="#FF9800"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        >
          <animate
            attributeName="opacity"
            values="0.4;0.8;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </path>
        <path
          d="M17 12C18 12 18.5 11 19 11"
          stroke="#FF9800"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        >
          <animate
            attributeName="opacity"
            values="0.4;0.8;0.4"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </path>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="weatherTempGradient"
          x1="12"
          y1="4"
          x2="12"
          y2="23"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF7043">
            <animate
              attributeName="stop-color"
              values="#FF7043;#FF8A65;#FFAB91;#FF7043"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#F4511E">
            <animate
              attributeName="stop-color"
              values="#F4511E;#FF5722;#E64A19;#F4511E"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="weatherLiquidGradient"
          x1="12"
          y1="11"
          x2="12"
          y2="21.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF8A65">
            <animate
              attributeName="stop-color"
              values="#FF8A65;#FFAB91;#FF8A65"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FF5722">
            <animate
              attributeName="stop-color"
              values="#FF5722;#F4511E;#FF5722"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <radialGradient
          id="weatherBulbGradient"
          cx="12"
          cy="19"
          r="2.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFAB91">
            <animate
              attributeName="stop-color"
              values="#FFAB91;#FFCCBC;#FFAB91"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FF5722">
            <animate
              attributeName="stop-color"
              values="#FF5722;#FF7043;#FF5722"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </radialGradient>
      </defs>
    </svg>
  );
};

export const WeatherHumidity: React.FC<{ className?: string }> = ({
  className,
}) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main drop shape - more teardrop-like */}
      <path
        d="M12 4C12 4 7 10 7 15.5C7 19 9.5 21 12 21C14.5 21 17 19 17 15.5C17 10 12 4 12 4Z"
        fill="url(#humidityDropGradient)"
        stroke="#2196F3"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#2196F3;#64B5F6;#90CAF9;#2196F3"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Inner drop glow */}
      <path
        d="M12 6C12 6 8.5 11 8.5 15.5C8.5 18 10.5 19.5 12 19.5C13.5 19.5 15.5 18 15.5 15.5C15.5 11 12 6 12 6Z"
        fill="url(#humidityInnerGradient)"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.7;0.4"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Percentage sign */}
      <text
        x="12"
        y="16"
        fontSize="8"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        %
        <animate
          attributeName="opacity"
          values="0.8;1;0.8"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Shine effect */}
      <circle cx="10" cy="10" r="0.8" fill="#FFFFFF" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="humidityDropGradient"
          x1="12"
          y1="4"
          x2="12"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#64B5F6">
            <animate
              attributeName="stop-color"
              values="#64B5F6;#90CAF9;#BBDEFB;#64B5F6"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#1E88E5">
            <animate
              attributeName="stop-color"
              values="#1E88E5;#2196F3;#1976D2;#1E88E5"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="humidityInnerGradient"
          x1="12"
          y1="6"
          x2="12"
          y2="19.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#90CAF9">
            <animate
              attributeName="stop-color"
              values="#90CAF9;#BBDEFB;#E3F2FD;#90CAF9"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#42A5F5">
            <animate
              attributeName="stop-color"
              values="#42A5F5;#64B5F6;#42A5F5"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const CO2: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Cloud shape - larger size */}
      <path
        d="M6 12C6 9.79086 7.79086 8 10 8C10.4675 8 10.9163 8.08021 11.3333 8.22761C11.7504 6.54842 13.3956 5.33333 15.3333 5.33333C17.5425 5.33333 19.3333 7.12419 19.3333 9.33333C21.5425 9.33333 23.3333 11.1242 23.3333 13.3333C23.3333 15.5425 21.5425 17.3333 19.3333 17.3333H10C7.79086 17.3333 6 15.5425 6 13.3333V12Z"
        fill="url(#cloudGradient)"
        stroke="#424242"
        strokeWidth="1.2"
      >
        <animate
          attributeName="stroke"
          values="#424242;#616161;#757575;#424242"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Inner cloud glow */}
      <path
        d="M7.33333 12.6667C7.33333 10.8257 8.82572 9.33333 10.6667 9.33333C11.2977 9.33333 11.8919 9.49623 12.4223 9.78368C13.0783 8.03088 14.7823 6.66667 16.7937 6.66667C19.3029 6.66667 21.3333 8.69712 21.3333 11.2063C22.5289 11.9037 23.3333 13.1883 23.3333 14.6667C23.3333 16.8758 21.5425 18.6667 19.3333 18.6667H10C7.79086 18.6667 6 16.8758 6 14.6667V13.3333C6 12.9652 7.33333 12.3681 7.33333 12.6667Z"
        fill="url(#innerCloudGradient)"
        opacity="0.6"
      >
        <animate
          attributeName="opacity"
          values="0.4;0.7;0.4"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* CO2 Text - larger size */}
      <text
        x="16"
        y="14.6667"
        fontSize="8"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        CO
        <tspan dy="2.5" fontSize="6">
          2
        </tspan>
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </text>

      {/* Sparkle effects */}
      <g>
        <circle cx="10.6667" cy="10.6667" r="1" fill="#FFFFFF" opacity="0.3">
          <animate
            attributeName="opacity"
            values="0.2;0.4;0.2"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="21.3333" cy="14.6667" r="1" fill="#FFFFFF" opacity="0.3">
          <animate
            attributeName="opacity"
            values="0.2;0.4;0.2"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="cloudGradient"
          x1="14.6667"
          y1="5.33333"
          x2="14.6667"
          y2="17.3333"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#757575">
            <animate
              attributeName="stop-color"
              values="#757575;#9E9E9E;#BDBDBD;#757575"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#424242">
            <animate
              attributeName="stop-color"
              values="#424242;#616161;#424242"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="innerCloudGradient"
          x1="14.6667"
          y1="6.66667"
          x2="14.6667"
          y2="18.6667"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#9E9E9E">
            <animate
              attributeName="stop-color"
              values="#9E9E9E;#BDBDBD;#E0E0E0;#9E9E9E"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#616161">
            <animate
              attributeName="stop-color"
              values="#616161;#757575;#616161"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const Light: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main sun circle */}
      <circle
        cx="16"
        cy="16"
        r="8"
        fill="url(#lightGradient)"
        stroke="#FFA000"
        strokeWidth="1.2"
      >
        <animate
          attributeName="stroke"
          values="#FFA000;#FFB300;#FFC107;#FFA000"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="7.8;8.2;7.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Inner glow */}
      <circle
        cx="16"
        cy="16"
        r="6"
        fill="url(#innerLightGradient)"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.8;0.5"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Light rays */}
      <g>
        {/* Top ray */}
        <path
          d="M16 4L16 8"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </path>
        {/* Right ray */}
        <path
          d="M28 16L24 16"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.2s"
          />
        </path>
        {/* Bottom ray */}
        <path
          d="M16 28L16 24"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.4s"
          />
        </path>
        {/* Left ray */}
        <path
          d="M4 16L8 16"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.6s"
          />
        </path>
        {/* Diagonal rays */}
        <path
          d="M7 7L10 10"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.8s"
          />
        </path>
        <path
          d="M25 7L22 10"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="1s"
          />
        </path>
        <path
          d="M25 25L22 22"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="1.2s"
          />
        </path>
        <path
          d="M7 25L10 22"
          stroke="url(#rayGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <animate
            attributeName="opacity"
            values="0.6;1;0.6"
            dur="1.5s"
            repeatCount="indefinite"
            begin="1.4s"
          />
        </path>
      </g>

      {/* Sparkle effects */}
      <circle cx="14" cy="14" r="1" fill="#FFF9C4">
        <animate
          attributeName="opacity"
          values="0;0.8;0"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.8;1.2;0.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="lightGradient"
          x1="16"
          y1="8"
          x2="16"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFB300">
            <animate
              attributeName="stop-color"
              values="#FFB300;#FFC107;#FFCA28;#FFB300"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FF8F00">
            <animate
              attributeName="stop-color"
              values="#FF8F00;#FFA000;#FF6F00;#FF8F00"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="innerLightGradient"
          x1="16"
          y1="10"
          x2="16"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFCA28">
            <animate
              attributeName="stop-color"
              values="#FFCA28;#FFE082;#FFCA28"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FFB300">
            <animate
              attributeName="stop-color"
              values="#FFB300;#FFC107;#FFB300"
              dur="2s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="rayGradient"
          x1="16"
          y1="4"
          x2="16"
          y2="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFE082" />
          <stop offset="1" stopColor="#FFA000" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const DefaultSensor: React.FC<{
  className?: string;
  label?: string;
}> = ({ className, label = "*" }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Dynamic background circle */}
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="url(#defaultGradient)"
        stroke="#9C27B0"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#9C27B0;#BA68C8;#E1BEE7;#9C27B0"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="9.8;10;9.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Rotating ring effect */}
      <circle
        cx="12"
        cy="12"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.5"
        strokeDasharray="2 3"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 12 12"
          to="360 12 12"
          dur="10s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Dynamic text */}
      <text
        x="12"
        y="15"
        fontSize="8"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        {label}
        <animate
          attributeName="opacity"
          values="0.8;1;0.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </text>

      {/* Sparkle effects */}
      <g>
        <circle cx="8" cy="8" r="0.6" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="16" cy="16" r="0.6" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
          <animate
            attributeName="r"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.75s"
          />
        </circle>
      </g>

      {/* Pulse effect */}
      <circle
        cx="12"
        cy="12"
        r="6"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="0.5"
      >
        <animate
          attributeName="r"
          values="5;6;5"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.2;0.4;0.2"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="defaultGradient"
          x1="2"
          y1="2"
          x2="22"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#AB47BC">
            <animate
              attributeName="stop-color"
              values="#AB47BC;#CE93D8;#E1BEE7;#AB47BC"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#7B1FA2">
            <animate
              attributeName="stop-color"
              values="#7B1FA2;#9C27B0;#6A1B9A;#7B1FA2"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const VPD: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background with gradient */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4"
        fill="url(#vpdGradient)"
        stroke="#4A148C"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#4A148C;#6A1B9A;#4A148C"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Vapor effect layers */}
      <g opacity="0.7">
        <path
          d="M6 16C8 16 9 15 12 15C15 15 16 16 18 16"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="0.8"
        >
          <animate
            attributeName="d"
            values="M6 16C8 16 9 15 12 15C15 15 16 16 18 16;
                   M6 15C8 15 9 14 12 14C15 14 16 15 18 15;
                   M6 16C8 16 9 15 12 15C15 15 16 16 18 16"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>

        <path
          d="M6 12C8 12 9 11 12 11C15 11 16 12 18 12"
          fill="none"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.8"
        >
          <animate
            attributeName="d"
            values="M6 12C8 12 9 11 12 11C15 11 16 12 18 12;
                   M6 11C8 11 9 10 12 10C15 10 16 11 18 11;
                   M6 12C8 12 9 11 12 11C15 11 16 12 18 12"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* VPD Text */}
      <text
        x="12"
        y="15"
        fontSize="7"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        VPD
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="2s"
          repeatCount="indefinite"
        />
      </text>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="vpdGradient"
          x1="2"
          y1="2"
          x2="22"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#9C27B0">
            <animate
              attributeName="stop-color"
              values="#9C27B0;#AB47BC;#9C27B0"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#4A148C">
            <animate
              attributeName="stop-color"
              values="#4A148C;#6A1B9A;#4A148C"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

// ... existing code ...

export const ET: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main background circle */}
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="url(#etGradient)"
        stroke="#43A047"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#43A047;#66BB6A;#81C784;#43A047"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Evaporation waves */}
      <g opacity="0.7">
        <path
          d="M6 14C8 14 9 13 12 13C15 13 16 14 18 14"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="0.8"
        >
          <animate
            attributeName="d"
            values="M6 14C8 14 9 13 12 13C15 13 16 14 18 14;
                   M6 13C8 13 9 12 12 12C15 12 16 13 18 13;
                   M6 14C8 14 9 13 12 13C15 13 16 14 18 14"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>

        {/* Plant transpiration effect */}
        <path
          d="M12 8C12 8 10 10 10 12C10 13 11 14 12 14C13 14 14 13 14 12C14 10 12 8 12 8"
          fill="url(#leafGradient)"
          opacity="0.6"
        >
          <animate
            attributeName="opacity"
            values="0.4;0.7;0.4"
            dur="2s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* ET Text */}
      <text
        x="12"
        y="15"
        fontSize="7"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
      >
        ET
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="2s"
          repeatCount="indefinite"
        />
      </text>

      {/* Rising vapor particles */}
      <g>
        <circle cx="9" cy="10" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="cy"
            values="11;9;11"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="15" cy="11" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="cy"
            values="12;10;12"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="opacity"
            values="0;0.8;0"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>
      </g>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="etGradient"
          x1="12"
          y1="2"
          x2="12"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#66BB6A">
            <animate
              attributeName="stop-color"
              values="#66BB6A;#81C784;#A5D6A7;#66BB6A"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#2E7D32">
            <animate
              attributeName="stop-color"
              values="#2E7D32;#43A047;#388E3C;#2E7D32"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="leafGradient"
          x1="12"
          y1="8"
          x2="12"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#81C784" />
          <stop offset="1" stopColor="#43A047" />
        </linearGradient>
      </defs>
    </svg>
  );
};

// ... existing code ...
