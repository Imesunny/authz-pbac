import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { Graph, Polyhouse, Schedule, Sensor } from "@/pages/polyhouse/types";
import { RootState } from "@/redux/store";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FarmSelectors from "@/redux/farm/farmSelectors";
import Card from "@/components/ui/card";
import SensorGraph from "./sensorGraph";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
import { Empty, Popconfirm, Space, Spin } from "antd";
import { IoClose } from "react-icons/io5";
import "./style.scss";
import routePaths from "@/config/routePaths";
import { getTranslation } from "@/translation/i18n";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AddSchedule from "./addSchedule";
import EditableScheduleField from "./editableSchedule";
import dayjs from "dayjs";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { userDefineFieldType } from "@/components/common/UserDefineField/UserDefineFields";
import SensorDetailsInfo from "./sensorDetailsInfo";
import ComponentDetailsInfo from "./componentDetailsInfo";

const selectError = makeSelectErrorModel();

const convertBackendTime = (time: number): dayjs.Dayjs => {
  const timeStr = time.toFixed(2).replace(".", ":");

  return dayjs(timeStr, "HH:mm");
};

const SensorDetails = () => {
  const navigate = useNavigate();
  const hasCalledHandleGetData = useRef(false);
  const dispatch = useAppDispatch();
  const param = useParams();
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );
  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";
  const sensorName = useAppSelector(PolyhouseSelectors.SelectSensorName);
  const sensor = useAppSelector(PolyhouseSelectors.SelectSensorData);
  const component = useAppSelector(PolyhouseSelectors.SelectComponentData);
  const nurserySensor = useAppSelector(
    PolyhouseSelectors.SelectNurserySensorsForGraph
  );
  const nurseryComponent = useAppSelector(
    PolyhouseSelectors.SelectNurseryComponentData
  );

  const deleteScheduleError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.ADD_SCHEDULE_FINISHED)
  );

  const requestLoading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_POLYHOUSE,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY,
    ])
  );

  const zoneSensor = useAppSelector(
    PolyhouseSelectors.SelectZoneSensorsForGraph
  );
  const ZoneComponent = useAppSelector(
    PolyhouseSelectors.SelectZoneComponentData
  );

  const sensorDetails =
    sensor?.[sensorName] ||
    component?.[sensorName] ||
    nurserySensor?.[sensorName] ||
    nurseryComponent?.[sensorName] ||
    zoneSensor?.[sensorName] ||
    ZoneComponent?.[sensorName];

  const graph: { [k: string]: Graph } | null = useAppSelector(
    (state: RootState) => PolyhouseSelectors.SelectGraph(state)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.REQUEST_GRAPH_DATA])
  );

  const handleGetData = (duration: string) => {
    dispatch(
      PolyhouseActions.requestGraphData(
        sensorDetails,
        duration,
        param.zoneId || param.nurseryId || param.polyhouseId,
        sensorName === "VPD",
        sensorName
      )
    );
  };

  useEffect(() => {
    if (sensorDetails && !hasCalledHandleGetData.current) {
      handleGetData("24");
      hasCalledHandleGetData.current = true;
    }
  }, [sensorDetails]);

  const pageRefresh = () => {
    if (selectedFarmId) {
      switch (true) {
        case !!param.zoneId:
          if (param.polyhouseId) {
            dispatch(PolyhouseActions.requestPolyhouse(param.polyhouseId));
            dispatch(
              PolyhouseActions.requestZoneSensorData(
                param.zoneId,
                selectedFarm?.device?.deviceId
              )
            );
            dispatch(PolyhouseActions.requestZoneComponentData(param.zoneId));
          }
          break;
        case !!param.nurseryId:
          if (param.polyhouseId) {
            dispatch(PolyhouseActions.requestPolyhouse(param.polyhouseId));
            dispatch(
              PolyhouseActions.requestNurserySensorData(
                param.nurseryId,
                selectedFarm?.device?.deviceId
              )
            );
            dispatch(
              PolyhouseActions.requestNurseryComponentData(param.nurseryId)
            );
          }
          break;
        case !!param.polyhouseId:
          dispatch(PolyhouseActions.requestPolyhouse(param.polyhouseId));
          dispatch(
            PolyhouseActions.requestSensorData(
              param.polyhouseId,
              selectedFarm?.device?.deviceId
            )
          );
          dispatch(PolyhouseActions.requestComponentData(param.polyhouseId));
          break;
        default:
          break;
      }
    }

    if (!sensorName && param.sensorName) {
      dispatch(PolyhouseActions.setSelectedSensor(param.sensorName));
    }
  };

  const handleClose = () => {
    switch (true) {
      case !!param.zoneId:
        if (param.polyhouseId) {
          navigate(
            isFarmTypeOpen
              ? routePaths.plotZoneDetails
                  .replace(":polyhouseId", param.polyhouseId)
                  .replace(":zoneId", param.zoneId)
              : routePaths.zoneDetails
                  .replace(":polyhouseId", param.polyhouseId)
                  .replace(":zoneId", param.zoneId)
          );
        }
        break;
      case !!param.nurseryId:
        if (param.polyhouseId) {
          navigate(
            routePaths.nurseryDetails
              .replace(":polyhouseId", param.polyhouseId)
              .replace(":nurseryId", param.nurseryId)
          );
        }
        break;
      case !!param.polyhouseId:
        navigate(
          isFarmTypeOpen
            ? routePaths.plotDetails.replace(":polyhouseId", param.polyhouseId)
            : routePaths.polyhouseDetails.replace(
                ":polyhouseId",
                param.polyhouseId
              )
        );
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    pageRefresh();
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedPolyhouse) {
      const isPolyhousesAreOfSameFarmId = selectedFarm.polyhouses.find(
        (polyhouse: Polyhouse) =>
          polyhouse.polyhouseId === selectedPolyhouse.polyhouseId
      );
      if (!isPolyhousesAreOfSameFarmId)
        navigate(isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse);
    }
  }, [selectedPolyhouse, selectedFarm]);

  return (
    <div>
      <div className="sensor-details-container shadow-box">
        <div className="sensor-details-header">
          <div
            className="heading1"
            style={{ fontWeight: 600, paddingLeft: "12px" }}
          >
            {sensorName}
          </div>
          <IoClose
            className="close-icon"
            data-testid="sensorDetails-close-button"
            onClick={handleClose}
          />
        </div>
      </div>
      {(requestLoading || !sensorDetails) && (
        <span
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "10vh",
          }}
        >
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {!requestLoading &&
        sensorDetails &&
        sensorDetails.map((sensor: Sensor, index: number) => {
          const selectedParameter = sensor.parameters.find(
            (parameter) => parameter.uiLabel === sensorName
          );
          return (
            <Card
              key={sensor.sensorId}
              className="sensor-card shadow-box"
              title={`${sensorName} ${index + 1}`}
            >
              <div className="sensor-content">
                {selectedParameter && selectedParameter.isGraph && (
                  <SensorGraph
                    sensor={sensor}
                    paramId={
                      param.zoneId || param.nurseryId || param.polyhouseId
                    }
                    loading={loading}
                    graph={graph}
                    isVpd={sensorName === "VPD"}
                    parameter={selectedParameter}
                  />
                )}
                <div style={{ flexGrow: "1" }}>
                  <div className="sensor-content">
                    {sensorDetails && selectedParameter && (
                      <div
                        className={`${
                          sensor.parameters[0].isGraph
                            ? "sensor-graph-info"
                            : "sensor-info"
                        }`}
                      >
                        <span className="heading3" style={{ fontWeight: 600 }}>
                          {getTranslation(
                            "polyhouse.polyhouseDetails.sensorDetails.basicDetails"
                          )}
                        </span>
                        <div style={{ marginTop: "10px" }}>
                          {selectedParameter.isGraph ? (
                            <SensorDetailsInfo
                              parameter={selectedParameter}
                              sensor={sensor}
                            />
                          ) : (
                            <ComponentDetailsInfo
                              parameter={selectedParameter}
                              sensor={sensor}
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {sensorDetails &&
                      selectedParameter &&
                      selectedParameter.isSchedule && (
                        <div className="sensor-schedule">
                          {deleteScheduleError && (
                            <FullAlertError error={deleteScheduleError} />
                          )}
                          <div>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <span
                                className="heading3"
                                style={{ fontWeight: 600 }}
                              >
                                {getTranslation(
                                  "polyhouse.polyhouseDetails.sensorDetails.schedule"
                                )}
                              </span>
                              <div>
                                <AddSchedule
                                  schedule={selectedParameter.schedule}
                                  sensorId={sensor.sensorId}
                                  parameterId={selectedParameter.parameterId}
                                />
                              </div>
                            </div>
                            {selectedParameter.schedule &&
                            selectedParameter.schedule.length > 0 ? (
                              <div>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    marginTop: "10px",
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr 1fr 0.5fr",
                                    gap: "5px",
                                  }}
                                >
                                  <div>
                                    {getTranslation(
                                      "polyhouse.polyhouseDetails.sensorDetails.startTime"
                                    )}
                                  </div>
                                  <div>
                                    {getTranslation(
                                      "polyhouse.polyhouseDetails.sensorDetails.stopTime"
                                    )}
                                  </div>
                                  <div>
                                    {getTranslation(
                                      "polyhouse.polyhouseDetails.sensorDetails.duration"
                                    )}
                                  </div>
                                  <div>
                                    {getTranslation(
                                      "polyhouse.polyhouseDetails.sensorDetails.active"
                                    )}
                                  </div>
                                </div>
                                {selectedParameter &&
                                  selectedParameter.schedule &&
                                  selectedParameter.schedule.map(
                                    (sch: Schedule) => (
                                      <div
                                        style={{
                                          display: "grid",
                                          gridTemplateColumns:
                                            "1fr 1fr 1fr 0.5fr",
                                          position: "relative",

                                          marginTop: "5px",
                                        }}
                                      >
                                        <div>
                                          <EditableScheduleField
                                            fieldName="startTime"
                                            value={convertBackendTime(
                                              sch.startTime
                                            )}
                                            type={userDefineFieldType.TIME}
                                            schedule={sch}
                                            sensorId={sensor.sensorId}
                                            parameterId={
                                              sensor.parameters[0].parameterId
                                            }
                                            sensorName={sensorName}
                                          >
                                            {convertBackendTime(
                                              sch.startTime
                                            ).format("h:mm A")}
                                          </EditableScheduleField>
                                        </div>
                                        <div>
                                          <EditableScheduleField
                                            fieldName="stopTime"
                                            value={convertBackendTime(
                                              sch.stopTime
                                            )}
                                            type={userDefineFieldType.TIME}
                                            schedule={sch}
                                            sensorId={sensor.sensorId}
                                            parameterId={
                                              sensor.parameters[0].parameterId
                                            }
                                            sensorName={sensorName}
                                          >
                                            {convertBackendTime(
                                              sch.stopTime
                                            ).format("h:mm A")}
                                          </EditableScheduleField>
                                        </div>
                                        <div>{sch.duration || "-"}</div>
                                        <div>
                                          <Space style={{ padding: 3 }}>
                                            <Popconfirm
                                              title={getTranslation(
                                                "global.areYouSure"
                                              )}
                                              okText={getTranslation(
                                                "global.yes"
                                              )}
                                              cancelText={getTranslation(
                                                "global.cancel"
                                              )}
                                              onConfirm={() =>
                                                dispatch(
                                                  PolyhouseActions.deleteSchedule(
                                                    sensor.sensorId,
                                                    sensor.parameters[0]
                                                      .parameterId,
                                                    sch.id
                                                  )
                                                )
                                              }
                                            >
                                              <DeleteOutlined
                                                style={{ color: "red" }}
                                                className="cursor_pointer"
                                              />
                                            </Popconfirm>
                                          </Space>
                                        </div>
                                      </div>
                                    )
                                  )}
                              </div>
                            ) : (
                              <Empty />
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
    </div>
  );
};

export default SensorDetails;
