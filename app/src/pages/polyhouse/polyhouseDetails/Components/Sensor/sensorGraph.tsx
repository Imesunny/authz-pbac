import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import { getTranslation } from "@/translation/i18n";
import { Flex, Spin } from "antd";
import LineGraph from "./lineGraph";
import { useState } from "react";
import PolyhouseActions from "@/redux/polyhouse/action";
import { ReloadOutlined, LoadingOutlined } from "@ant-design/icons";
import { Graph, Parameter, Sensor } from "@/pages/polyhouse/types";
import "./style.scss";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { isSensorDefective } from "@/pages/polyhouse/utils";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";

const selectError = makeSelectErrorModel();

interface SensorGraphProps {
  sensor: Sensor;
  loading: boolean;
  graph: { [k: string]: Graph } | null;
  paramId: string | undefined;
  isVpd: boolean;
  parameter: Parameter;
  idx?: number;
}

const SensorGraph = ({
  sensor,
  loading,
  graph,
  paramId,
  isVpd,
  parameter,
  idx,
}: SensorGraphProps) => {
  const dispatch = useAppDispatch();
  const [duration, setDuration] = useState("24");

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_GRAPH_DATA_FINISHED)
  );

  const handleRefresh = () => {
    dispatch(
      PolyhouseActions.requestGraphData(
        [sensor],
        duration,
        paramId,
        isVpd,
        parameter.uiLabel
      )
    );
  };

  const handleChangeDuration = (changeDuration: string) => {
    if (changeDuration !== duration) {
      setDuration(changeDuration);
      dispatch(
        PolyhouseActions.requestGraphData(
          [sensor],
          changeDuration,
          paramId,
          isVpd,
          parameter.uiLabel
        )
      );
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
    <div
      className="sensor-graph-container"
      data-testid="sensor-graph-container"
    >
      {error && <FullAlertError error={error} />}
      {!isSensorDefective(
        parameter.parameterId,
        Number(parameter.currentValue)
      ) && (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <h3>
              {parameter.uiLabel} {idx ? `${idx}` : ""}
            </h3>
            <div className="sensor-graph-header">
              {/* <Button
                type="default"
                label="1Hr"
                onClick={() => handleChangeDuration("1")}
                className={` header-button-width ${
                  duration === "1" ? "activeBtn" : ""
                }`}
                data-testid="graph-1Hr-button"
              />
              <Button
                type="default"
                label="4Hr"
                onClick={() => handleChangeDuration("4")}
                className={` header-button-width ${
                  duration === "4" ? "activeBtn" : ""
                }`}
                data-testid="graph-4Hr-button"
              />
              <Button
                type="default"
                label="12Hr"
                onClick={() => handleChangeDuration("12")}
                className={` header-button-width ${
                  duration === "12" ? "activeBtn" : ""
                }`}
                data-testid="graph-12Hr-button"
              /> */}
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
                    loading={false}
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
                minHeight: "250px",
                alignItems: "center",
              }}
            >
              <Spin indicator={<LoadingOutlined spin />} size="large" />
            </div>
          )}
          {!loading &&
            graph &&
            graph?.[sensor.sensorId] &&
            graph?.[sensor.sensorId].values.length > 0 &&
            graph?.[sensor.sensorId].labels.length > 0 && (
              <div className="line-graph">
                <LineGraph
                  labels={graph?.[sensor.sensorId].labels}
                  values={graph?.[sensor.sensorId].values}
                  unit={graph?.[sensor.sensorId].unit || ""}
                />
              </div>
            )}
          {!error &&
            graph &&
            graph?.[sensor.sensorId] &&
            graph?.[sensor.sensorId].values.length === 0 &&
            graph?.[sensor.sensorId].labels.length === 0 && (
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
        </>
      )}

      {isSensorDefective(
        parameter.parameterId,
        Number(parameter.currentValue)
      ) && (
        <div
          style={{
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "red",
            minHeight: "250px",
          }}
        >
          {getTranslation("global.defectiveSensor")}
        </div>
      )}
    </div>
  );
};

export default SensorGraph;
