import Button from "@/components/common/button";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { getTranslation } from "@/translation/i18n";

import {
  CloseOutlined,
  LoadingOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Divider, Flex, Modal, Spin, Tooltip } from "antd";
import React, { useEffect, useState } from "react";
import requestingSelector from "@/redux/requesting/requestingSelector";
import LineGraph from "@/pages/polyhouse/polyhouseDetails/Components/Sensor/lineGraph";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { removeByActionType } from "@/redux/error/errorAction";
import BarGraph from "./barGraph";
import dayjs from "dayjs";
import { dateWithTimeFormat } from "@/pages/polyhouse/utills";
import StackedBarGraph from "./stackedBarGraph";
// import dayjs from "dayjs";
// import { dateWithTimeFormat } from "@/pages/polyhouse/utills";

const selectError = makeSelectErrorModel();

interface SensorGraphProps {
  isOpen: boolean;
  onClose: () => void;
  sensor: any;
}

const cumulativeGraphParameterIds = ["PMNETFLOW123", "PMENERGY123"];
const stackedGraphParameterIds = ["PMRAIN4M5N6O"];

const SensorGraph: React.FC<SensorGraphProps> = ({
  isOpen,
  onClose,
  sensor,
}) => {
  const [isRefresh, setIsRefresh] = useState(false);

  const dispatch = useAppDispatch();
  const weatherStationGraph = useAppSelector(
    DashboardSelectors.SelectWeatherStationGraph
  );

  const error = useAppSelector((state) =>
    selectError(
      state,
      DashboardActions.REQUEST_WEATHER_STATION_GRAPH_DATA_FINISHED
    )
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DashboardActions.REQUEST_WEATHER_STATION_GRAPH_DATA,
    ])
  );

  const [duration, setDuration] = useState("24");

  const handleCloseModal = () => {
    onClose();
    setDuration("24");
  };

  const handleRefresh = () => {
    dispatch(
      DashboardActions.requestWeatherStationGraphData({
        duration: +duration,
        sensorId: sensor?.sensorId,
        parameterId: sensor?.parameterId,
        isStacked: stackedGraphParameterIds.includes(sensor?.parameterId),
        isCumulative:
          cumulativeGraphParameterIds.includes(sensor?.parameterId) &&
          duration === "168",
      })
    );
  };

  useEffect(() => {
    return () => {
      dispatch(
        removeByActionType(
          DashboardActions.REQUEST_WEATHER_STATION_GRAPH_DATA_FINISHED
        )
      );
    };
  }, []);

  const handleChangeDuration = (changeDuration: string) => {
    if (changeDuration !== duration) {
      setDuration(changeDuration);

      dispatch(
        DashboardActions.requestWeatherStationGraphData({
          duration: +changeDuration,
          sensorId: sensor?.sensorId,
          parameterId: sensor?.parameterId,
          isStacked: stackedGraphParameterIds.includes(sensor?.parameterId),
          isCumulative:
            cumulativeGraphParameterIds.includes(sensor?.parameterId) &&
            changeDuration === "168",
        })
      );
    }
  };

  useEffect(() => {
    if (isOpen) {
      dispatch(
        DashboardActions.requestWeatherStationGraphData({
          duration: +duration,
          sensorId: sensor?.sensorId,
          parameterId: sensor?.parameterId,
          isStacked: stackedGraphParameterIds.includes(sensor?.parameterId),
        })
      );
      setIsRefresh(isRefresh);
    }
  }, [isOpen]);

  const getDurationLabel = (duration: string) => {
    switch (duration) {
      case "1":
        return "1Hr";
      case "4":
        return "4Hr";
      case "12":
        return "12Hr";
      case "24":
        return "1D";
      case "72":
        return "3D";
      case "168":
        return "1W";
      case "336":
        return "2W";
      case "504":
        return "3W";
      case "720":
        return "1 month";
      default:
        return "";
    }
  };

  // const durationOptions = [
  //   { value: "1", label: "1 hour" },
  //   { value: "4", label: "4 hours" },
  //   { value: "12", label: "12 hours" },
  //   { value: "24", label: "24 hours" },
  //   { value: "72", label: "3 days" },
  //   { value: "168", label: "1 week" },
  //   { value: "336", label: "2 weeks" },
  //   { value: "504", label: "3 weeks" },
  //   { value: "720", label: "1 month" },
  // ];

  return (
    <Modal
      title={
        <div className="sensor-graph-modal__header">
          <span className="sensor-graph-modal__title">{`${
            sensor?.uiLabel || ""
          } Graph`}</span>
        </div>
      }
      open={isOpen}
      onCancel={handleCloseModal}
      closeIcon={<CloseOutlined />}
      footer={null}
      destroyOnClose
      width="90%"
      style={{ maxWidth: "1200px" }}
    >
      <div className="sensor-graph">
        <div className="sensor-graph-header" style={{ marginTop: "20px" }}>
          <div>
            {cumulativeGraphParameterIds.includes(sensor?.parameterId) &&
              weatherStationGraph &&
              weatherStationGraph?.values &&
              weatherStationGraph.values.length > 0 && (
                <div style={{ fontWeight: "600" }}>
                  {`Total ${sensor?.uiLabel || ""} in last ${getDurationLabel(
                    duration
                  )}`}
                  :{" "}
                  <span style={{ color: "#00796b" }}>
                    {weatherStationGraph?.cumulativeData?.values
                      ? weatherStationGraph.cumulativeData.values
                          .reduce(
                            (sum: number, value: number) => sum + value,
                            0
                          )
                          .toFixed(2)
                      : (
                          weatherStationGraph.values[
                            weatherStationGraph.values.length - 1
                          ] - weatherStationGraph.values[0]
                        ).toFixed(2)}{" "}
                    {sensor?.unit}
                  </span>
                </div>
              )}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              justifyContent: "flex-end",
            }}
          >
            <Button
              type="default"
              label="1D"
              onClick={() => handleChangeDuration("24")}
              className={` header-button-width ${
                duration === "24" ? "activeBtn" : ""
              }`}
              data-testid="graph-24Hr-button"
            />
            <Button
              type="default"
              label="3D"
              onClick={() => handleChangeDuration("72")}
              className={` header-button-width ${
                duration === "72" ? "activeBtn" : ""
              }`}
              data-testid="graph-3D-button"
            />
            <Button
              type="default"
              label="1W"
              onClick={() => handleChangeDuration("168")}
              className={` header-button-width ${
                duration === "168" ? "activeBtn" : ""
              }`}
              data-testid="graph-1W-button"
            />
            <Button
              type="default"
              label="2W"
              onClick={() => handleChangeDuration("336")}
              className={` header-button-width ${
                duration === "336" ? "activeBtn" : ""
              }`}
              data-testid="graph-2W-button"
            />
            <Button
              type="default"
              label="3W"
              onClick={() => handleChangeDuration("504")}
              className={` header-button-width ${
                duration === "504" ? "activeBtn" : ""
              }`}
              data-testid="graph-3W-button"
            />
            <Button
              type="default"
              label="1M"
              onClick={() => handleChangeDuration("720")}
              className={` header-button-width ${
                duration === "720" ? "activeBtn" : ""
              }`}
              data-testid="graph-1M-button"
            />
            {/* <Select
              defaultValue="1 hour"
              value={duration}
              onChange={handleChangeDuration}
              options={durationOptions}
              style={{ width: 120 }}
            /> */}
            <Flex gap={20}>
              <Tooltip title={getTranslation("global.refresh")}>
                <Button
                  className="refreshButton"
                  loading={loading}
                  icon={<ReloadOutlined />}
                  label={""}
                  data-testid="graph-refresh-button"
                  type="default"
                  onClick={handleRefresh}
                />
              </Tooltip>
            </Flex>
          </div>
        </div>

        {loading && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              height: "50px",
              alignItems: "center",
            }}
          >
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </div>
        )}

        {!loading &&
          weatherStationGraph &&
          weatherStationGraph.labels &&
          weatherStationGraph.labels.length > 0 && (
            <div>
              {!weatherStationGraph.stackedData && (
                <LineGraph
                  labels={weatherStationGraph.labels}
                  values={weatherStationGraph.values}
                  unit={weatherStationGraph.unit || ""}
                />
              )}

              {weatherStationGraph.cumulativeData && (
                <div>
                  <Divider
                    style={{
                      margin: "10px 0px",
                    }}
                  />
                  <div
                    style={{ marginTop: "20px", fontWeight: "600" }}
                  >{`Weekly breakdown of ${sensor?.uiLabel}`}</div>
                  <BarGraph
                    labels={weatherStationGraph.cumulativeData.labels.map(
                      (label: string) => dayjs(label).format(dateWithTimeFormat)
                    )}
                    values={weatherStationGraph.cumulativeData.values}
                    unit={weatherStationGraph.unit || ""}
                  />
                </div>
              )}

              {weatherStationGraph.stackedData && (
                <StackedBarGraph
                  datasets={weatherStationGraph.stackedData}
                  labels={weatherStationGraph.stackedLabels}
                  unit={weatherStationGraph.unit || ""}
                />
              )}
            </div>
          )}

        {error && <FullAlertError error={error} />}

        {!error &&
          weatherStationGraph &&
          weatherStationGraph.values.length === 0 &&
          weatherStationGraph.labels.length === 0 && (
            <div
              style={{
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "250px",
                color: "gray",
              }}
            >
              {getTranslation("global.noData")}
            </div>
          )}

        {!error &&
          weatherStationGraph &&
          weatherStationGraph.stackedLabels &&
          weatherStationGraph.stackedLabels.length === 0 &&
          weatherStationGraph.values.length !== 0 &&
          weatherStationGraph.labels.length !== 0 && (
            <div
              style={{
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "250px",
                color: "gray",
              }}
            >
              {getTranslation("global.noData")}
            </div>
          )}
      </div>
    </Modal>
  );
};

export default SensorGraph;
