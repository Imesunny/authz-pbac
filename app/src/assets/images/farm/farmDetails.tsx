export const FlowRateIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 12 Q8 8, 12 12 T20 12"
      stroke="#1890ff"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    >
      <animate
        attributeName="d"
        dur="2s"
        repeatCount="indefinite"
        values="
          M4 12 Q8 8, 12 12 T20 12;
          M4 12 Q8 16, 12 12 T20 12;
          M4 12 Q8 8, 12 12 T20 12"
      />
    </path>
    <path
      d="M4 16 Q8 12, 12 16 T20 16"
      stroke="#1890ff"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    >
      <animate
        attributeName="d"
        dur="2s"
        repeatCount="indefinite"
        begin="0.5s"
        values="
          M4 16 Q8 12, 12 16 T20 16;
          M4 16 Q8 20, 12 16 T20 16;
          M4 16 Q8 12, 12 16 T20 16"
      />
    </path>
    <path
      d="M4 8 Q8 4, 12 8 T20 8"
      stroke="#1890ff"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.3"
    >
      <animate
        attributeName="d"
        dur="2s"
        repeatCount="indefinite"
        begin="1s"
        values="
          M4 8 Q8 4, 12 8 T20 8;
          M4 8 Q8 12, 12 8 T20 8;
          M4 8 Q8 4, 12 8 T20 8"
      />
    </path>
  </svg>
);

export const LifeTimeFlowIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="#52c41a"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate
        attributeName="stroke-dasharray"
        dur="3s"
        values="0,100;100,100"
        repeatCount="indefinite"
      />
    </circle>
    <path
      d="M12 7V12L15 15"
      stroke="#52c41a"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 12 12"
        to="360 12 12"
        dur="10s"
        repeatCount="indefinite"
      />
    </path>
  </svg>
);

export const SignalStrengthIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M6 15L6 18" stroke="#faad14" strokeWidth="2" strokeLinecap="round">
      <animate
        attributeName="opacity"
        values="0.3;1;0.3"
        dur="1.5s"
        repeatCount="indefinite"
        begin="0.3s"
      />
    </path>
    <path
      d="M10 12L10 18"
      stroke="#faad14"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate
        attributeName="opacity"
        values="0.3;1;0.3"
        dur="1.5s"
        repeatCount="indefinite"
        begin="0.6s"
      />
    </path>
    <path
      d="M14 9L14 18"
      stroke="#faad14"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate
        attributeName="opacity"
        values="0.3;1;0.3"
        dur="1.5s"
        repeatCount="indefinite"
        begin="0.9s"
      />
    </path>
    <path
      d="M18 6L18 18"
      stroke="#faad14"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate
        attributeName="opacity"
        values="0.3;1;0.3"
        dur="1.5s"
        repeatCount="indefinite"
        begin="1.2s"
      />
    </path>
  </svg>
);

export const ScaleFactorIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M4 20L20 4" stroke="#722ed1" strokeWidth="2" strokeLinecap="round">
      <animate
        attributeName="stroke-dasharray"
        dur="2s"
        values="0,24;24,24"
        repeatCount="indefinite"
      />
    </path>
    <path
      d="M14 4H20V10"
      stroke="#722ed1"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate
        attributeName="stroke-dasharray"
        dur="2s"
        values="0,24;24,24"
        repeatCount="indefinite"
        begin="0.5s"
      />
    </path>
    {/* <text x="6" y="18" fill="#722ed1" fontSize="8">
      <animate
        attributeName="opacity"
        values="0;1;0"
        dur="2s"
        repeatCount="indefinite"
      />
    </text> */}
  </svg>
);

export const PressureMeter = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Outer circle */}
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="#1890ff"
      strokeWidth="2"
      fill="none"
    >
      <animate
        attributeName="stroke-width"
        values="2;2.5;2"
        dur="2s"
        repeatCount="indefinite"
      />
    </circle>

    {/* Inner circle */}
    <circle
      cx="12"
      cy="12"
      r="7"
      stroke="#1890ff"
      strokeWidth="1"
      fill="none"
      opacity="0.6"
    />

    {/* Tick marks */}
    {/* Left tick */}
    <line
      x1="5"
      y1="12"
      x2="7"
      y2="12"
      stroke="#1890ff"
      strokeWidth="1.5"
    />
    {/* Right tick */}
    <line
      x1="17"
      y1="12"
      x2="19"
      y2="12"
      stroke="#1890ff"
      strokeWidth="1.5"
    />
    {/* Top tick */}
    <line
      x1="12"
      y1="5"
      x2="12"
      y2="7"
      stroke="#1890ff"
      strokeWidth="1.5"
    />
    {/* Bottom tick */}
    <line
      x1="12"
      y1="17"
      x2="12"
      y2="19"
      stroke="#1890ff"
      strokeWidth="1.5"
    />

    {/* Needle */}
    <g transform="rotate(-45 12 12)">
      <line
        x1="12"
        y1="12"
        x2="12"
        y2="7"
        stroke="#1890ff"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 12 12"
          to="270 12 12"
          dur="3s"
          repeatCount="indefinite"
        />
      </line>
    </g>

    {/* Center point */}
    <circle
      cx="12"
      cy="12"
      r="1.5"
      fill="#1890ff"
    >
      <animate
        attributeName="r"
        values="1.5;2;1.5"
        dur="2s"
        repeatCount="indefinite"
      />
    </circle>
  </svg>
);
