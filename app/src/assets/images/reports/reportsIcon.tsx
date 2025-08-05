import React from "react";

export const HarvestRevenueIcon: React.FC<{ className?: string }> = ({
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
      {/* Static Bar Graph */}
      <g transform="translate(4, 4)">
        {/* First Bar */}
        <rect x="0" y="11" width="3" height="6" rx="1" fill="#81C784" />

        {/* Second Bar */}
        <rect x="5" y="8" width="3" height="9" rx="1" fill="#66BB6A" />

        {/* Third Bar */}
        <rect x="10" y="5" width="3" height="12" rx="1" fill="#4CAF50" />

        {/* Fourth Bar */}
        <rect x="15" y="3" width="3" height="14" rx="1" fill="#2E7D32" />
      </g>

      {/* Animated Arrow Line */}
      <g transform="translate(0, -1)">
        <path
          d="M5 14L9 11L14 8L19 5"
          stroke="#4CAF50"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="2,2"
        >
          <animate
            attributeName="stroke-dashoffset"
            values="4;0"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>

        {/* Arrow Head */}
        <path d="M17 4l3 0l-1.5 2z" fill="#4CAF50">
          <animate
            attributeName="transform"
            attributeType="XML"
            type="translate"
            values="0,0; 1,-1; 0,0"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* Static Growth Points */}
      <circle cx="19" cy="4" r="1" fill="#4CAF50" />
      <circle cx="14" cy="7" r="1" fill="#4CAF50" />
    </svg>
  );
};

export const InventoryIcon: React.FC<{ className?: string }> = ({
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
      {/* Bottom Box with 3D effect */}
      <g transform="translate(4, 13)">
        <path d="M0 0h16v7h-16v-7z" fill="#90CAF9" rx="1">
          <animate
            attributeName="fill"
            values="#90CAF9;#BBDEFB;#90CAF9"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>
        {/* Side face */}
        <path d="M0 0l-1 1v7l1-1" fill="#64B5F6" />
        {/* Top face */}
        <path d="M0 0l-1 1h16l1-1" fill="#2196F3" />
        {/* Box detail line */}
        <path
          d="M1 3.5h14"
          stroke="#64B5F6"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
      </g>

      {/* Middle Box with 3D effect */}
      <g transform="translate(6, 8)">
        <path d="M0 0h12v6h-12v-6z" fill="#81C784" rx="1">
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="3s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </path>
        {/* Side face */}
        <path d="M0 0l-1 1v6l1-1" fill="#66BB6A" />
        {/* Top face */}
        <path d="M0 0l-1 1h12l1-1" fill="#4CAF50" />
        {/* Box detail line */}
        <path
          d="M1 3h10"
          stroke="#66BB6A"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
      </g>

      {/* Top Box with 3D effect */}
      <g transform="translate(8, 4)">
        <path d="M0 0h8v5h-8v-5z" fill="#FFB74D" rx="1">
          <animate
            attributeName="fill"
            values="#FFB74D;#FFCC80;#FFB74D"
            dur="3s"
            begin="1s"
            repeatCount="indefinite"
          />
        </path>
        {/* Side face */}
        <path d="M0 0l-1 1v5l1-1" fill="#FFA726" />
        {/* Top face */}
        <path d="M0 0l-1 1h8l1-1" fill="#FF9800" />
        {/* Box detail line */}
        <path
          d="M1 2.5h6"
          stroke="#FFA726"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
      </g>

      {/* Shine Effects */}
      <g>
        <circle cx="16" cy="16" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.6;0"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="12" cy="11" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.6;0"
            dur="2s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="8" cy="6" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.6;0"
            dur="2s"
            begin="1s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
};

export const SaleCostIcon: React.FC<{ className?: string }> = ({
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
      {/* Static Bar Graph */}
      <g transform="translate(4, 4)">
        {/* First Bar */}
        <rect x="0" y="11" width="3" height="6" rx="1" fill="#9575CD" />

        {/* Second Bar */}
        <rect x="5" y="8" width="3" height="9" rx="1" fill="#7E57C2" />

        {/* Third Bar */}
        <rect x="10" y="5" width="3" height="12" rx="1" fill="#673AB7" />

        {/* Fourth Bar */}
        <rect x="15" y="3" width="3" height="14" rx="1" fill="#5E35B1" />
      </g>

      {/* Animated Arrow Line */}
      <g transform="translate(0, -1)">
        <path
          d="M5 14L9 11L14 8L19 5"
          stroke="#673AB7"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="2,2"
        >
          <animate
            attributeName="stroke-dashoffset"
            values="4;0"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>

        {/* Improved Arrow Head */}
        <path d="M18.5 3.5l2.5 1.5l-2 2z" fill="#673AB7">
          <animate
            attributeName="transform"
            attributeType="XML"
            type="translate"
            values="0,0; 1,-1; 0,0"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* Shine Effects */}
      <g>
        <circle cx="19" cy="4" r="0.5" fill="#D1C4E9">
          <animate
            attributeName="r"
            values="0.5;0.8;0.5"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="14" cy="7" r="0.5" fill="#D1C4E9">
          <animate
            attributeName="r"
            values="0.5;0.8;0.5"
            dur="2s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
};

export const AvailableInventoryIcon: React.FC<{ className?: string }> = ({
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
      {/* Bottom Box with 3D effect */}
      <g transform="translate(4, 13)">
        <path d="M0 0h16v7h-16v-7z" fill="#90CAF9" rx="1">
          <animate
            attributeName="fill"
            values="#90CAF9;#BBDEFB;#90CAF9"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>
        {/* Side face */}
        <path d="M0 0l-1 1v7l1-1" fill="#64B5F6" />
        {/* Top face */}
        <path d="M0 0l-1 1h16l1-1" fill="#2196F3" />
        {/* Box detail line */}
        <path
          d="M1 3.5h14"
          stroke="#64B5F6"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
      </g>

      {/* Middle Box with 3D effect */}
      <g transform="translate(6, 8)">
        <path d="M0 0h12v6h-12v-6z" fill="#81C784" rx="1">
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="3s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </path>
        {/* Side face */}
        <path d="M0 0l-1 1v6l1-1" fill="#66BB6A" />
        {/* Top face */}
        <path d="M0 0l-1 1h12l1-1" fill="#4CAF50" />
        {/* Box detail line */}
        <path
          d="M1 3h10"
          stroke="#66BB6A"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
      </g>

      {/* Shine Effects */}
      <g>
        <circle cx="16" cy="16" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.6;0"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="12" cy="11" r="0.4" fill="#FFFFFF">
          <animate
            attributeName="opacity"
            values="0;0.6;0"
            dur="2s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
};
