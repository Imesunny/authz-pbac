import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Graph, Sensor } from "@/pages/polyhouse/types";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { RootState } from "@/redux/store";
import { Divider, Spin } from "antd";
import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";
import SensorGraph from "./sensorGraph";
import { useParams } from "react-router-dom";
import Modal from "@/components/ui/modal";
import { useEffect, useRef } from "react";

const SensorModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const param = useParams();
  const dispatch = useAppDispatch();
  const hasCalledHandleGetData = useRef(false);
  const sensorName = useAppSelector(PolyhouseSelectors.SelectSensorName);
  const sensor = useAppSelector(PolyhouseSelectors.SelectSensorData);
  const component = useAppSelector(PolyhouseSelectors.SelectComponentData);
  const nurserySensor = useAppSelector(
    PolyhouseSelectors.SelectNurserySensorsForGraph
  );
  const nurseryComponent = useAppSelector(
    PolyhouseSelectors.SelectNurseryComponentData
  );
  const zoneSensor = useAppSelector(
    PolyhouseSelectors.SelectZoneSensorsForGraph
  );
  const ZoneComponent = useAppSelector(
    PolyhouseSelectors.SelectZoneComponentData
  );
  const requestLoading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_POLYHOUSE,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY,
    ])
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.REQUEST_GRAPH_DATA])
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

  const handleCloseModal = () => {
    hasCalledHandleGetData.current = false;
    onClose();
  };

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
    if (sensorDetails && !hasCalledHandleGetData.current && isOpen) {
      handleGetData("24");
      hasCalledHandleGetData.current = true;
    }
  }, [sensorDetails, isOpen]);

  return (
    <div>
      <Modal
        title={
          <div className="sensor-graph-modal__header">
            <span className="sensor-graph-modal__title">{`${
              sensorName || ""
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
          sensorDetails.map((sensor: Sensor, idx: number) => {
            const selectedParameter = sensor.parameters.find(
              (parameter) => parameter.uiLabel === sensorName
            );
            return (
              <div key={sensor.sensorId}>
                {selectedParameter && selectedParameter.isGraph && (
                  <div>
                    <SensorGraph
                      sensor={sensor}
                      paramId={
                        param.zoneId || param.nurseryId || param.polyhouseId
                      }
                      loading={loading}
                      graph={graph}
                      isVpd={sensorName === "VPD"}
                      parameter={selectedParameter}
                      idx={idx + 1}
                    />

                    {sensorDetails.length !== idx + 1 && <Divider />}
                  </div>
                )}
              </div>
            );
          })}
      </Modal>
    </div>
  );
};

export default SensorModal;
