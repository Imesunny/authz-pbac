import EnergyMeter from "@/components/ui/EnergyMeter";
import "./style.scss";
import { Parameter } from "@/pages/polyhouse/types";
import {
  FaLightbulb,
  FaInfoCircle,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { useState } from "react";

const parameterIds = {
  AVG_VOLTAGE: "PMVOLT1A2B3",
  AVG_CURRENT: "PMCURR1A2B3",
  AVG_ENERGY: "PMENERGY123",
};

const EnergyMeterSensor = ({
  parameter,
  onClick,
}: {
  parameter: Parameter;
  onClick: (k: Parameter) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Get detailed parameter description based on UI label
  const getDescription = (parameterId: string) => {
    if (parameterId === parameterIds.AVG_CURRENT)
      return {
        title: "What it means:",
        meaning:
          "This tells you how much electric current is flowing through the wires on average.",
        importance: "Why it matters:",
        why: "Higher current means more load (like lights, fans, pumps) are running. It helps you know how much electricity your equipment is using.",
        example:
          "Example: If your pump is ON, the current goes up. When everything is OFF, the current drops.",
        color: "#5e35b1", // Purple
        iconColor: "#7e57c2",
      };

    if (parameterId === parameterIds.AVG_VOLTAGE)
      return {
        title: "What it means:",
        meaning:
          "Voltage is the pressure that pushes electric current through wires. This shows the average voltage coming to your system.",
        importance: "Why it matters:",
        why: "Low or high voltage can damage your appliances. This value helps you make sure the power supply is healthy.",
        example:
          "Example: Standard voltage should be around 230V (in India). If it's too low or too high, it could cause issues.",
        color: "#1976d2", // Blue
        iconColor: "#42a5f5",
      };

    if (parameterId === parameterIds.AVG_ENERGY)
      return {
        title: "What it means:",
        meaning:
          "This is the total amount of electricity you've used over time. It's just like the reading on your electricity bill.",
        importance: "Why it matters:",
        why: "It helps you track how much energy you're using and how much you might have to pay.",
        example:
          "Example: If the energy value increases by 1 kWh, it means you've used 1 unit of electricity (as per most electricity boards).",
        color: "#00796b", // Teal
        iconColor: "#26a69a",
      };

    return null;
  };

  const description = getDescription(parameter.parameterId);

  return (
    <div className="energy-meter-container">
      <div className="energy-meter-title" style={{ color: description?.color }}>
        {parameter.uiLabel}
      </div>
      <div onClick={() => onClick(parameter)}>
        <EnergyMeter
          value={Number(parameter.currentValue) || 0}
          minValue={0}
          unit={parameter.unit || ""}
          color={description?.color}
          maxValue={
            parameter.parameterId === parameterIds.AVG_ENERGY
              ? Number(parameter?.currentValue)
                ? Number(parameter?.currentValue) +
                  Math.floor(Number(parameter?.currentValue) * 0.1)
                : 300
              : 300
          }
        />
      </div>

      {description && (
        <>
          <div
            className={`energy-meter-description ${
              isExpanded ? "expanded" : ""
            }`}
            style={{ borderLeftColor: description.color }}
          >
            <div className="description-section">
              <h4 style={{ color: description.color }}>
                <FaLightbulb
                  className="section-icon"
                  style={{ color: description.iconColor }}
                />
                {description.title}
              </h4>
              <p>{description.meaning}</p>
            </div>
            {isExpanded && (
              <>
                <div className="description-section">
                  <h4 style={{ color: description.color }}>
                    <FaInfoCircle
                      className="section-icon"
                      style={{ color: description.iconColor }}
                    />
                    {description.importance}
                  </h4>
                  <p>{description.why}</p>
                </div>
                <div
                  className="description-section example"
                  style={{
                    backgroundColor: `${description.color}15`,
                  }}
                >
                  <p style={{ color: description.color }}>
                    {description.example}
                  </p>
                </div>
              </>
            )}
          </div>
          <button
            className="show-more-button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ color: description.color }}
          >
            {isExpanded ? (
              <>
                Show Less <FaChevronUp />
              </>
            ) : (
              <>
                Show More <FaChevronDown />
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
};

export default EnergyMeterSensor;
