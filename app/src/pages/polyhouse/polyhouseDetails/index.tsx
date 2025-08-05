// import ScrollWrapper from "@/components/common/ScrollWrapper";
import ComponentData from "./Components/Sensor/component";
import Sensor from "./Components/Sensor/sensor";
import TaskDetails from "./Components/Task/taskDetails";
import PolyhouseHeader from "./polyhouseHeader";
import "./style.scss";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { useEffect } from "react";
import PolyhouseActions from "@/redux/polyhouse/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { Spin, Tabs } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import FarmSelectors from "@/redux/farm/farmSelectors";
import FarmActions from "@/redux/farm/action";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import ScrollWrapper from "@/components/common/ScrollWrapper";
import routePaths from "@/config/routePaths";
import { Polyhouse } from "../types";
import { getTranslation } from "@/translation/i18n";
import Controls from "./Components/controls";
import DosingSensors from "./Components/dosing/dosingSensors";
import { ZoneType } from "@/pages/devices/types";
import { removeByActionType } from "@/redux/error/errorAction";
import { createAction } from "@/utilities/actionUtility";

const selectError = makeSelectErrorModel();

const PolyhouseDetails = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const param = useParams();
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_POLYHOUSE,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_POLYHOUSE_FINISHED)
  );
  const sensorError = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED
    )
  );

  const componentError = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED
    )
  );

  const handleTabChange = () => {
    dispatch(
      removeByActionType(PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
    );
  };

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

  useEffect(() => {
    if (!selectedPolyhouse && param.polyhouseId && selectedFarmId) {
      dispatch(PolyhouseActions.requestPolyhouse(param.polyhouseId));
      dispatch(PolyhouseActions.requestBatchCount(param.polyhouseId));
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedPolyhouse && !selectedPolyhouse.controls) {
      dispatch(PolyhouseActions.setSelectedPolyhouse(null));
      dispatch(
        PolyhouseActions.requestPolyhouse(selectedPolyhouse.polyhouseId)
      );
    }
  }, [selectedPolyhouse]);

  const oldDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <Sensor />,
    },
    {
      key: "2",
      label: getTranslation("polyhouse.polyhouseDetails.components"),
      children: <ComponentData />,
    },
    {
      key: "3",
      label: getTranslation("global.tasks"),
      children: (
        <TaskDetails
          areaId={selectedPolyhouse ? selectedPolyhouse.polyhouseId : ""}
        />
      ),
    },
  ];

  const newDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <Sensor />,
    },
    {
      key: "2",
      label: getTranslation("global.dosing"),
      children: <DosingSensors area={ZoneType.POLYHOUSE} />,
    },
    {
      key: "3",
      label: getTranslation("global.controls"),
      children: <Controls />,
    },
    // {
    //   key: "4",
    //   label: "CCTV surveillance",
    //   children: <Camera />,
    // },
    {
      key: "4",
      label: getTranslation("global.tasks"),
      children: <TaskDetails areaId={selectedPolyhouse?.polyhouseId} />,
    },
  ];

  useEffect(() => {
    return () => {
      dispatch(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED,
          []
        )
      );
    };
  }, []);

  return (
    <>
      {loading && (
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
      {error && <FullAlertError error={error} />}
      {!error && !loading && selectedPolyhouse && (
        <>
          <ScrollWrapper maxHeight={`${window.innerHeight - 100}px`}>
            <div>
              <PolyhouseHeader />
            </div>
            {sensorError && (
              <div style={{ paddingTop: "15px" }}>
                <FullAlertError error={sensorError} />
              </div>
            )}
            {componentError && (
              <div style={{ paddingTop: "15px" }}>
                <FullAlertError error={componentError} />
              </div>
            )}
            <div style={{ marginTop: "10px" }}>
              <Tabs
                defaultActiveKey="1"
                onChange={handleTabChange}
                items={
                  selectedFarm.deviceIds && selectedFarm.deviceIds.length > 0
                    ? newDeviceTabs
                    : oldDeviceTabs
                }
              />
            </div>
          </ScrollWrapper>
        </>
      )}
    </>
  );
};

export default PolyhouseDetails;
