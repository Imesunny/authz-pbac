import Card from "@/components/ui/card";
import { useAppSelector } from "@/hooks/redux";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import "./style.scss";
import { getTranslation } from "@/translation/i18n";
import { Tag } from "antd";
import { Parameter, Sensor } from "@/pages/polyhouse/types";
import { isSensorDefective } from "@/pages/polyhouse/utils";
import { useNavigate } from "react-router-dom";
import routePaths from "@/config/routePaths";
import PolyhouseActions from "@/redux/polyhouse/action";
import { useDispatch } from "react-redux";

export const IdentifierPrefix = {
  polyhouse: "pl",
  zone: "zn",
  nursery: "nu",
};

const CardExtra = ({
  id,
  isFarmTypeOpen,
}: {
  id: string;
  isFarmTypeOpen?: boolean;
}) => {
  if (id.includes(IdentifierPrefix.polyhouse))
    return (
      <Tag bordered={false} color="green" className="tag_container">
        {isFarmTypeOpen ? "Plot" : getTranslation("global.polyhouse")}
      </Tag>
    );

  if (id.includes(IdentifierPrefix.zone))
    return (
      <Tag bordered={false} color="success" className="tag_container">
        {getTranslation("global.zone")}
      </Tag>
    );

  if (id.includes(IdentifierPrefix.nursery))
    return (
      <Tag bordered={false} color="lime" className="tag_container">
        {getTranslation("global.nursery")}
      </Tag>
    );

  return <></>;
};

interface DashboardSensorCardProp {
  id: string;
  title: string;
  polyhouseId: string;
  isFarmTypeOpen?: boolean;
}

const DashboardSensorCard = ({
  id,
  title,
  polyhouseId,
  isFarmTypeOpen,
}: DashboardSensorCardProp) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const polyhouseSensor: { [k: string]: Sensor[] } | null = useAppSelector(
    DashboardSelectors.SelectPolyhouseSensors(id)
  );

  const handleOnclick = (sensorName: string) => {
    dispatch(PolyhouseActions.setSelectedSensor(sensorName));
    if (id.includes(IdentifierPrefix.polyhouse)) {
      dispatch(PolyhouseActions.updateSensorLocally(null));
      navigate(
        isFarmTypeOpen
          ? routePaths.plotPolyhouseSensorDetails
              .replace(":polyhouseId", id)
              .replace(":sensorName", sensorName)
          : routePaths.polyhouseSensorDetails
              .replace(":polyhouseId", id)
              .replace(":sensorName", sensorName)
      );
    } else if (id.includes(IdentifierPrefix.zone)) {
      dispatch(PolyhouseActions.updateZoneSensorLocally(null));
      navigate(
        isFarmTypeOpen
          ? routePaths.plotZoneSensorDetails
              .replace(":polyhouseId", polyhouseId)
              .replace(":zoneId", id)
              .replace(":sensorName", sensorName)
          : routePaths.zoneSensorDetails
              .replace(":polyhouseId", polyhouseId)
              .replace(":zoneId", id)
              .replace(":sensorName", sensorName)
      );
    } else if (id.includes(IdentifierPrefix.nursery)) {
      dispatch(PolyhouseActions.updateNurserySensorLocally(null));
      navigate(
        routePaths.nurserySensorDetails
          .replace(":polyhouseId", polyhouseId)
          .replace(":nurseryId", id)
          .replace(":sensorName", sensorName)
      );
    }
  };

  return (
    <div>
      <Card
        title={title}
        extra={
          polyhouseSensor ? (
            <CardExtra id={id} isFarmTypeOpen={isFarmTypeOpen} />
          ) : (
            ""
          )
        }
      >
        <div className="sensorCard">
          {polyhouseSensor &&
            Object.keys(polyhouseSensor).map((sensorName: string) => {
              return polyhouseSensor?.[sensorName].map(
                (sensor: Sensor, idx: number) => {
                  const currentParameter: Parameter | undefined =
                    sensor.parameters.find(
                      (parameter) => parameter.uiLabel === sensorName
                    );

                  return (
                    <>
                      {currentParameter && (
                        <div
                          key={idx}
                          className="cursor_pointer"
                          onClick={() => handleOnclick(sensorName)}
                        >
                          <div>
                            {!isSensorDefective(
                              currentParameter.parameterId,
                              Number(currentParameter.currentValue)
                            ) ? (
                              <div className="sensorValueCard">
                                <div className="sensorValue">
                                  {currentParameter.currentValue || "-"}
                                </div>
                                <div className="sensorUnit">
                                  {currentParameter.currentValue &&
                                    getSensorUnit(currentParameter.unit)}
                                </div>
                              </div>
                            ) : (
                              <div className="sensorValueCard">
                                <div
                                  className="sensorValue"
                                  style={{ color: "red" }}
                                >
                                  {getTranslation("global.defective")}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="sensorLabel">
                            {`${currentParameter.uiLabel} ${sensor.count}`}
                          </div>
                        </div>
                      )}
                    </>
                  );
                }
              );
            })}
        </div>
        {!polyhouseSensor && (
          <div style={{ color: "gray", textAlign: "center" }}>
            {getTranslation("global.noData")}
          </div>
        )}
      </Card>
    </div>
  );
};

export default DashboardSensorCard;
