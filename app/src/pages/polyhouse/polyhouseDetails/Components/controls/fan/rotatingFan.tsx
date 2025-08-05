import React, { useState, useEffect } from "react";
import "./style.scss";

type RotatingFanProps = {
  isOn: boolean;
};

const RotatingFan: React.FC<RotatingFanProps> = ({ isOn }) => {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    let animationFrame: number;

    const animate = () => {
      if (isOn) {
        setRotation((prev) => (prev + 10) % 360);
        animationFrame = requestAnimationFrame(animate);
      }
    };

    if (isOn) {
      animate();
    }

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isOn]);

  return (
    <svg width="80" height="80" viewBox="0 0 60 60" className="rotating-fan">
      {/* Light blue outer ring */}
      <circle
        cx="30"
        cy="30"
        r="29"
        fill="#e6f2ff"
        stroke="#b3d1ff"
        strokeWidth="1"
        className="outer-ring"
      />

      {/* Redesigned fan blades that will rotate to match pump style */}
      <g transform={`rotate(${rotation} 30 30)`}>
        {/* Center Hub */}
        <circle cx="30" cy="30" r="6" fill="#4b5563" />

        {/* Fan Blades using Q (quadratic bezier) curves like in the pump SVG */}
        <path d="M25,25 Q10,10 25,5 Q30,15 35,25 Z" fill="#4b5563" />
        <path d="M35,25 Q50,10 55,25 Q45,30 35,35 Z" fill="#4b5563" />
        <path d="M35,35 Q50,50 35,55 Q30,45 25,35 Z" fill="#4b5563" />
        <path d="M25,35 Q10,50 5,35 Q15,30 25,25 Z" fill="#4b5563" />
      </g>
    </svg>
  );
};

export default RotatingFan;
