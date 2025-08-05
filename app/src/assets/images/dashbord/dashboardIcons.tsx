import React from "react";

export const IrrigationIcon: React.FC<{ className?: string }> = ({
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
      {/* Smaller sprinkler base */}
      <rect x="11" y="19" width="2" height="2" rx="0.5" fill="#8B4513" />

      {/* Sprinkler stem */}
      <rect x="11.5" y="16" width="1" height="3" fill="#A0522D" />

      {/* Sprinkler head - made larger and more prominent */}
      <ellipse cx="12" cy="15" rx="3.5" ry="1.2" fill="#CD853F" />
      <circle cx="12" cy="15" r="1.2" fill="#D2B48C" />

      {/* Water spray animation - enhanced with more droplets */}
      <g>
        {/* Center spray */}
        <path d="M12 13 L12 7" fill="none" stroke="#6495ED" strokeWidth="0.7">
          <animate
            attributeName="opacity"
            values="0.4;1;0.4"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="12" cy="9" r="0.4" fill="#1E90FF">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="9;7;9"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="12" cy="10.5" r="0.3" fill="#1E90FF">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="cy"
            values="10.5;8.5;10.5"
            dur="1.2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </circle>

        {/* Left spray */}
        <path
          d="M8 15 Q10 10, 12 14"
          fill="none"
          stroke="#4682B4"
          strokeWidth="0.6"
        >
          <animate
            attributeName="opacity"
            values="0.3;0.9;0.3"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="9" cy="12.5" r="0.4" fill="#87CEEB">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="12.5;11.5;12.5"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="10" cy="13.5" r="0.3" fill="#87CEEB">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.7s"
            repeatCount="indefinite"
            begin="0.4s"
          />
          <animate
            attributeName="cy"
            values="13.5;12.5;13.5"
            dur="1.7s"
            repeatCount="indefinite"
            begin="0.4s"
          />
        </circle>

        {/* Right spray */}
        <path
          d="M16 15 Q14 10, 12 14"
          fill="none"
          stroke="#4682B4"
          strokeWidth="0.6"
        >
          <animate
            attributeName="opacity"
            values="0.3;0.9;0.3"
            dur="1.6s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="15" cy="12.5" r="0.4" fill="#87CEEB">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.6s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="12.5;11.5;12.5"
            dur="1.6s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="14" cy="13.5" r="0.3" fill="#87CEEB">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.8s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="cy"
            values="13.5;12.5;13.5"
            dur="1.8s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>

        {/* Far left spray */}
        <path
          d="M5 16 Q8.5 12, 12 14"
          fill="none"
          stroke="#1E90FF"
          strokeWidth="0.5"
        >
          <animate
            attributeName="opacity"
            values="0.2;0.8;0.2"
            dur="1.9s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="6.5" cy="14" r="0.35" fill="#00BFFF">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="1.9s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="14;13;14"
            dur="1.9s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Far right spray */}
        <path
          d="M19 16 Q15.5 12, 12 14"
          fill="none"
          stroke="#1E90FF"
          strokeWidth="0.5"
        >
          <animate
            attributeName="opacity"
            values="0.2;0.8;0.2"
            dur="2s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="17.5" cy="14" r="0.35" fill="#00BFFF">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="14;13;14"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
      </g>

      {/* Water mist effect - enhanced */}
      <g>
        <circle cx="12" cy="11" r="5" fill="#B0E0E6" opacity="0.2">
          <animate
            attributeName="r"
            values="4;6;4"
            dur="2.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.1;0.3;0.1"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
};

export const CropHealthIcon: React.FC<{ className?: string }> = ({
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
      {/* Shield outline with lighter gradient */}
      <path
        d="M12 2L4 6V12C4 16.42 7.28 20.44 12 22C16.72 20.44 20 16.42 20 12V6L12 2Z"
        fill="url(#shieldGradient)"
        stroke="#4CAF50"
        strokeWidth="0.8"
      >
        <animate
          attributeName="d"
          values="M12 2L4 6V12C4 16.42 7.28 20.44 12 22C16.72 20.44 20 16.42 20 12V6L12 2Z;
                  M12 2L4 6V12C4 16.42 7.28 20.44 12 21.8C16.72 20.24 20 16.42 20 12V6L12 2Z;
                  M12 2L4 6V12C4 16.42 7.28 20.44 12 22C16.72 20.44 20 16.42 20 12V6L12 2Z"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Main stem - smaller and centered */}
      <rect x="11.7" y="12" width="0.5" height="6" fill="#4CAF50">
        <animate
          attributeName="fill"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Left upward leaf - larger */}
      <path
        d="M12 12C9 12 7 8 9 6C11 8 12 10 12 12Z"
        fill="#66BB6A"
        stroke="#4CAF50"
        strokeWidth="0.3"
      >
        <animate
          attributeName="d"
          values="M12 12C9 12 7 8 9 6C11 8 12 10 12 12Z;
                  M12 12C8.5 12 6.5 7.5 8.5 5.5C10.5 7.5 12 10 12 12Z;
                  M12 12C9 12 7 8 9 6C11 8 12 10 12 12Z"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </path>

      {/* Right upward leaf - larger */}
      <path
        d="M12 12C15 12 17 8 15 6C13 8 12 10 12 12Z"
        fill="#66BB6A"
        stroke="#4CAF50"
        strokeWidth="0.3"
      >
        <animate
          attributeName="d"
          values="M12 12C15 12 17 8 15 6C13 8 12 10 12 12Z;
                  M12 12C15.5 12 17.5 7.5 15.5 5.5C13.5 7.5 12 10 12 12Z;
                  M12 12C15 12 17 8 15 6C13 8 12 10 12 12Z"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </path>

      {/* Leaf vein details - left */}
      <path
        d="M10.5 9C10 10 10.5 11 12 12"
        fill="none"
        stroke="#4CAF50"
        strokeWidth="0.2"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.8;0.5"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Leaf vein details - right */}
      <path
        d="M13.5 9C14 10 13.5 11 12 12"
        fill="none"
        stroke="#4CAF50"
        strokeWidth="0.2"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.8;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </path>

      {/* Sparkle effects */}
      <circle cx="10" cy="8" r="0.3" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </circle>
      <circle cx="14" cy="8" r="0.3" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </circle>
      <circle cx="12" cy="6" r="0.25" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>

      {/* Define the shield gradient - lighter colors */}
      <defs>
        <linearGradient
          id="shieldGradient"
          x1="4"
          y1="2"
          x2="20"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#C5E1A5" />
          <stop offset="1" stopColor="#8BC34A" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const VideoCameraIcon: React.FC<{ className?: string }> = ({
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
      {/* Wall mount */}
      <rect x="2" y="10" width="2.5" height="4" rx="0.5" fill="#1A1A1A" />

      {/* Camera mount joint */}
      <circle
        cx="5.5"
        cy="12"
        r="1"
        fill="#2A2A2A"
        stroke="#000000"
        strokeWidth="0.3"
      >
        <animate
          attributeName="fill"
          values="#2A2A2A;#3A3A3A;#2A2A2A"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Camera body group with enhanced animation */}
      <g>
        <animate
          attributeName="transform"
          type="rotate"
          values="-4 7 12; 0 7 12; 4 7 12; 0 7 12; -4 7 12"
          dur="5s"
          repeatCount="indefinite"
          additive="sum"
        />

        {/* Main camera body */}
        <path
          d="M6.5 9L18 7V17L6.5 15Z"
          fill="#2C2C2C"
          stroke="#000000"
          strokeWidth="0.5"
        >
          <animate
            attributeName="fill"
            values="#2C2C2C;#383838;#2C2C2C"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>

        {/* Camera top edge highlight */}
        <path
          d="M6.5 9L18 7L18 8.5L6.5 10.5Z"
          fill="#3C3C3C"
          stroke="#000000"
          strokeWidth="0.2"
        >
          <animate
            attributeName="fill"
            values="#3C3C3C;#4A4A4A;#3C3C3C"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>

        {/* Camera lens outer ring - with zoom effect */}
        <circle
          cx="10"
          cy="12"
          r="3"
          fill="#222222"
          stroke="#000000"
          strokeWidth="0.4"
        >
          <animate
            attributeName="r"
            values="3;3.2;3"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill"
            values="#222222;#2A2A2A;#222222"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Inner lens with zoom animation */}
        <circle cx="10" cy="12" r="2" fill="#000000">
          <animate
            attributeName="r"
            values="2;2.2;2"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Lens reflection */}
        <circle cx="9" cy="11" r="0.7" fill="#FFFFFF" opacity="0.4">
          <animate
            attributeName="opacity"
            values="0.4;0.6;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Camera flash/capture effect */}
        <circle cx="10" cy="12" r="2.5" fill="#FFFFFF" opacity="0">
          <animate
            attributeName="opacity"
            values="0;0.5;0"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="2.5;3.5;2.5"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Recording indicator - red dot with pulse */}
        <circle cx="16" cy="8.5" r="0.5" fill="#FF3333">
          <animate
            attributeName="opacity"
            values="1;0.3;1"
            dur="0.8s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="0.5;0.6;0.5"
            dur="0.8s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Recording waves - animated concentric circles */}
        <circle
          cx="16"
          cy="8.5"
          r="0.8"
          fill="none"
          stroke="#FF3333"
          strokeWidth="0.2"
          opacity="0.7"
        >
          <animate
            attributeName="r"
            values="0.8;1.2;0.8"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.7;0;0.7"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>

        <circle
          cx="16"
          cy="8.5"
          r="1"
          fill="none"
          stroke="#FF3333"
          strokeWidth="0.2"
          opacity="0.5"
        >
          <animate
            attributeName="r"
            values="1;1.5;1"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="opacity"
            values="0.5;0;0.5"
            dur="1.5s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </circle>

        {/* Camera side detail */}
        <rect x="17" y="10" width="1" height="4" rx="0.3" fill="#1A1A1A">
          <animate
            attributeName="fill"
            values="#1A1A1A;#252525;#1A1A1A"
            dur="3s"
            repeatCount="indefinite"
          />
        </rect>
      </g>
    </svg>
  );
};

export const PlantHouseIcon: React.FC<{ className?: string }> = ({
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
      {/* House outline with gradient and subtle animation */}
      <path
        d="M4 12L12 5L20 12V21H4V12Z"
        fill="url(#houseGradient)"
        stroke="#2E7D32"
        strokeWidth="0.8"
      >
        <animate
          attributeName="stroke"
          values="#2E7D32;#43A047;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke-width"
          values="0.8;1;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Plant stem */}
      <path d="M12 20V14" stroke="#4CAF50" strokeWidth="1" fill="none">
        <animate
          attributeName="stroke"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </path>

      {/* Left leaf with animation */}
      <path
        d="M12 14C10 14 8 12 9 10C11 11 12 12 12 14Z"
        fill="#66BB6A"
        stroke="#4CAF50"
        strokeWidth="0.3"
      >
        <animate
          attributeName="d"
          values="M12 14C10 14 8 12 9 10C11 11 12 12 12 14Z;
                  M12 14C9.5 14 7.5 11.5 8.5 9.5C10.5 10.5 12 12 12 14Z;
                  M12 14C10 14 8 12 9 10C11 11 12 12 12 14Z"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </path>

      {/* Right leaf with animation */}
      <path
        d="M12 14C14 14 16 12 15 10C13 11 12 12 12 14Z"
        fill="#66BB6A"
        stroke="#4CAF50"
        strokeWidth="0.3"
      >
        <animate
          attributeName="d"
          values="M12 14C14 14 16 12 15 10C13 11 12 12 12 14Z;
                  M12 14C14.5 14 16.5 11.5 15.5 9.5C13.5 10.5 12 12 12 14Z;
                  M12 14C14 14 16 12 15 10C13 11 12 12 12 14Z"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </path>

      {/* Leaf vein details - left */}
      <path
        d="M10.5 12C10 12.5 10.5 13 12 14"
        fill="none"
        stroke="#4CAF50"
        strokeWidth="0.2"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.8;0.5"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Leaf vein details - right */}
      <path
        d="M13.5 12C14 12.5 13.5 13 12 14"
        fill="none"
        stroke="#4CAF50"
        strokeWidth="0.2"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.8;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </path>

      {/* Sparkle effects */}
      <circle cx="10" cy="11" r="0.3" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </circle>
      <circle cx="14" cy="11" r="0.3" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </circle>
      <circle cx="12" cy="9.5" r="0.25" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>

      {/* Subtle light rays */}
      <path
        d="M8 9L12 12L16 9"
        stroke="#FFF59D"
        strokeWidth="0.3"
        opacity="0.5"
        fill="none"
      >
        <animate
          attributeName="opacity"
          values="0.3;0.6;0.3"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Growth indicator particles */}
      <circle cx="12" cy="16" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="16;14;16"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="11" cy="15" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="15;13;15"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </circle>
      <circle cx="13" cy="15" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="15;13;15"
          dur="2.3s"
          repeatCount="indefinite"
          begin="0.7s"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2.3s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </circle>

      {/* House gradient definition */}
      <defs>
        <linearGradient
          id="houseGradient"
          x1="4"
          y1="5"
          x2="20"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#E8F5E9">
            <animate
              attributeName="stop-color"
              values="#E8F5E9;#C8E6C9;#E8F5E9"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#A5D6A7">
            <animate
              attributeName="stop-color"
              values="#A5D6A7;#81C784;#A5D6A7"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const PlotIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main rounded square background with pulsing animation */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="3"
        fill="#8BC34A"
        stroke="#558B2F"
        strokeWidth="0.8"
      >
        <animate
          attributeName="fill"
          values="#8BC34A;#9CCC65;#8BC34A"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke-width"
          values="0.8;1.2;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Inner lighter square with breathing effect */}
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="2"
        fill="#AED581"
        stroke="#558B2F"
        strokeWidth="0.5"
        strokeDasharray="1,1"
        opacity="0.7"
      >
        <animate
          attributeName="fill"
          values="#AED581;#C5E1A5;#AED581"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.7;0.9;0.7"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Horizontal divider with flowing animation */}
      <line
        x1="3"
        y1="12"
        x2="21"
        y2="12"
        stroke="#558B2F"
        strokeWidth="0.5"
        strokeDasharray="1,1"
      >
        <animate
          attributeName="stroke-dasharray"
          values="1,1;1.5,0.5;1,1"
          dur="5s"
          repeatCount="indefinite"
        />
      </line>

      {/* Vertical divider with flowing animation */}
      <line
        x1="12"
        y1="3"
        x2="12"
        y2="21"
        stroke="#558B2F"
        strokeWidth="0.5"
        strokeDasharray="1,1"
      >
        <animate
          attributeName="stroke-dasharray"
          values="1,1;1.5,0.5;1,1"
          dur="5s"
          repeatCount="indefinite"
        />
      </line>

      {/* Top-left plot - with crops and color transition */}
      <rect
        x="4"
        y="4"
        width="7"
        height="7"
        rx="1"
        fill="#7CB342"
        opacity="0.8"
      >
        <animate
          attributeName="fill"
          values="#7CB342;#8BC34A;#7CB342"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.8;1;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Top-left plot crops - with enhanced growth animation */}
      <g>
        {/* First row of crops */}
        <rect x="5" y="5" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
          />
        </rect>
        <rect x="7.5" y="5" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </rect>
        <rect x="10" y="5" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.6s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.6s"
          />
        </rect>

        {/* Second row of crops */}
        <rect x="5" y="8" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.2s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.2s"
          />
        </rect>
        <rect x="7.5" y="8" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </rect>
        <rect x="10" y="8" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.8s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.8s"
          />
        </rect>
      </g>

      {/* Top-right plot - with water ripple effect */}
      <rect
        x="13"
        y="4"
        width="7"
        height="7"
        rx="1"
        fill="#7CB342"
        opacity="0.8"
      >
        <animate
          attributeName="fill"
          values="#7CB342;#8BC34A;#7CB342"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </rect>

      {/* Water ripple effect in top-right plot */}
      <circle
        cx="16.5"
        cy="7.5"
        r="0.5"
        fill="none"
        stroke="#81C784"
        strokeWidth="0.3"
        opacity="0.7"
      >
        <animate
          attributeName="r"
          values="0.5;2.5;0.5"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.7;0;0.7"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>
      <circle
        cx="16.5"
        cy="7.5"
        r="0.8"
        fill="none"
        stroke="#81C784"
        strokeWidth="0.2"
        opacity="0.5"
      >
        <animate
          attributeName="r"
          values="0.8;3;0.8"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="opacity"
          values="0.5;0;0.5"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </circle>

      {/* Bottom-left plot - with soil preparation animation */}
      <rect
        x="4"
        y="13"
        width="7"
        height="7"
        rx="1"
        fill="#7CB342"
        opacity="0.8"
      >
        <animate
          attributeName="fill"
          values="#7CB342;#8BC34A;#7CB342"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </rect>

      {/* Soil preparation lines */}
      <line
        x1="5"
        y1="14.5"
        x2="10"
        y2="14.5"
        stroke="#33691E"
        strokeWidth="0.5"
        opacity="0.8"
      >
        <animate
          attributeName="y1"
          values="14.5;15;14.5"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y2"
          values="14.5;15;14.5"
          dur="4s"
          repeatCount="indefinite"
        />
      </line>
      <line
        x1="5"
        y1="16.5"
        x2="10"
        y2="16.5"
        stroke="#33691E"
        strokeWidth="0.5"
        opacity="0.8"
      >
        <animate
          attributeName="y1"
          values="16.5;17;16.5"
          dur="4s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="y2"
          values="16.5;17;16.5"
          dur="4s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </line>
      <line
        x1="5"
        y1="18.5"
        x2="10"
        y2="18.5"
        stroke="#33691E"
        strokeWidth="0.5"
        opacity="0.8"
      >
        <animate
          attributeName="y1"
          values="18.5;19;18.5"
          dur="4s"
          repeatCount="indefinite"
          begin="1s"
        />
        <animate
          attributeName="y2"
          values="18.5;19;18.5"
          dur="4s"
          repeatCount="indefinite"
          begin="1s"
        />
      </line>

      {/* Bottom-right plot - with crops and enhanced animation */}
      <rect
        x="13"
        y="13"
        width="7"
        height="7"
        rx="1"
        fill="#7CB342"
        opacity="0.8"
      >
        <animate
          attributeName="fill"
          values="#7CB342;#8BC34A;#7CB342"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
        <animate
          attributeName="opacity"
          values="0.8;1;0.8"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
      </rect>

      {/* Bottom-right plot crops - with enhanced growth animation */}
      <g>
        {/* First row of crops */}
        <rect x="14" y="14" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.1s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.1s"
          />
        </rect>
        <rect x="16.5" y="14" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.4s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.4s"
          />
        </rect>
        <rect x="19" y="14" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.7s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.7s"
          />
        </rect>

        {/* Second row of crops */}
        <rect x="14" y="17" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </rect>
        <rect x="16.5" y="17" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.6s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.6s"
          />
        </rect>
        <rect x="19" y="17" width="0.8" height="2" fill="#33691E">
          <animate
            attributeName="height"
            values="1.5;2.5;1.5"
            dur="2s"
            repeatCount="indefinite"
            begin="0.9s"
          />
          <animate
            attributeName="fill"
            values="#33691E;#558B2F;#33691E"
            dur="2s"
            repeatCount="indefinite"
            begin="0.9s"
          />
        </rect>
      </g>

      {/* Sparkle effects */}
      <circle cx="7.5" cy="6" r="0.2" fill="#DCEDC8" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
        <animate
          attributeName="r"
          values="0.1;0.3;0.1"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>
      <circle cx="16.5" cy="15" r="0.2" fill="#DCEDC8" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="0.8s"
        />
        <animate
          attributeName="r"
          values="0.1;0.3;0.1"
          dur="2s"
          repeatCount="indefinite"
          begin="0.8s"
        />
      </circle>
      <circle cx="10" cy="9" r="0.2" fill="#DCEDC8" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="0.4s"
        />
        <animate
          attributeName="r"
          values="0.1;0.3;0.1"
          dur="2s"
          repeatCount="indefinite"
          begin="0.4s"
        />
      </circle>
      <circle cx="19" cy="18" r="0.2" fill="#DCEDC8" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="1.6s"
        />
        <animate
          attributeName="r"
          values="0.1;0.3;0.1"
          dur="2s"
          repeatCount="indefinite"
          begin="1.6s"
        />
      </circle>
    </svg>
  );
};

export const ZoneIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main dome/greenhouse container */}
      <path
        d="M4 14C4 10 8 6 12 6C16 6 20 10 20 14V19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19V14Z"
        fill="url(#zoneGradient)"
        stroke="#2E7D32"
        strokeWidth="0.8"
      >
        <animate
          attributeName="stroke"
          values="#2E7D32;#43A047;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke-width"
          values="0.8;1.2;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Dome top highlight */}
      <path
        d="M4.5 14C4.5 10.5 8 7 12 7C16 7 19.5 10.5 19.5 14"
        fill="none"
        stroke="#81C784"
        strokeWidth="0.4"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.9;0.5"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Base/platform */}
      <rect x="3" y="19" width="18" height="1.5" rx="0.5" fill="#8D6E63">
        <animate
          attributeName="fill"
          values="#8D6E63;#A1887F;#8D6E63"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Left plant */}
      <g>
        {/* Stem */}
        <path d="M8 19V15" stroke="#4CAF50" strokeWidth="0.8" fill="none">
          <animate
            attributeName="stroke"
            values="#4CAF50;#66BB6A;#4CAF50"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </path>

        {/* Leaves */}
        <path
          d="M8 15C6.5 15 5.5 13.5 6 12C7 13 8 14 8 15Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M8 15C6.5 15 5.5 13.5 6 12C7 13 8 14 8 15Z;
                    M8 15C6 15 5 13 5.5 11.5C6.5 12.5 8 14 8 15Z;
                    M8 15C6.5 15 5.5 13.5 6 12C7 13 8 14 8 15Z"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </path>

        <path
          d="M8 15C9.5 15 10.5 13.5 10 12C9 13 8 14 8 15Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M8 15C9.5 15 10.5 13.5 10 12C9 13 8 14 8 15Z;
                    M8 15C10 15 11 13 10.5 11.5C9.5 12.5 8 14 8 15Z;
                    M8 15C9.5 15 10.5 13.5 10 12C9 13 8 14 8 15Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </path>
      </g>

      {/* Right plant */}
      <g>
        {/* Stem */}
        <path d="M16 19V15" stroke="#4CAF50" strokeWidth="0.8" fill="none">
          <animate
            attributeName="stroke"
            values="#4CAF50;#66BB6A;#4CAF50"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.7s"
          />
        </path>

        {/* Leaves */}
        <path
          d="M16 15C14.5 15 13.5 13.5 14 12C15 13 16 14 16 15Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M16 15C14.5 15 13.5 13.5 14 12C15 13 16 14 16 15Z;
                    M16 15C14 15 13 13 13.5 11.5C14.5 12.5 16 14 16 15Z;
                    M16 15C14.5 15 13.5 13.5 14 12C15 13 16 14 16 15Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </path>

        <path
          d="M16 15C17.5 15 18.5 13.5 18 12C17 13 16 14 16 15Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M16 15C17.5 15 18.5 13.5 18 12C17 13 16 14 16 15Z;
                    M16 15C18 15 19 13 18.5 11.5C17.5 12.5 16 14 16 15Z;
                    M16 15C17.5 15 18.5 13.5 18 12C17 13 16 14 16 15Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.8s"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.8s"
          />
        </path>
      </g>

      {/* Middle plant - taller */}
      <g>
        {/* Stem */}
        <path d="M12 19V13" stroke="#4CAF50" strokeWidth="0.8" fill="none">
          <animate
            attributeName="stroke"
            values="#4CAF50;#66BB6A;#4CAF50"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.4s"
          />
        </path>

        {/* Leaves */}
        <path
          d="M12 13C10.5 13 9 11 10 9.5C11 10.5 12 12 12 13Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M12 13C10.5 13 9 11 10 9.5C11 10.5 12 12 12 13Z;
                    M12 13C10 13 8.5 10.5 9.5 9C10.5 10 12 12 12 13Z;
                    M12 13C10.5 13 9 11 10 9.5C11 10.5 12 12 12 13Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.2s"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.2s"
          />
        </path>

        <path
          d="M12 13C13.5 13 15 11 14 9.5C13 10.5 12 12 12 13Z"
          fill="#66BB6A"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M12 13C13.5 13 15 11 14 9.5C13 10.5 12 12 12 13Z;
                    M12 13C14 13 15.5 10.5 14.5 9C13.5 10 12 12 12 13Z;
                    M12 13C13.5 13 15 11 14 9.5C13 10.5 12 12 12 13Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.6s"
          />
          <animate
            attributeName="fill"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.6s"
          />
        </path>
      </g>

      {/* Sparkle effects */}
      <circle cx="8" cy="13" r="0.25" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
        <animate
          attributeName="r"
          values="0.2;0.3;0.2"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </circle>
      <circle cx="16" cy="13" r="0.25" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.7s"
        />
        <animate
          attributeName="r"
          values="0.2;0.3;0.2"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </circle>
      <circle cx="12" cy="10" r="0.25" fill="#FFEB3B">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="1.2s"
        />
        <animate
          attributeName="r"
          values="0.2;0.3;0.2"
          dur="1.5s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>

      {/* Light beams */}
      <path
        d="M7 10L9 12"
        stroke="#FFF59D"
        strokeWidth="0.3"
        opacity="0.5"
        fill="none"
      >
        <animate
          attributeName="opacity"
          values="0.3;0.7;0.3"
          dur="2s"
          repeatCount="indefinite"
          begin="0.1s"
        />
      </path>
      <path
        d="M17 10L15 12"
        stroke="#FFF59D"
        strokeWidth="0.3"
        opacity="0.5"
        fill="none"
      >
        <animate
          attributeName="opacity"
          values="0.3;0.7;0.3"
          dur="2s"
          repeatCount="indefinite"
          begin="0.6s"
        />
      </path>
      <path
        d="M12 8L12 10"
        stroke="#FFF59D"
        strokeWidth="0.3"
        opacity="0.5"
        fill="none"
      >
        <animate
          attributeName="opacity"
          values="0.3;0.7;0.3"
          dur="2s"
          repeatCount="indefinite"
          begin="1.1s"
        />
      </path>

      {/* Growth indicator particles */}
      <circle cx="8" cy="16" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="16;14;16"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="16" cy="16" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="16;14;16"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </circle>
      <circle cx="12" cy="14" r="0.2" fill="#A5D6A7">
        <animate
          attributeName="cy"
          values="14;12;14"
          dur="2.3s"
          repeatCount="indefinite"
          begin="0.8s"
        />
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="2.3s"
          repeatCount="indefinite"
          begin="0.8s"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="zoneGradient"
          x1="4"
          y1="6"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#E8F5E9" opacity="0.8">
            <animate
              attributeName="stop-color"
              values="#E8F5E9;#C8E6C9;#E8F5E9"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#A5D6A7" opacity="0.9">
            <animate
              attributeName="stop-color"
              values="#A5D6A7;#81C784;#A5D6A7"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const AlarmIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Bell body with gradient fill */}
      <path
        d="M12 3C15.5 3 18 5.5 18 9V14.5L20 16.5V18H4V16.5L6 14.5V9C6 5.5 8.5 3 12 3Z"
        fill="url(#bellGradient)"
        stroke="#424242"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke"
          values="#424242;#616161;#424242"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Bell bottom */}
      <path
        d="M11 19C11 20.1 11.9 21 13 21C14.1 21 15 20.1 15 19H11Z"
        fill="#757575"
        stroke="#424242"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#757575;#9E9E9E;#757575"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Bell top ring */}
      <path
        d="M12 3C12.5 3 13 3.5 13 4C13 4.5 12.5 5 12 5C11.5 5 11 4.5 11 4C11 3.5 11.5 3 12 3Z"
        fill="#9E9E9E"
        stroke="#424242"
        strokeWidth="0.3"
      >
        <animate
          attributeName="fill"
          values="#9E9E9E;#BDBDBD;#9E9E9E"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Warning triangle */}
      <path
        d="M16 7L19 12L13 12L16 7Z"
        fill="url(#warningGradient)"
        stroke="#D32F2F"
        strokeWidth="0.5"
      >
        <animate
          attributeName="stroke"
          values="#D32F2F;#F44336;#D32F2F"
          dur="1s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke-width"
          values="0.5;0.8;0.5"
          dur="1s"
          repeatCount="indefinite"
        />
      </path>

      {/* Exclamation mark */}
      <path
        d="M16 8.5V10"
        stroke="#FFFFFF"
        strokeWidth="0.8"
        strokeLinecap="round"
      >
        <animate
          attributeName="stroke-width"
          values="0.8;1.2;0.8"
          dur="1s"
          repeatCount="indefinite"
        />
      </path>
      <circle cx="16" cy="11" r="0.4" fill="#FFFFFF">
        <animate
          attributeName="r"
          values="0.4;0.5;0.4"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Sound waves */}
      <path
        d="M4 10C2.5 10 1.5 11 1.5 12.5"
        fill="none"
        stroke="#9E9E9E"
        strokeWidth="0.5"
        opacity="0"
      >
        <animate
          attributeName="opacity"
          values="0;0.8;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0s"
        />
      </path>
      <path
        d="M20 10C21.5 10 22.5 11 22.5 12.5"
        fill="none"
        stroke="#9E9E9E"
        strokeWidth="0.5"
        opacity="0"
      >
        <animate
          attributeName="opacity"
          values="0;0.8;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </path>

      {/* Bell shake animation */}
      <animateTransform
        attributeName="transform"
        attributeType="XML"
        type="rotate"
        values="-3 12 12; 3 12 12; -3 12 12"
        dur="0.5s"
        repeatCount="indefinite"
        begin="0s"
      />

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="bellGradient"
          x1="4"
          y1="3"
          x2="20"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FFC107">
            <animate
              attributeName="stop-color"
              values="#FFC107;#FFD54F;#FFC107"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#FFA000">
            <animate
              attributeName="stop-color"
              values="#FFA000;#FFB300;#FFA000"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="warningGradient"
          x1="13"
          y1="7"
          x2="19"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#F44336">
            <animate
              attributeName="stop-color"
              values="#F44336;#EF5350;#F44336"
              dur="1s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#D32F2F">
            <animate
              attributeName="stop-color"
              values="#D32F2F;#E53935;#D32F2F"
              dur="1s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const OverdueTaskIcon: React.FC<{ className?: string }> = ({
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
      {/* Stopwatch body with gradient */}
      <circle
        cx="12"
        cy="13"
        r="7"
        fill="url(#stopwatchGradient)"
        stroke="#424242"
        strokeWidth="1"
      >
        <animate
          attributeName="stroke-width"
          values="1;1.3;1"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Stopwatch top button */}
      <circle
        cx="12"
        cy="5"
        r="1.2"
        fill="#757575"
        stroke="#424242"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#757575;#9E9E9E;#757575"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Stopwatch top connectors */}
      <path d="M10 6L9 8" stroke="#616161" strokeWidth="0.8" fill="none" />
      <path d="M14 6L15 8" stroke="#616161" strokeWidth="0.8" fill="none" />

      {/* Clock face */}
      <circle
        cx="12"
        cy="13"
        r="5.5"
        fill="#EEEEEE"
        stroke="#BDBDBD"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#EEEEEE;#F5F5F5;#EEEEEE"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Clock markings */}
      <line x1="12" y1="9" x2="12" y2="10" stroke="#616161" strokeWidth="0.5" />
      <line
        x1="12"
        y1="16"
        x2="12"
        y2="17"
        stroke="#616161"
        strokeWidth="0.5"
      />
      <line x1="8" y1="13" x2="9" y2="13" stroke="#616161" strokeWidth="0.5" />
      <line
        x1="15"
        y1="13"
        x2="16"
        y2="13"
        stroke="#616161"
        strokeWidth="0.5"
      />

      {/* Clock hands with animation */}
      <line
        x1="12"
        y1="13"
        x2="12"
        y2="9.5"
        stroke="#F44336"
        strokeWidth="0.8"
        strokeLinecap="round"
      >
        <animateTransform
          attributeName="transform"
          attributeType="XML"
          type="rotate"
          from="0 12 13"
          to="360 12 13"
          dur="6s"
          repeatCount="indefinite"
        />
      </line>
      <line
        x1="12"
        y1="13"
        x2="15"
        y2="13"
        stroke="#3F51B5"
        strokeWidth="0.8"
        strokeLinecap="round"
      >
        <animateTransform
          attributeName="transform"
          attributeType="XML"
          type="rotate"
          from="0 12 13"
          to="360 12 13"
          dur="60s"
          repeatCount="indefinite"
        />
      </line>

      {/* Center dot */}
      <circle cx="12" cy="13" r="0.8" fill="#424242">
        <animate
          attributeName="fill"
          values="#424242;#616161;#424242"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Warning triangle */}
      <path
        d="M18 7L21 12L15 12L18 7Z"
        fill="url(#warningGradient)"
        stroke="#D32F2F"
        strokeWidth="0.5"
      >
        <animate
          attributeName="stroke"
          values="#D32F2F;#F44336;#D32F2F"
          dur="1s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke-width"
          values="0.5;0.8;0.5"
          dur="1s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.9;1;0.9"
          dur="1s"
          repeatCount="indefinite"
        />
      </path>

      {/* Exclamation mark */}
      <path
        d="M18 8.5V10"
        stroke="#FFFFFF"
        strokeWidth="0.8"
        strokeLinecap="round"
      >
        <animate
          attributeName="stroke-width"
          values="0.8;1.2;0.8"
          dur="1s"
          repeatCount="indefinite"
        />
      </path>
      <circle cx="18" cy="11" r="0.4" fill="#FFFFFF">
        <animate
          attributeName="r"
          values="0.4;0.5;0.4"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Pulse effect around stopwatch */}
      <circle
        cx="12"
        cy="13"
        r="8"
        stroke="#FF9800"
        strokeWidth="0.5"
        fill="none"
        opacity="0"
      >
        <animate
          attributeName="r"
          values="7.5;9;7.5"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.7;0;0.7"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="stopwatchGradient"
          x1="5"
          y1="6"
          x2="19"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#90CAF9">
            <animate
              attributeName="stop-color"
              values="#90CAF9;#64B5F6;#90CAF9"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#42A5F5">
            <animate
              attributeName="stop-color"
              values="#42A5F5;#2196F3;#42A5F5"
              dur="3s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>

        <linearGradient
          id="warningGradient"
          x1="15"
          y1="7"
          x2="21"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF9800">
            <animate
              attributeName="stop-color"
              values="#FF9800;#FFA726;#FF9800"
              dur="1s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#F57C00">
            <animate
              attributeName="stop-color"
              values="#F57C00;#EF6C00;#F57C00"
              dur="1s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const FarmUtilizationIcon: React.FC<{ className?: string }> = ({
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
      {/* Monitor base */}
      <rect
        x="5"
        y="18"
        width="14"
        height="2"
        rx="1"
        fill="url(#baseGradient)"
        stroke="#424242"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#78909C;#90A4AE;#78909C"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Monitor stand */}
      <path
        d="M10 18H14V20H10V18Z"
        fill="#546E7A"
        stroke="#424242"
        strokeWidth="0.3"
      >
        <animate
          attributeName="fill"
          values="#546E7A;#607D8B;#546E7A"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      {/* Monitor screen frame */}
      <rect
        x="3"
        y="5"
        width="18"
        height="13"
        rx="1"
        fill="#37474F"
        stroke="#263238"
        strokeWidth="0.8"
      >
        <animate
          attributeName="stroke-width"
          values="0.8;1;0.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Monitor screen */}
      <rect
        x="4"
        y="6"
        width="16"
        height="11"
        rx="0.5"
        fill="url(#screenGradient)"
      >
        <animate
          attributeName="fill"
          values="url(#screenGradient);url(#screenGradient2);url(#screenGradient)"
          dur="5s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Data visualization elements */}

      {/* Bar chart */}
      <rect x="6" y="12" width="2" height="3" rx="0.2" fill="#4CAF50">
        <animate
          attributeName="height"
          values="3;4;3"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="fill"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      <rect x="9" y="10" width="2" height="5" rx="0.2" fill="#2196F3">
        <animate
          attributeName="height"
          values="5;6;5"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
        <animate
          attributeName="fill"
          values="#2196F3;#42A5F5;#2196F3"
          dur="2.5s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </rect>

      <rect x="12" y="8" width="2" height="7" rx="0.2" fill="#FFC107">
        <animate
          attributeName="height"
          values="7;8;7"
          dur="3s"
          repeatCount="indefinite"
          begin="0.6s"
        />
        <animate
          attributeName="fill"
          values="#FFC107;#FFCA28;#FFC107"
          dur="3s"
          repeatCount="indefinite"
          begin="0.6s"
        />
      </rect>

      <rect x="15" y="9" width="2" height="6" rx="0.2" fill="#F44336">
        <animate
          attributeName="height"
          values="6;7;6"
          dur="2.8s"
          repeatCount="indefinite"
          begin="0.9s"
        />
        <animate
          attributeName="fill"
          values="#F44336;#EF5350;#F44336"
          dur="2.8s"
          repeatCount="indefinite"
          begin="0.9s"
        />
      </rect>

      {/* Line chart */}
      <path
        d="M6 9L8 7.5L10 8L12 6.5L14 7L16 6L18 7"
        fill="none"
        stroke="#4DB6AC"
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <animate
          attributeName="d"
          values="M6 9L8 7.5L10 8L12 6.5L14 7L16 6L18 7;
                  M6 8.5L8 8L10 7.5L12 7L14 6.5L16 7L18 6.5;
                  M6 9L8 7.5L10 8L12 6.5L14 7L16 6L18 7"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke"
          values="#4DB6AC;#26A69A;#4DB6AC"
          dur="4s"
          repeatCount="indefinite"
        />
      </path>

      {/* Data points */}
      <circle cx="6" cy="9" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="9;8.5;9"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      <circle cx="8" cy="7.5" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="7.5;8;7.5"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </circle>

      <circle cx="10" cy="8" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="8;7.5;8"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="0.6s"
        />
      </circle>

      <circle cx="12" cy="6.5" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="6.5;7;6.5"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="0.9s"
        />
      </circle>

      <circle cx="14" cy="7" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="7;6.5;7"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>

      <circle cx="16" cy="6" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="6;7;6"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="1.5s"
        />
      </circle>

      <circle cx="18" cy="7" r="0.5" fill="#B2DFDB">
        <animate
          attributeName="cy"
          values="7;6.5;7"
          dur="4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="2s"
          repeatCount="indefinite"
          begin="1.8s"
        />
      </circle>

      {/* Plant icon in screen */}
      <path
        d="M7 13.5C6 12.5 6 11 7 10C8 11 8 12.5 7 13.5Z"
        fill="#81C784"
        opacity="0.7"
        transform="scale(0.6) translate(10, 5)"
      >
        <animate
          attributeName="fill"
          values="#81C784;#A5D6A7;#81C784"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      <path
        d="M7 13.5C8 12.5 8 11 7 10C6 11 6 12.5 7 13.5Z"
        fill="#81C784"
        opacity="0.7"
        transform="scale(0.6) translate(10, 5)"
      >
        <animate
          attributeName="fill"
          values="#81C784;#A5D6A7;#81C784"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </path>

      <line
        x1="10"
        y1="10"
        x2="10"
        y2="13"
        stroke="#558B2F"
        strokeWidth="0.5"
        opacity="0.7"
        transform="scale(0.6) translate(10, 5)"
      />

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="baseGradient"
          x1="5"
          y1="18"
          x2="19"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#78909C" />
          <stop offset="1" stopColor="#546E7A" />
        </linearGradient>

        <linearGradient
          id="screenGradient"
          x1="4"
          y1="6"
          x2="20"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#E8F5E9" />
          <stop offset="1" stopColor="#C8E6C9" />
        </linearGradient>

        <linearGradient
          id="screenGradient2"
          x1="4"
          y1="6"
          x2="20"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#E0F7FA" />
          <stop offset="1" stopColor="#B2EBF2" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const DeviceIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Device body */}
      <rect
        x="3"
        y="4"
        width="18"
        height="14"
        rx="2"
        fill="url(#deviceGradient)"
        stroke="#455A64"
        strokeWidth="0.8"
      >
        <animate
          attributeName="stroke-width"
          values="0.8;1.2;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Screen */}
      <rect
        x="4"
        y="5"
        width="16"
        height="8"
        rx="1"
        fill="#263238"
        stroke="#455A64"
        strokeWidth="0.3"
      >
        <animate
          attributeName="fill"
          values="#263238;#37474F;#263238"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Clip path for screen content */}
      <clipPath id="screenClip">
        <rect x="4" y="5" width="16" height="8" rx="1" />
      </clipPath>

      {/* Grid lines */}
      <g clipPath="url(#screenClip)">
        <line
          x1="4"
          y1="7"
          x2="20"
          y2="7"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />
        <line
          x1="4"
          y1="9"
          x2="20"
          y2="9"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />
        <line
          x1="4"
          y1="11"
          x2="20"
          y2="11"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />

        <line
          x1="8"
          y1="5"
          x2="8"
          y2="13"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />
        <line
          x1="12"
          y1="5"
          x2="12"
          y2="13"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />
        <line
          x1="16"
          y1="5"
          x2="16"
          y2="13"
          stroke="#546E7A"
          strokeWidth="0.2"
          strokeDasharray="0.5,0.5"
          opacity="0.5"
        />

        {/* Wave pattern on screen - now clipped to screen area */}
        <path
          d="M4 9C5 9 5.5 7 6.5 7C7.5 7 8 9 9 9C10 9 10.5 7 11.5 7C12.5 7 13 9 14 9C15 9 15.5 7 16.5 7C17.5 7 18 9 19 9C20 9 20 9 20 9"
          fill="none"
          stroke="#29B6F6"
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <animate
            attributeName="d"
            values="M4 9C5 9 5.5 7 6.5 7C7.5 7 8 9 9 9C10 9 10.5 7 11.5 7C12.5 7 13 9 14 9C15 9 15.5 7 16.5 7C17.5 7 18 9 19 9C20 9 20 9 20 9;
                    M4 9C5 9 5.5 11 6.5 11C7.5 11 8 9 9 9C10 9 10.5 11 11.5 11C12.5 11 13 9 14 9C15 9 15.5 11 16.5 11C17.5 11 18 9 19 9C20 9 20 9 20 9;
                    M4 9C5 9 5.5 7 6.5 7C7.5 7 8 9 9 9C10 9 10.5 7 11.5 7C12.5 7 13 9 14 9C15 9 15.5 7 16.5 7C17.5 7 18 9 19 9C20 9 20 9 20 9"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke"
            values="#29B6F6;#4FC3F7;#29B6F6"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>

        {/* Secondary wave pattern - also clipped */}
        <path
          d="M4 9C5 9 5.5 8 6.5 8C7.5 8 8 10 9 10C10 10 10.5 8 11.5 8C12.5 8 13 10 14 10C15 10 15.5 8 16.5 8C17.5 8 18 10 19 10C20 10 20 10 20 10"
          fill="none"
          stroke="#00E676"
          strokeWidth="0.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        >
          <animate
            attributeName="d"
            values="M4 9C5 9 5.5 8 6.5 8C7.5 8 8 10 9 10C10 10 10.5 8 11.5 8C12.5 8 13 10 14 10C15 10 15.5 8 16.5 8C17.5 8 18 10 19 10C20 10 20 10 20 10;
                    M4 9C5 9 5.5 10 6.5 10C7.5 10 8 8 9 8C10 8 10.5 10 11.5 10C12.5 10 13 8 14 8C15 8 15.5 10 16.5 10C17.5 10 18 8 19 8C20 8 20 8 20 8;
                    M4 9C5 9 5.5 8 6.5 8C7.5 8 8 10 9 10C10 10 10.5 8 11.5 8C12.5 8 13 10 14 10C15 10 15.5 8 16.5 8C17.5 8 18 10 19 10C20 10 20 10 20 10"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="stroke"
            values="#00E676;#69F0AE;#00E676"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </path>
      </g>

      {/* Control buttons */}
      <rect x="5" y="15" width="3" height="1.5" rx="0.5" fill="#E0E0E0">
        <animate
          attributeName="fill"
          values="#E0E0E0;#EEEEEE;#E0E0E0"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>

      <rect x="10.5" y="15" width="3" height="1.5" rx="0.5" fill="#E0E0E0">
        <animate
          attributeName="fill"
          values="#E0E0E0;#EEEEEE;#E0E0E0"
          dur="2s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </rect>

      <rect x="16" y="15" width="3" height="1.5" rx="0.5" fill="#E0E0E0">
        <animate
          attributeName="fill"
          values="#E0E0E0;#EEEEEE;#E0E0E0"
          dur="2s"
          repeatCount="indefinite"
          begin="0.6s"
        />
      </rect>

      {/* Status indicator */}
      <circle cx="19" cy="6" r="0.5" fill="#4CAF50">
        <animate
          attributeName="fill"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="1.5s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="r"
          values="0.5;0.7;0.5"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="deviceGradient"
          x1="3"
          y1="4"
          x2="21"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#78909C">
            <animate
              attributeName="stop-color"
              values="#78909C;#90A4AE;#78909C"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#546E7A">
            <animate
              attributeName="stop-color"
              values="#546E7A;#607D8B;#546E7A"
              dur="4s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>
    </svg>
  );
};

export const NurseryIcon: React.FC<{ className?: string }> = ({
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
      {/* Container box */}
      <rect
        x="5"
        y="14"
        width="14"
        height="6"
        rx="1"
        fill="url(#containerGradient)"
        stroke="#5D4037"
        strokeWidth="0.8"
      >
        <animate
          attributeName="stroke"
          values="#5D4037;#795548;#5D4037"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Container top edge */}
      <rect
        x="4"
        y="13"
        width="16"
        height="1.5"
        rx="0.5"
        fill="#8D6E63"
        stroke="#5D4037"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#8D6E63;#A1887F;#8D6E63"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Soil in container */}
      <rect
        x="5.5"
        y="14.5"
        width="13"
        height="5"
        rx="0.5"
        fill="url(#soilGradient)"
      >
        <animate
          attributeName="fill"
          values="url(#soilGradient);url(#soilGradient2);url(#soilGradient)"
          dur="5s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Left seedling */}
      <g>
        {/* Stem */}
        <path d="M9 14.5V11" stroke="#66BB6A" strokeWidth="0.7" fill="none">
          <animate
            attributeName="stroke"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="d"
            values="M9 14.5V11;M9 14.5V10.8;M9 14.5V11"
            dur="4s"
            repeatCount="indefinite"
          />
        </path>

        {/* Left leaf */}
        <path
          d="M9 11.5C8 11.5 7 10 8 9C9 10 9 11 9 11.5Z"
          fill="#81C784"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M9 11.5C8 11.5 7 10 8 9C9 10 9 11 9 11.5Z;
                    M9 11.5C7.8 11.5 6.8 9.8 7.8 8.8C8.8 9.8 9 11 9 11.5Z;
                    M9 11.5C8 11.5 7 10 8 9C9 10 9 11 9 11.5Z"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </path>

        {/* Right leaf */}
        <path
          d="M9 11.5C10 11.5 11 10 10 9C9 10 9 11 9 11.5Z"
          fill="#81C784"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M9 11.5C10 11.5 11 10 10 9C9 10 9 11 9 11.5Z;
                    M9 11.5C10.2 11.5 11.2 9.8 10.2 8.8C9.2 9.8 9 11 9 11.5Z;
                    M9 11.5C10 11.5 11 10 10 9C9 10 9 11 9 11.5Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </path>

        {/* Growth particles */}
        <circle cx="9" cy="10" r="0.15" fill="#E8F5E9">
          <animate
            attributeName="cy"
            values="10;9;10"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1;0;1"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
      </g>

      {/* Right seedling */}
      <g>
        {/* Stem */}
        <path d="M15 14.5V10.5" stroke="#66BB6A" strokeWidth="0.7" fill="none">
          <animate
            attributeName="stroke"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2s"
            repeatCount="indefinite"
            begin="0.3s"
          />
          <animate
            attributeName="d"
            values="M15 14.5V10.5;M15 14.5V10.3;M15 14.5V10.5"
            dur="4s"
            repeatCount="indefinite"
            begin="0.3s"
          />
        </path>

        {/* Left leaf */}
        <path
          d="M15 11C14 11 13 9.5 14 8.5C15 9.5 15 10.5 15 11Z"
          fill="#81C784"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M15 11C14 11 13 9.5 14 8.5C15 9.5 15 10.5 15 11Z;
                    M15 11C13.8 11 12.8 9.3 13.8 8.3C14.8 9.3 15 10.5 15 11Z;
                    M15 11C14 11 13 9.5 14 8.5C15 9.5 15 10.5 15 11Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.2s"
          />
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.2s"
          />
        </path>

        {/* Right leaf */}
        <path
          d="M15 11C16 11 17 9.5 16 8.5C15 9.5 15 10.5 15 11Z"
          fill="#81C784"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="d"
            values="M15 11C16 11 17 9.5 16 8.5C15 9.5 15 10.5 15 11Z;
                    M15 11C16.2 11 17.2 9.3 16.2 8.3C15.2 9.3 15 10.5 15 11Z;
                    M15 11C16 11 17 9.5 16 8.5C15 9.5 15 10.5 15 11Z"
            dur="3s"
            repeatCount="indefinite"
            begin="0.7s"
          />
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="2.5s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </path>

        {/* Growth particles */}
        <circle cx="15" cy="9.5" r="0.15" fill="#E8F5E9">
          <animate
            attributeName="cy"
            values="9.5;8.5;9.5"
            dur="2.2s"
            repeatCount="indefinite"
            begin="0.4s"
          />
          <animate
            attributeName="opacity"
            values="1;0;1"
            dur="2.2s"
            repeatCount="indefinite"
            begin="0.4s"
          />
        </circle>
      </g>

      {/* Middle seedling (smaller) */}
      <g>
        {/* Stem */}
        <path d="M12 14.5V12" stroke="#66BB6A" strokeWidth="0.6" fill="none">
          <animate
            attributeName="stroke"
            values="#66BB6A;#81C784;#66BB6A"
            dur="2s"
            repeatCount="indefinite"
            begin="0.6s"
          />
          <animate
            attributeName="d"
            values="M12 14.5V12;M12 14.5V11.8;M12 14.5V12"
            dur="4s"
            repeatCount="indefinite"
            begin="0.6s"
          />
        </path>

        {/* Small leaves */}
        <circle
          cx="12"
          cy="12"
          r="0.8"
          fill="#A5D6A7"
          stroke="#4CAF50"
          strokeWidth="0.2"
        >
          <animate
            attributeName="r"
            values="0.8;0.9;0.8"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill"
            values="#A5D6A7;#C8E6C9;#A5D6A7"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Growth particles */}
        <circle cx="12" cy="11.5" r="0.1" fill="#E8F5E9">
          <animate
            attributeName="cy"
            values="11.5;11;11.5"
            dur="1.8s"
            repeatCount="indefinite"
            begin="0.8s"
          />
          <animate
            attributeName="opacity"
            values="1;0;1"
            dur="1.8s"
            repeatCount="indefinite"
            begin="0.8s"
          />
        </circle>
      </g>

      {/* Soil particles */}
      <circle cx="7" cy="16" r="0.2" fill="#8D6E63">
        <animate
          attributeName="cy"
          values="16;15.8;16"
          dur="2s"
          repeatCount="indefinite"
          begin="0.1s"
        />
      </circle>
      <circle cx="17" cy="16.5" r="0.2" fill="#8D6E63">
        <animate
          attributeName="cy"
          values="16.5;16.3;16.5"
          dur="2.2s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </circle>
      <circle cx="11" cy="17" r="0.2" fill="#8D6E63">
        <animate
          attributeName="cy"
          values="17;16.8;17"
          dur="1.8s"
          repeatCount="indefinite"
          begin="0.9s"
        />
      </circle>

      {/* Moisture effect */}
      <path
        d="M6 17.5C7 17.5 8 17.5 9 17.5"
        stroke="#90CAF9"
        strokeWidth="0.2"
        opacity="0.5"
        strokeDasharray="0.3,0.3"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.2;0.5"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>
      <path
        d="M14 18C15 18 16 18 17 18"
        stroke="#90CAF9"
        strokeWidth="0.2"
        opacity="0.5"
        strokeDasharray="0.3,0.3"
      >
        <animate
          attributeName="opacity"
          values="0.5;0.2;0.5"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </path>

      {/* Sparkle effects */}
      <circle cx="9" cy="10" r="0.2" fill="#FFEB3B" opacity="0">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </circle>
      <circle cx="15" cy="9" r="0.2" fill="#FFEB3B" opacity="0">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="1.5s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </circle>
      <circle cx="12" cy="11.5" r="0.15" fill="#FFEB3B" opacity="0">
        <animate
          attributeName="opacity"
          values="0;1;0"
          dur="2s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </circle>

      {/* Gradient definitions */}
      <defs>
        <linearGradient
          id="containerGradient"
          x1="5"
          y1="14"
          x2="19"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8D6E63" />
          <stop offset="1" stopColor="#6D4C41" />
        </linearGradient>

        <linearGradient
          id="soilGradient"
          x1="5.5"
          y1="14.5"
          x2="18.5"
          y2="19.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#795548" />
          <stop offset="1" stopColor="#5D4037" />
        </linearGradient>

        <linearGradient
          id="soilGradient2"
          x1="5.5"
          y1="14.5"
          x2="18.5"
          y2="19.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8D6E63" />
          <stop offset="1" stopColor="#6D4C41" />
        </linearGradient>
      </defs>
    </svg>
  );
};
