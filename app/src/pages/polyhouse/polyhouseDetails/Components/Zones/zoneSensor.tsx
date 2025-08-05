import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import Card from "@/components/ui/card";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { Divider, Empty, Spin } from "antd";
import moment from "moment";
import { useEffect, useState } from "react";
import { Sensor as SensorType } from "@/pages/polyhouse/types";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { LoadingOutlined, ReloadOutlined } from "@ant-design/icons";
import { dateWithTimeFormat, getSensorUnit } from "@/pages/polyhouse/utills";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { isSensorDefective } from "@/pages/polyhouse/utils";
import SensorModal from "../Sensor/sensorModal";
import { SvgImages } from "@/utilities/imageSvg";
import { VPDTooltip, EvapotranspirationToolTip } from "../sensorTooltip";

const selectError = makeSelectErrorModel();

const ZoneSensor = ({ isSidebarOpen = false }: { isSidebarOpen?: boolean }) => {
  const dispatch = useAppDispatch();
  const isManualSensorPresent = useAppSelector(
    PolyhouseSelectors.SelectIsManualSensorPresent
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<null | Date>(null);
  const selectedZone = useAppSelector(PolyhouseSelectors.SelectSelectedZone);
  const sensorData = useAppSelector(PolyhouseSelectors.SelectSensorZoneData);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const allSensorTypes = useAppSelector(
    PolyhouseSelectors.SelectAllSensorTypes
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE])
  );

  const requestData = () => {
    dispatch(
      PolyhouseActions.requestZoneSensorData(
        selectedZone.zoneId,
        selectedFarm?.device?.deviceId
      )
    );
  };

  useEffect(() => {
    if (selectedZone) requestData();
  }, [selectedZone]);

  useEffect(() => {
    if (sensorData) {
      const data: SensorType[] =
        ([...Object.values(sensorData)].flat() as SensorType[]) || [];
      if (!data?.[0]?.updatedDate) {
        setLastUpdated(
          data?.[0]?.createdDate ? new Date(data[0]?.createdDate) : null
        );
      } else {
        setLastUpdated(
          data?.[0]?.updatedDate ? new Date(data[0]?.updatedDate) : null
        );
      }
    } else if (allSensorTypes) {
      const data: SensorType[] =
        ([...Object.values(allSensorTypes)].flat() as SensorType[]) || [];
      if (!data?.[0]?.updatedDate) {
        setLastUpdated(
          data?.[0]?.createdDate ? new Date(data[0]?.createdDate) : null
        );
      } else {
        setLastUpdated(
          data?.[0]?.updatedDate ? new Date(data[0]?.updatedDate) : null
        );
      }
    }
  }, [sensorData, allSensorTypes]);

  const handleOnClick = (sensorName: string) => {
    dispatch(PolyhouseActions.setSelectedSensor(sensorName));
    setIsModalOpen(true);
  };

  return (
    <div>
      <SensorModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <Card className={`shadow-box ${error ? "error-border" : ""} `}>
        <div className="cursor_pointer">
          {loading && (
            <span style={{ display: "flex", justifyContent: "center" }}>
              <Spin indicator={<LoadingOutlined spin />} size="large" />
            </span>
          )}

          {!loading && lastUpdated && (sensorData || allSensorTypes) && (
            <div className="cards-container">
              {isManualSensorPresent && (
                <div style={{ display: "flex", gap: "10px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <div
                      style={{
                        height: "10px",
                        width: "10px",
                        borderRadius: "50px",
                      }}
                      className="isSensorAutomativeBackground"
                    />
                    <div className="description">
                      {getTranslation("global.automation")}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <div
                      style={{
                        height: "10px",
                        width: "10px",
                        borderRadius: "50px",
                      }}
                      className="isSensorManualBackground"
                    />
                    <div className="description">
                      {getTranslation("global.manual")}
                    </div>
                  </div>
                </div>
              )}
              {!allSensorTypes && (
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
              )}
              <div>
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
          {!loading && !sensorData && !allSensorTypes && !error && (
            // <span
            //   style={{
            //     color: "gray",
            //     display: "flex",
            //     justifyContent: "center",
            //   }}
            // >
            //   {getTranslation("polyhouse.polyhouseDetails.noSensors")}
            // </span>
            <span
              style={{
                color: "gray",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
            >
              <Empty description={false} />
              <p style={{ color: "rgb(179, 180, 181)", fontSize: "14px" }}>
                {getTranslation("polyhouse.polyhouseDetails.noSensors")}
              </p>
            </span>
          )}
          {!loading && (sensorData || allSensorTypes) && (
            <>
              {allSensorTypes ? (
                <div>
                  {Object.keys(allSensorTypes).map((sensorName) => {
                    const firstIndexSensor =
                      allSensorTypes?.[sensorName]?.[
                        Object.keys(allSensorTypes[sensorName])?.[0]
                      ]?.[0];

                    return (
                      <div>
                        <div
                          style={{
                            display: "flex",
                            gap: "10px",
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                          }}
                        >
                          <p className="sensor-name">
                            {sensorName.toLowerCase().replaceAll("_", " ")}
                          </p>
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
                              {getTranslation(
                                "polyhouse.polyhouseDetails.lastUpdated"
                              )}
                              :
                            </div>
                            <div>
                              {moment(
                                firstIndexSensor.updatedDate ||
                                  firstIndexSensor.createdDate
                              ).format(dateWithTimeFormat)}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`${
                            isSidebarOpen
                              ? "card-container-responsive"
                              : "card-container"
                          }`}
                          style={{ marginTop: "10px" }}
                        >
                          {Object.keys(allSensorTypes[sensorName]).map(
                            (sensorLabel) => {
                              const sensorDetails =
                                allSensorTypes[sensorName][sensorLabel];

                              const iconName = sensorLabel
                                .replaceAll(" ", "_")
                                .toUpperCase();

                              const Icon = SvgImages[
                                iconName as keyof typeof SvgImages
                              ] ? (
                                SvgImages[iconName as keyof typeof SvgImages]
                              ) : (
                                <SvgImages.DEFAULT />
                              );

                              return (
                                <div
                                  key={sensorLabel}
                                  style={{
                                    backgroundColor: "#FAFAFA",
                                    padding: "10px",
                                    marginBottom: "15px",
                                    borderRadius: "10px",
                                  }}
                                  className="shadow-box"
                                  onClick={() => handleOnClick(sensorLabel)}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      marginBottom: "10px",
                                      paddingBottom: "10px",
                                      gap: "10px",
                                      borderBottom: "1px solid #f0f0f0",
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: "25px",
                                        height: "25px",
                                      }}
                                    >
                                      {typeof Icon === "function" ? (
                                        <Icon />
                                      ) : (
                                        Icon
                                      )}
                                    </div>

                                    <p
                                      style={{
                                        fontWeight: "600",
                                        fontSize: "16px",
                                      }}
                                    >
                                      {sensorLabel}
                                    </p>
                                    <div style={{ marginLeft: "auto" }}>
                                      {sensorLabel === "VPD" && <VPDTooltip />}
                                      {sensorLabel === "Evapotranspiration" && (
                                        <EvapotranspirationToolTip />
                                      )}
                                    </div>
                                  </div>
                                  {sensorDetails.map(
                                    (sensor: SensorType, index: number) => {
                                      const currentParameter =
                                        sensor.parameters.find(
                                          (parameter) =>
                                            parameter.uiLabel === sensorLabel
                                        );
                                      return (
                                        <div
                                          key={sensor.id}
                                          style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            fontWeight: "600",
                                            flexWrap: "wrap",
                                          }}
                                          className={`cursor_pointer ${
                                            !isManualSensorPresent
                                              ? "isSensorManualColor"
                                              : sensor.isManual ||
                                                !sensor.zoneId
                                              ? "isSensorManualColor"
                                              : "isSensorAutomativeColor"
                                          }`}
                                        >
                                          <div>
                                            {`${sensorLabel} ${index + 1}`} :
                                          </div>
                                          <div>
                                            {!currentParameter?.currentValue &&
                                              "-"}
                                            {currentParameter?.currentValue &&
                                              !isSensorDefective(
                                                currentParameter.parameterId,
                                                Number(
                                                  currentParameter.currentValue
                                                )
                                              ) && (
                                                <div>
                                                  {
                                                    currentParameter.currentValue
                                                  }{" "}
                                                  {getSensorUnit(
                                                    currentParameter.unit
                                                  )}
                                                </div>
                                              )}

                                            {currentParameter?.currentValue &&
                                              isSensorDefective(
                                                currentParameter.parameterId,
                                                Number(
                                                  currentParameter.currentValue
                                                )
                                              ) && (
                                                <span style={{ color: "red" }}>
                                                  {getTranslation(
                                                    "global.defective"
                                                  )}
                                                </span>
                                              )}
                                          </div>
                                        </div>
                                      );
                                    }
                                  )}
                                </div>
                              );
                            }
                          )}
                        </div>

                        <Divider />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className={`${
                    isSidebarOpen
                      ? "card-container-responsive"
                      : "card-container"
                  }`}
                >
                  {Object.keys(sensorData).map((sensorName) => (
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
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {sensorName}
                        <div style={{ marginLeft: "auto" }}>
                          {sensorName === "VPD" && <VPDTooltip />}
                          {sensorName === "Evapotranspiration" && (
                            <EvapotranspirationToolTip />
                          )}
                        </div>
                      </div>

                      <div>
                        {sensorData[sensorName].map(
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
                                }}
                                className={`${
                                  !isManualSensorPresent
                                    ? "isSensorManualColor"
                                    : sensor.isManual || !sensor.zoneId
                                    ? "isSensorManualColor"
                                    : "isSensorAutomativeColor"
                                }`}
                              >
                                <div>{`${sensorName} ${index + 1}`} :</div>
                                <div>
                                  {!currentParameter?.currentValue && "-"}
                                  {currentParameter?.currentValue &&
                                    !isSensorDefective(
                                      currentParameter.parameterId,
                                      Number(currentParameter.currentValue)
                                    ) && (
                                      <div>
                                        {currentParameter.currentValue}{" "}
                                        {getSensorUnit(currentParameter.unit)}
                                      </div>
                                    )}

                                  {currentParameter?.currentValue &&
                                    isSensorDefective(
                                      currentParameter.parameterId,
                                      Number(currentParameter.currentValue)
                                    ) && (
                                      <span style={{ color: "red" }}>
                                        {getTranslation("global.defective")}
                                      </span>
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
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ZoneSensor;
