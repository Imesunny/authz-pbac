import { useState } from "react";
import Pipe from "./components/Pipe";

const SystemLayout = () => {
  const [pipeStates, setPipeStates] = useState([false, false, false]);

  const togglePipe = (index: number) => {
    setPipeStates((prev) => {
      const newStates = [...prev];
      newStates[index] = !newStates[index];
      return newStates;
    });
  };

  return (
    <div style={{ width: "100%", height: "auto" }}>
      <svg
        viewBox="0 0 1000 600"
        width="100%"
        height="auto"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Farm Rectangle */}
        <defs>
          <pattern
            id="grassPattern"
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
          >
            <rect width="10" height="10" fill="#90EE90" />
            <path
              d="M0,0 L2,4 L4,0 M6,0 L8,4 L10,0"
              stroke="#228B22"
              strokeWidth="0.5"
              fill="none"
            />
          </pattern>
        </defs>
        <rect
          x="300"
          y="100"
          width="350"
          height="200"
          fill="url(#grassPattern)"
          stroke="#228B22"
          strokeWidth="2"
          rx="6"
        />
        {/* Pipes with switches */}
        {[120, 200, 270].map((yPos, index) => (
          <g key={index}>
            {/* Switch Button */}
            <g
              transform={`translate(260, ${yPos + 5})`}
              style={{ cursor: "pointer" }}
              onClick={() => togglePipe(index)}
            >
              {/* Switch track */}
              <rect
                x="-20"
                y="-10"
                width="40"
                height="20"
                rx="10"
                fill={pipeStates[index] ? "#4CAF50" : "#FF4D4F"}
                stroke={pipeStates[index] ? "#45A049" : "#F5222D"}
                strokeWidth="1"
                opacity="0.2"
              />

              {/* Moving dot */}
              <circle
                cx={pipeStates[index] ? "10" : "-10"}
                cy="0"
                r="6"
                fill={pipeStates[index] ? "#4CAF50" : "#FF4D4F"}
              >
                <animate
                  key={pipeStates[index] ? "on" : "off"}
                  attributeName="cx"
                  from={pipeStates[index] ? "-10" : "10"}
                  to={pipeStates[index] ? "10" : "-10"}
                  dur="0.2s"
                  fill="freeze"
                  repeatCount="1"
                />
              </circle>
            </g>

            {/* Pipe */}
            <g transform={`translate(200, ${yPos - 40})`}>
              <Pipe
                isActive={pipeStates[index]}
                width={550}
                height={90}
                className={`pipe-${index}`}
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
};

export default SystemLayout;
