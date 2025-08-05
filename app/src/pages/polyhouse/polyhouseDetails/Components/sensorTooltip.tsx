import { Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

export const VPDTooltip = () => {
  const tooltipContent = `VPD measures how dry the air is compared to how much moisture it can hold. It affects how fast plants lose water through transpiration.

VPD Conditions:
• Low VPD = Humid air, less water loss
• High VPD = Dry air, more water loss

Ideal VPD Range:
🌱 Seedlings: 0.4–0.8 kPa
🌿 Vegetative: 0.8–1.2 kPa
🌸 Flowering: 1.0–1.5 kPa`;

  return (
    <Tooltip
      title={tooltipContent}
      placement="top"
      overlayStyle={{
        maxWidth: "300px",
        whiteSpace: "pre-line",
      }}
    >
      <InfoCircleOutlined
        style={{
          fontSize: "13px",
          color: "#666",
          cursor: "pointer",
        }}
      />
    </Tooltip>
  );
};

export const EvapotranspirationToolTip = () => {
  const tooltipContent = `💧 Evapotranspiration (ET₀)

Water lost from soil & plants via evaporation + transpiration.
Helps estimate crop water needs.

Higher ET₀ = More irrigation 💦
Lower ET₀ = Less water needed 🌥️

☀️ Temp, 💧 Humidity, 💨 Wind, ☀️ Light affect ET₀.
📐 Based on FAO-56 Penman-Monteith.`;

  return (
    <Tooltip
      title={tooltipContent}
      placement="top"
      overlayStyle={{
        maxWidth: "300px",
        whiteSpace: "pre-line",
      }}
    >
      <InfoCircleOutlined
        style={{
          fontSize: "13px",
          color: "#666",
          cursor: "pointer",
        }}
      />
    </Tooltip>
  );
};
