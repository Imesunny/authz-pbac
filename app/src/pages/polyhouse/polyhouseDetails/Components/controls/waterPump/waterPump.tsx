import { useEffect, useState } from "react";

const RotatingWaterPump = ({ isOn }: { isOn: boolean }) => {
  const [rotationAngle, setRotationAngle] = useState(0);

  useEffect(() => {
    let animationFrame: any;

    const animate = () => {
      if (isOn) {
        setRotationAngle((prev) => (prev + 10) % 360);
        animationFrame = requestAnimationFrame(animate);
      }
    };

    if (isOn) {
      animationFrame = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isOn]);
  return (
    <div>
      <div className="pumpContainer">
        {/* Main SVG */}
        <svg viewBox="0 0 500 200" style={{ width: "180px" }}>
          {/* Left Pipe */}
          <rect
            x="10"
            y="85"
            width="70"
            height="30"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Left Flange */}
          <rect
            x="80"
            y="75"
            width="20"
            height="50"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />
          <line
            x1="90"
            y1="75"
            x2="90"
            y2="125"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Main Pump Circle - Outer Ring */}
          <circle
            cx="170"
            cy="100"
            r="70"
            fill="#e5e7eb"
            stroke="#9ca3af"
            strokeWidth="2"
          />

          {/* Main Pump Circle - Inner Ring */}
          <circle
            cx="170"
            cy="100"
            r="60"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Main Pump Circle - Core */}
          <circle
            cx="170"
            cy="100"
            r="50"
            fill="#f3f4f6"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Water inside pump - only visible when running */}
          {isOn && (
            <circle cx="170" cy="100" r="45" fill="#bfdbfe" opacity="0.5" />
          )}

          {/* Checkbox in upper left of pump */}

          {/* Impeller/Fan */}
          <g transform={`translate(170, 100) rotate(${rotationAngle})`}>
            {/* Center Hub */}
            <circle cx="0" cy="0" r="10" fill="#4b5563" />

            {/* Fan Blades - 4 curved blades */}
            <path d="M-5,-5 Q-30,-30 -5,-45 Q0,-35 5,-5 Z" fill="#4b5563" />
            <path d="M5,-5 Q30,-30 45,-5 Q35,0 5,5 Z" fill="#4b5563" />
            <path d="M5,5 Q30,30 5,45 Q0,35 -5,5 Z" fill="#4b5563" />
            <path d="M-5,5 Q-30,30 -45,5 Q-35,0 -5,-5 Z" fill="#4b5563" />
          </g>

          {/* Right Flange */}
          <rect
            x="240"
            y="75"
            width="20"
            height="50"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />
          <line
            x1="250"
            y1="75"
            x2="250"
            y2="125"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Right Pipe */}
          <rect
            x="260"
            y="85"
            width="70"
            height="30"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Right End Cap */}
          <rect
            x="330"
            y="80"
            width="10"
            height="40"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />
          <rect
            x="340"
            y="75"
            width="20"
            height="50"
            fill="#d1d5db"
            stroke="#9ca3af"
            strokeWidth="1"
          />

          {/* Water Flow Animation - Only visible when running */}
          {isOn && (
            <>
              {/* Water in left pipe */}
              <rect x="10" y="90" width="70" height="20" fill="#bfdbfe" />

              {/* Water in right pipe */}
              <rect x="260" y="90" width="70" height="20" fill="#bfdbfe" />

              {/* Flowing water particles - Left to pump */}
              {[0, 1, 2, 3].map((i) => (
                <circle key={`flow-in-${i}`} r="3" fill="#60a5fa">
                  <animate
                    attributeName="cx"
                    from="20"
                    to="120"
                    dur="1.5s"
                    begin={`${i * 0.3}s`}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="cy"
                    values="100;100"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              ))}

              {/* Flowing water particles - Pump to right */}
              {[0, 1, 2, 3].map((i) => (
                <circle key={`flow-out-${i}`} r="3" fill="#60a5fa">
                  <animate
                    attributeName="cx"
                    from="220"
                    to="320"
                    dur="1.5s"
                    begin={`${i * 0.3}s`}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="cy"
                    values="100;100"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              ))}

              {/* Circular water particles inside pump */}
              {[0, 1, 2, 3].map((i) => (
                <g key={`pump-particle-${i}`}>
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from={`0 170 100`}
                    to={`360 170 100`}
                    dur="3s"
                    begin={`${i * 0.75}s`}
                    repeatCount="indefinite"
                  />
                  <circle
                    cx={170 + 25 * Math.cos((i * Math.PI) / 2)}
                    cy={100 + 25 * Math.sin((i * Math.PI) / 2)}
                    r="3"
                    fill="#60a5fa"
                  />
                </g>
              ))}
            </>
          )}
        </svg>
      </div>
    </div>
  );
};

export default RotatingWaterPump;
