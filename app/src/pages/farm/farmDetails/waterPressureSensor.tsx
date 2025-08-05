import React from "react";
import { Card, Row, Col, Statistic } from "antd";
import styled from "styled-components";
import { Parameter } from "@/pages/polyhouse/types";
import PressureMeter from "@/components/ui/PressureMeter";

const StyledCard = styled(Card)`
  .ant-card-body {
    padding: 16px;
    background: white;
    border-radius: 8px;
  }

  border: none;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }

  .ant-statistic-title {
    color: rgba(0, 0, 0, 0.65);
    font-size: 14px;
    font-weight: normal;
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 8px;
  }

  .ant-statistic-content {
    font-size: 24px;
    font-weight: 500;
  }

  .ant-statistic-content-suffix {
    font-size: 16px;
    color: inherit;
  }
`;

const IconWrapper = styled.span<{ color: string }>`
  font-size: 18px;
  color: ${(props) => props.color};
  display: flex;
  align-items: center;
  justify-content: center;
`;

interface WaterPressureSensorProps {
  parameter: Parameter;
}

const parameterIds = {
  WATER_PRESSURE: "PMWATERPRES",
};

const parameterConfig = {
  [parameterIds.WATER_PRESSURE]: {
    title: "Water Pressure",
    icon: PressureMeter,
    color: "#1890ff",
    precision: 2,
  },
};

const WaterPressureSensor: React.FC<WaterPressureSensorProps> = ({
  parameter,
}) => {
  const config = parameterConfig[parameter.parameterId];

  if (!config) return null;

  const Icon = config.icon;

  return (
    <div style={{ padding: "16px 0" }}>
      <Row>
        <Col xs={24}>
          <StyledCard>
            <Statistic
              title={
                <>
                  <IconWrapper color={config.color}>
                    <Icon value={Number(parameter.currentValue)} />
                  </IconWrapper>
                  {config.title}
                </>
              }
              value={parameter.currentValue}
              suffix={parameter.unit}
              precision={config.precision}
              valueStyle={{ color: config.color }}
            />
          </StyledCard>
        </Col>
      </Row>
    </div>
  );
};

export default WaterPressureSensor;
