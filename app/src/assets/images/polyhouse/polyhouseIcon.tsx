import React from "react";

export const AreaIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ruler with measurements inside */}
      <rect
        x="3"
        y="4"
        width="2.5"
        height="16"
        rx="0.5"
        fill="#607D8B"
        stroke="#455A64"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#607D8B;#78909C;#607D8B"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Ruler markings and measurements */}
      <line x1="3" y1="6" x2="5.5" y2="6" stroke="#455A64" strokeWidth="0.5" />
      <text x="3.7" y="6.8" fontSize="1px" fill="#FFFFFF">
        1
      </text>

      <line x1="3" y1="8" x2="5.5" y2="8" stroke="#455A64" strokeWidth="0.8" />
      <text x="3.7" y="8.8" fontSize="1px" fill="#FFFFFF">
        2
      </text>

      <line
        x1="3"
        y1="10"
        x2="5.5"
        y2="10"
        stroke="#455A64"
        strokeWidth="0.5"
      />
      <text x="3.7" y="10.8" fontSize="1px" fill="#FFFFFF">
        3
      </text>

      <line
        x1="3"
        y1="12"
        x2="5.5"
        y2="12"
        stroke="#455A64"
        strokeWidth="0.8"
      />
      <text x="3.7" y="12.8" fontSize="1px" fill="#FFFFFF">
        4
      </text>

      <line
        x1="3"
        y1="14"
        x2="5.5"
        y2="14"
        stroke="#455A64"
        strokeWidth="0.5"
      />
      <text x="3.7" y="14.8" fontSize="1px" fill="#FFFFFF">
        5
      </text>

      <line
        x1="3"
        y1="16"
        x2="5.5"
        y2="16"
        stroke="#455A64"
        strokeWidth="0.8"
      />
      <text x="3.7" y="16.8" fontSize="1px" fill="#FFFFFF">
        6
      </text>

      <line
        x1="3"
        y1="18"
        x2="5.5"
        y2="18"
        stroke="#455A64"
        strokeWidth="0.5"
      />
      <text x="3.7" y="18.8" fontSize="1px" fill="#FFFFFF">
        7
      </text>

      {/* Map/Area background with animation */}
      <rect
        x="7"
        y="4"
        width="14"
        height="16"
        rx="3"
        fill="#2196F3"
        stroke="#1976D2"
        strokeWidth="0.8"
      >
        <animate
          attributeName="fill"
          values="#2196F3;#42A5F5;#2196F3"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke"
          values="#1976D2;#1E88E5;#1976D2"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Map inner area with gradient effect */}
      <rect
        x="7.5"
        y="4.5"
        width="13"
        height="15"
        rx="2.5"
        fill="#E3F2FD"
        stroke="none"
      >
        <animate
          attributeName="fill"
          values="#E3F2FD;#BBDEFB;#E3F2FD"
          dur="5s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Map grid lines with animation */}
      <path
        d="M9.5 4.5V19.5M11.5 4.5V19.5M13.5 4.5V19.5M15.5 4.5V19.5M17.5 4.5V19.5M7.5 6.5H20.5M7.5 8.5H20.5M7.5 10.5H20.5M7.5 12.5H20.5M7.5 14.5H20.5M7.5 16.5H20.5M7.5 18.5H20.5"
        stroke="#90CAF9"
        strokeWidth="0.2"
        strokeDasharray="0.5,0.5"
        opacity="0.7"
      >
        <animate
          attributeName="opacity"
          values="0.7;0.9;0.7"
          dur="4s"
          repeatCount="indefinite"
        />
      </path>

      {/* Colorful area regions */}
      <rect x="9.5" y="6.5" width="4" height="4" fill="#81C784" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.3;0.5;0.3"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      <rect x="15.5" y="12.5" width="4" height="4" fill="#9575CD" opacity="0.3">
        <animate
          attributeName="opacity"
          values="0.3;0.5;0.3"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </rect>

      {/* Small blue squares in grid with animation */}
      <rect x="11.5" y="10.5" width="1" height="1" fill="#2196F3" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;1;0.7"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="fill"
          values="#2196F3;#64B5F6;#2196F3"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>

      <rect x="13.5" y="14.5" width="1" height="1" fill="#2196F3" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;1;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="fill"
          values="#2196F3;#64B5F6;#2196F3"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </rect>

      <rect x="9.5" y="12.5" width="1" height="1" fill="#2196F3" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;1;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
        <animate
          attributeName="fill"
          values="#2196F3;#64B5F6;#2196F3"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </rect>

      <rect x="15.5" y="8.5" width="1" height="1" fill="#2196F3" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;1;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
        <animate
          attributeName="fill"
          values="#2196F3;#64B5F6;#2196F3"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
      </rect>

      {/* Location pin with enhanced animation */}
      <path
        d="M13 11C13 9.34 14.34 8 16 8C17.66 8 19 9.34 19 11C19 12.66 16 16 16 16C16 16 13 12.66 13 11Z"
        fill="#F44336"
        stroke="#D32F2F"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#F44336;#EF5350;#F44336"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke"
          values="#D32F2F;#E53935;#D32F2F"
          dur="2s"
          repeatCount="indefinite"
        />
      </path>

      {/* Pin inner circle with enhanced animation */}
      <circle cx="16" cy="11" r="1" fill="#4CAF50">
        <animate
          attributeName="r"
          values="1;1.2;1"
          dur="2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="fill"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="2s"
          repeatCount="indefinite"
        />
      </circle>

      {/* Pulse effect around location pin */}
      <circle
        cx="16"
        cy="11"
        r="2"
        stroke="#EF5350"
        strokeWidth="0.5"
        fill="none"
        opacity="0"
      >
        <animate
          attributeName="r"
          values="2;3.5;2"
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

      {/* Green area (polyhouse) with enhanced animation */}
      <rect
        x="14"
        y="9"
        width="4"
        height="4"
        fill="#4CAF50"
        stroke="#388E3C"
        strokeWidth="0.5"
        opacity="0.8"
      >
        <animate
          attributeName="fill"
          values="#4CAF50;#66BB6A;#4CAF50"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="stroke"
          values="#388E3C;#43A047;#388E3C"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.8;0.9;0.8"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>
    </svg>
  );
};

export const PlantCapacityIcon: React.FC<{ className?: string }> = ({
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
      {/* Tray container */}
      <rect
        x="3"
        y="17"
        width="18"
        height="5"
        rx="1"
        fill="#9E9E9E"
        stroke="#757575"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#9E9E9E;#BDBDBD;#9E9E9E"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Soil base */}
      <rect
        x="3.5"
        y="17.5"
        width="17"
        height="4"
        rx="0.5"
        fill="#795548"
        stroke="none"
      >
        <animate
          attributeName="fill"
          values="#795548;#8D6E63;#795548"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Large leaf plant 1 (left) */}
      <ellipse cx="6" cy="14" rx="2.5" ry="3.5" fill="#2E7D32" opacity="0.9">
        <animate
          attributeName="fill"
          values="#2E7D32;#388E3C;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
        />
      </ellipse>

      {/* Large leaf plant 2 (right) */}
      <ellipse cx="18" cy="14" rx="2.5" ry="3.5" fill="#2E7D32" opacity="0.9">
        <animate
          attributeName="fill"
          values="#2E7D32;#388E3C;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </ellipse>

      {/* Medium leaf plant (center) */}
      <ellipse cx="12" cy="13" rx="2" ry="3" fill="#388E3C" opacity="0.9">
        <animate
          attributeName="fill"
          values="#388E3C;#43A047;#388E3C"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </ellipse>

      {/* Small leaf plants (scattered) */}
      <ellipse cx="9" cy="15" rx="1.5" ry="2" fill="#66BB6A" opacity="0.9">
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="3s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </ellipse>

      <ellipse cx="15" cy="15" rx="1.5" ry="2" fill="#66BB6A" opacity="0.9">
        <animate
          attributeName="fill"
          values="#66BB6A;#81C784;#66BB6A"
          dur="3s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </ellipse>

      {/* Detailed leaf structures */}
      {/* Large plant 1 leaves */}
      <path
        d="M6 14 L4 12 L5 11 L6 12 L7 11 L8 12 L6 14"
        fill="#1B5E20"
        stroke="#0A3D0A"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#1B5E20;#2E7D32;#1B5E20"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      <path
        d="M6 14 L4 13 L4.5 12 L6 13 L7.5 12 L8 13 L6 14"
        fill="#1B5E20"
        stroke="#0A3D0A"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#1B5E20;#2E7D32;#1B5E20"
          dur="3s"
          repeatCount="indefinite"
          begin="0.3s"
        />
      </path>

      {/* Large plant 2 leaves */}
      <path
        d="M18 14 L16 12 L17 11 L18 12 L19 11 L20 12 L18 14"
        fill="#1B5E20"
        stroke="#0A3D0A"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#1B5E20;#2E7D32;#1B5E20"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </path>

      <path
        d="M18 14 L16 13 L16.5 12 L18 13 L19.5 12 L20 13 L18 14"
        fill="#1B5E20"
        stroke="#0A3D0A"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#1B5E20;#2E7D32;#1B5E20"
          dur="3s"
          repeatCount="indefinite"
          begin="0.8s"
        />
      </path>

      {/* Medium plant leaves */}
      <path
        d="M12 13 L10.5 11 L11 10.5 L12 11.5 L13 10.5 L13.5 11 L12 13"
        fill="#2E7D32"
        stroke="#1B5E20"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#2E7D32;#388E3C;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </path>

      <path
        d="M12 13 L10 12 L10.5 11 L12 12 L13.5 11 L14 12 L12 13"
        fill="#2E7D32"
        stroke="#1B5E20"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#2E7D32;#388E3C;#2E7D32"
          dur="3s"
          repeatCount="indefinite"
          begin="1.3s"
        />
      </path>

      {/* Small plants - lighter green */}
      <path
        d="M9 15 L8 14 L8.5 13.5 L9 14 L9.5 13.5 L10 14 L9 15"
        fill="#43A047"
        stroke="#2E7D32"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#43A047;#4CAF50;#43A047"
          dur="3s"
          repeatCount="indefinite"
          begin="0.7s"
        />
      </path>

      <path
        d="M15 15 L14 14 L14.5 13.5 L15 14 L15.5 13.5 L16 14 L15 15"
        fill="#43A047"
        stroke="#2E7D32"
        strokeWidth="0.2"
      >
        <animate
          attributeName="fill"
          values="#43A047;#4CAF50;#43A047"
          dur="3s"
          repeatCount="indefinite"
          begin="1.2s"
        />
      </path>

      {/* Tiny plants - lightest green */}
      <ellipse cx="7.5" cy="16" rx="1" ry="1.2" fill="#81C784" opacity="0.9">
        <animate
          attributeName="fill"
          values="#81C784;#A5D6A7;#81C784"
          dur="3s"
          repeatCount="indefinite"
          begin="0.2s"
        />
      </ellipse>

      <ellipse cx="16.5" cy="16" rx="1" ry="1.2" fill="#81C784" opacity="0.9">
        <animate
          attributeName="fill"
          values="#81C784;#A5D6A7;#81C784"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
      </ellipse>

      <ellipse cx="11" cy="16" rx="0.8" ry="1" fill="#A5D6A7" opacity="0.9">
        <animate
          attributeName="fill"
          values="#A5D6A7;#C8E6C9;#A5D6A7"
          dur="3s"
          repeatCount="indefinite"
          begin="0.9s"
        />
      </ellipse>

      <ellipse cx="13" cy="16" rx="0.8" ry="1" fill="#A5D6A7" opacity="0.9">
        <animate
          attributeName="fill"
          values="#A5D6A7;#C8E6C9;#A5D6A7"
          dur="3s"
          repeatCount="indefinite"
          begin="1.7s"
        />
      </ellipse>

      {/* Capacity indicator */}
      <rect
        x="20"
        y="12"
        width="1"
        height="10"
        rx="0.5"
        fill="#E0E0E0"
        stroke="#BDBDBD"
        strokeWidth="0.2"
      />

      {/* Capacity level */}
      <rect
        x="20"
        y="15"
        width="1"
        height="7"
        rx="0.5"
        fill="url(#plantCapacityGradient)"
      >
        <animate
          attributeName="height"
          values="7;6;5;6;7"
          dur="5s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          values="15;16;17;16;15"
          dur="5s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Capacity gradient */}
      <defs>
        <linearGradient id="plantCapacityGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4CAF50" />
          <stop offset="100%" stopColor="#2E7D32" />
          <animate
            attributeName="y1"
            values="0;0.1;0"
            dur="3s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>

      {/* Growth indicators - small bubbles */}
      <circle cx="6" cy="12" r="0.3" fill="#C8E6C9" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;0.2;0.7"
          dur="3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="cy"
          values="12;11;12"
          dur="3s"
          repeatCount="indefinite"
        />
      </circle>

      <circle cx="12" cy="11" r="0.3" fill="#C8E6C9" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;0.2;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
        <animate
          attributeName="cy"
          values="11;10;11"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </circle>

      <circle cx="18" cy="12" r="0.3" fill="#C8E6C9" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;0.2;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
        <animate
          attributeName="cy"
          values="12;11;12"
          dur="3s"
          repeatCount="indefinite"
          begin="1s"
        />
      </circle>

      <circle cx="9" cy="13" r="0.3" fill="#C8E6C9" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;0.2;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
        <animate
          attributeName="cy"
          values="13;12;13"
          dur="3s"
          repeatCount="indefinite"
          begin="1.5s"
        />
      </circle>

      <circle cx="15" cy="13" r="0.3" fill="#C8E6C9" opacity="0.7">
        <animate
          attributeName="opacity"
          values="0.7;0.2;0.7"
          dur="3s"
          repeatCount="indefinite"
          begin="2s"
        />
        <animate
          attributeName="cy"
          values="13;12;13"
          dur="3s"
          repeatCount="indefinite"
          begin="2s"
        />
      </circle>
    </svg>
  );
};

export const ActiveLifecycleIcon: React.FC<{ className?: string }> = ({
  className,
}) => {
  const radius = 8;
  const centerX = 12;
  const centerY = 12;
  const circleRadius = 3.5;
  const innerCircleRadius = circleRadius - 0.5;

  // Calculate 5 points of a pentagon starting from top
  const angle = (Math.PI * 2) / 5;
  const positions = Array.from({ length: 5 }, (_, i) => ({
    x: centerX + radius * Math.sin(i * angle - Math.PI / 2),
    y: centerY - radius * Math.cos(i * angle - Math.PI / 2),
  }));

  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Connecting lines */}
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        stroke="#90CAF9"
        strokeWidth="0.8"
        strokeDasharray="2,1"
      />

      {/* Base circles with yellow background */}
      {positions.map((pos, i) => (
        <g key={i}>
          <circle
            cx={pos.x}
            cy={pos.y}
            r={circleRadius}
            fill="#BBDEFB"
            stroke="#90CAF9"
            strokeWidth="0.5"
          />
          <circle
            cx={pos.x}
            cy={pos.y}
            r={innerCircleRadius}
            fill="#FFF9C4"
            stroke="none"
          />
        </g>
      ))}

      {/* Stage 1: Seeds (Bottom Right) */}
      <circle
        cx={positions[3].x - 0.5}
        cy={positions[3].y}
        r="0.4"
        fill="#795548"
      />
      <circle
        cx={positions[3].x + 0.5}
        cy={positions[3].y}
        r="0.4"
        fill="#795548"
      />

      {/* Stage 2: Single Vertical Line (Left) */}
      <rect
        x={positions[0].x - 0.2}
        y={positions[0].y - 1}
        width="0.4"
        height="1.5"
        fill="#4CAF50"
      />

      {/* Stage 3: Y Shape (Top) */}
      <path
        d={`M${positions[1].x} ${positions[1].y + 0.5}L${positions[1].x} ${
          positions[1].y - 0.5
        }L${positions[1].x - 0.6} ${positions[1].y - 1.2}M${positions[1].x} ${
          positions[1].y - 0.5
        }L${positions[1].x + 0.6} ${positions[1].y - 1.2}`}
        stroke="#4CAF50"
        strokeWidth="0.4"
        fill="none"
      />

      {/* Stage 4: Arrow Shape (Top Right) */}
      <path
        d={`M${positions[2].x} ${positions[2].y + 0.5}L${positions[2].x} ${
          positions[2].y - 1
        }L${positions[2].x - 0.6} ${positions[2].y - 0.3}M${positions[2].x} ${
          positions[2].y - 1
        }L${positions[2].x + 0.6} ${positions[2].y - 0.3}`}
        stroke="#4CAF50"
        strokeWidth="0.4"
        fill="none"
      />

      {/* Stage 5: Plant with Flower (Bottom Left) */}
      <path
        d={`M${positions[4].x} ${positions[4].y + 0.5}L${positions[4].x} ${
          positions[4].y - 1
        }L${positions[4].x - 0.6} ${positions[4].y - 0.3}M${positions[4].x} ${
          positions[4].y - 1
        }L${positions[4].x + 0.6} ${positions[4].y - 0.3}`}
        stroke="#4CAF50"
        strokeWidth="0.4"
        fill="none"
      />
      <circle
        cx={positions[4].x}
        cy={positions[4].y - 1}
        r="0.4"
        fill="#FF5722"
      />
    </svg>
  );
};

export const BatchesIcon: React.FC<{ className?: string }> = ({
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
      {/* Background container */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="2"
        fill="#E3F2FD"
        stroke="#90CAF9"
        strokeWidth="0.5"
      >
        <animate
          attributeName="fill"
          values="#E3F2FD;#BBDEFB;#E3F2FD"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>

      {/* Batch containers - Row 1 */}
      <g>
        <rect
          x="4"
          y="4"
          width="7"
          height="7"
          rx="1"
          fill="#81C784"
          stroke="#4CAF50"
          strokeWidth="0.3"
        >
          <animate
            attributeName="fill"
            values="#81C784;#A5D6A7;#81C784"
            dur="3s"
            repeatCount="indefinite"
          />
        </rect>
        <rect
          x="13"
          y="4"
          width="7"
          height="7"
          rx="1"
          fill="#7986CB"
          stroke="#3F51B5"
          strokeWidth="0.3"
        >
          <animate
            attributeName="fill"
            values="#7986CB;#9FA8DA;#7986CB"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </rect>
      </g>

      {/* Batch containers - Row 2 */}
      <g>
        <rect
          x="4"
          y="13"
          width="7"
          height="7"
          rx="1"
          fill="#FFB74D"
          stroke="#FF9800"
          strokeWidth="0.3"
        >
          <animate
            attributeName="fill"
            values="#FFB74D;#FFCC80;#FFB74D"
            dur="3s"
            repeatCount="indefinite"
            begin="1s"
          />
        </rect>
        <rect
          x="13"
          y="13"
          width="7"
          height="7"
          rx="1"
          fill="#F06292"
          stroke="#E91E63"
          strokeWidth="0.3"
        >
          <animate
            attributeName="fill"
            values="#F06292;#F48FB1;#F06292"
            dur="3s"
            repeatCount="indefinite"
            begin="1.5s"
          />
        </rect>
      </g>

      {/* Plant indicators - Top Left */}
      <g transform="translate(5,5)">
        <path
          d="M2 5C2 3 3 2 5 2"
          stroke="#2E7D32"
          strokeWidth="0.5"
          fill="none"
        >
          <animate
            attributeName="d"
            values="M2 5C2 3 3 2 5 2;M2 5C2 2.5 3.5 2 5 2;M2 5C2 3 3 2 5 2"
            dur="3s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="5" cy="2" r="0.5" fill="#4CAF50">
          <animate
            attributeName="r"
            values="0.5;0.7;0.5"
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>
      </g>

      {/* Plant indicators - Top Right */}
      <g transform="translate(14,5)">
        <path
          d="M2 5C2 3 3 2 5 2"
          stroke="#1A237E"
          strokeWidth="0.5"
          fill="none"
        >
          <animate
            attributeName="d"
            values="M2 5C2 3 3 2 5 2;M2 5C2 2.5 3.5 2 5 2;M2 5C2 3 3 2 5 2"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </path>
        <circle cx="5" cy="2" r="0.5" fill="#3F51B5">
          <animate
            attributeName="r"
            values="0.5;0.7;0.5"
            dur="3s"
            repeatCount="indefinite"
            begin="0.5s"
          />
        </circle>
      </g>

      {/* Plant indicators - Bottom Left */}
      <g transform="translate(5,14)">
        <path
          d="M2 5C2 3 3 2 5 2"
          stroke="#E65100"
          strokeWidth="0.5"
          fill="none"
        >
          <animate
            attributeName="d"
            values="M2 5C2 3 3 2 5 2;M2 5C2 2.5 3.5 2 5 2;M2 5C2 3 3 2 5 2"
            dur="3s"
            repeatCount="indefinite"
            begin="1s"
          />
        </path>
        <circle cx="5" cy="2" r="0.5" fill="#FF9800">
          <animate
            attributeName="r"
            values="0.5;0.7;0.5"
            dur="3s"
            repeatCount="indefinite"
            begin="1s"
          />
        </circle>
      </g>

      {/* Plant indicators - Bottom Right */}
      <g transform="translate(14,14)">
        <path
          d="M2 5C2 3 3 2 5 2"
          stroke="#880E4F"
          strokeWidth="0.5"
          fill="none"
        >
          <animate
            attributeName="d"
            values="M2 5C2 3 3 2 5 2;M2 5C2 2.5 3.5 2 5 2;M2 5C2 3 3 2 5 2"
            dur="3s"
            repeatCount="indefinite"
            begin="1.5s"
          />
        </path>
        <circle cx="5" cy="2" r="0.5" fill="#E91E63">
          <animate
            attributeName="r"
            values="0.5;0.7;0.5"
            dur="3s"
            repeatCount="indefinite"
            begin="1.5s"
          />
        </circle>
      </g>

      {/* Batch numbers */}
      <text x="7" y="8.5" fontSize="4px" fill="#1B5E20" textAnchor="middle">
        1
      </text>
      <text x="16" y="8.5" fontSize="4px" fill="#1A237E" textAnchor="middle">
        2
      </text>
      <text x="7" y="17.5" fontSize="4px" fill="#E65100" textAnchor="middle">
        3
      </text>
      <text x="16" y="17.5" fontSize="4px" fill="#880E4F" textAnchor="middle">
        4
      </text>
    </svg>
  );
};
