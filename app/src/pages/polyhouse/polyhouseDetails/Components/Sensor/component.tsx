import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import Card from "@/components/ui/card";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Sensor as SensorType } from "@/pages/polyhouse/types";
import {
  dateWithTimeFormat,
  getComponentStatusLabel,
} from "@/pages/polyhouse/utills";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { LoadingOutlined, ReloadOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.scss";
import FarmSelectors from "@/redux/farm/farmSelectors";

const selectError = makeSelectErrorModel();

const ComponentData = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [lastUpdated, setLastUpdated] = useState<null | Date>(null);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const componentData = useAppSelector(PolyhouseSelectors.SelectComponentData);

  const error = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED
    )
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE,
    ])
  );

  const requestData = () => {
    dispatch(
      PolyhouseActions.requestComponentData(selectedPolyhouse.polyhouseId)
    );
  };

  useEffect(() => {
    if (selectedPolyhouse) requestData();
  }, [selectedPolyhouse]);

  useEffect(() => {
    if (componentData) {
      const data: SensorType[] =
        ([...Object.values(componentData)].flat() as SensorType[]) || [];
      setLastUpdated(
        data?.length > 0 && data?.[0]?.updatedDate
          ? new Date(data[0].updatedDate)
          : null
      );
    }
  }, [componentData]);

  const handleOnClick = (sensorName: string) => {
    if (sensorName !== "VPD") {
      dispatch(PolyhouseActions.setSelectedSensor(sensorName));
      navigate(
        isFarmTypeOpen
          ? routePaths.plotPolyhouseSensorDetails
              .replace(":polyhouseId", selectedPolyhouse.polyhouseId)
              .replace(":sensorName", sensorName)
          : routePaths.polyhouseSensorDetails
              .replace(":polyhouseId", selectedPolyhouse.polyhouseId)
              .replace(":sensorName", sensorName)
      );
    }
  };

  return (
    <div>
      <Card className={`shadow-box ${error ? "error-border" : ""} `}>
        <div className="cursor_pointer">
          {loading && (
            <span style={{ display: "flex", justifyContent: "center" }}>
              <Spin indicator={<LoadingOutlined spin />} size="large" />
            </span>
          )}
          {!loading && !componentData && !error && (
            <span
              style={{
                color: "gray",
                display: "flex",
                justifyContent: "center",
              }}
            >
              {getTranslation("polyhouse.polyhouseDetails.noComponents")}
            </span>
          )}
          {!loading && lastUpdated && (
            <div className="cards-container">
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  fontStyle: "italic",
                  marginBottom: "7px",
                }}
                className="description"
              >
                <div>
                  {getTranslation("polyhouse.polyhouseDetails.lastUpdated")}:{" "}
                </div>
                <div>{moment(lastUpdated).format(dateWithTimeFormat)}</div>
              </div>
              <div style={{ marginBottom: "10px" }}>
                <Tooltip title={getTranslation("global.refresh")}>
                  <Button
                    className="refreshButton"
                    loading={false}
                    icon={<ReloadOutlined />}
                    label={""}
                    data-testid="refresh-button"
                    type="default"
                    onClick={requestData}
                  />
                </Tooltip>
              </div>
            </div>
          )}
          {!loading && componentData && (
            <div className="card-container">
              {Object.keys(componentData).map((sensorName) => (
                <div
                  style={{
                    backgroundColor: "#FAFAFA",
                    padding: "10px",
                    marginBottom: "15px",
                    borderRadius: "10px",
                  }}
                  className="shadow-box"
                  onClick={() => handleOnClick(sensorName)}
                >
                  <div
                    className="heading3"
                    style={{
                      marginBottom: "10px",
                      fontWeight: "600",
                      borderBottom: "1px solid #f0f0f0",
                      paddingBottom: "5px",
                    }}
                  >
                    {sensorName}
                  </div>

                  <div>
                    {componentData[sensorName].map(
                      (sensor: SensorType, index: number) => {
                        const currentParameter = sensor.parameters.find(
                          (parameter) => parameter.uiLabel === sensorName
                        );
                        return (
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontWeight: "600",
                              flexWrap: "wrap",
                              marginBottom: "2px",
                            }}
                          >
                            <div>{`${sensorName} ${index + 1}`} :</div>
                            <div>
                              {currentParameter ? (
                                <div>
                                  {getComponentStatusLabel(
                                    currentParameter.currentValue
                                  )}
                                </div>
                              ) : (
                                "-"
                              )}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ComponentData;
