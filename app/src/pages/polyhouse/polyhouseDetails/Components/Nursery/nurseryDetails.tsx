import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import NurseryDetailsHeader from "./nurseryDetailsHeader";
import NurserySensor from "./nurserySensor";
import NurseryComponent from "./nurseryComponentData";
import TaskDetails from "../Task/taskDetails";
import { useNavigate, useParams } from "react-router-dom";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import FarmActions from "@/redux/farm/action";
import { useEffect, useState } from "react";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin, Tabs } from "antd";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import ScrollWrapper from "@/components/common/ScrollWrapper";
import { Nursery, Polyhouse } from "@/pages/farm/types";
import routePaths from "@/config/routePaths";
import "../../style.scss";
import { getTranslation } from "@/translation/i18n";
import DosingSensors from "../dosing/dosingSensors";
import { ZoneType } from "@/pages/devices/types";
import Controls from "../controls";
import { removeByActionType } from "@/redux/error/errorAction";
import { createAction } from "@/utilities/actionUtility";
import NurserySideBar from "./nurserySideBar";

const selectError = makeSelectErrorModel();

const NurseryDetails = () => {
  const navigate = useNavigate();
  const selectedNursery = useAppSelector(
    PolyhouseSelectors.SelectSelectedNursery
  );
  const dispatch = useAppDispatch();
  const param = useParams();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
      PolyhouseActions.REQUEST_ZONE,
    ])
  );

  const handleTabChange = () => {
    dispatch(
      removeByActionType(PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
    );
  };

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_NURSERY_FINISHED)
  );

  const sensorError = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY_FINISHED
    )
  );

  const componentError = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_NURSERY_FINISHED
    )
  );

  useEffect(() => {
    if (
      !selectedNursery &&
      param.polyhouseId &&
      selectedFarmId &&
      param.nurseryId
    ) {
      const polyhouseId = param.polyhouseId;
      const nurseryId = param.nurseryId;
      dispatch(
        PolyhouseActions.requestPolyhouse(param.polyhouseId, () => {
          dispatch(PolyhouseActions.requestNursery(polyhouseId, nurseryId));
        })
      );
    }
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

  useEffect(() => {
    if (
      selectedNursery &&
      !selectedNursery.controls &&
      param.polyhouseId &&
      param.nurseryId
    ) {
      const polyhouseId = param.polyhouseId;
      const nurseryId = param.nurseryId;
      dispatch(PolyhouseActions.setSelectedNursery(null));
      dispatch(PolyhouseActions.setSelectedPolyhouse(null));
      dispatch(
        PolyhouseActions.requestPolyhouse(param.polyhouseId, () => {
          dispatch(PolyhouseActions.requestNursery(polyhouseId, nurseryId));
        })
      );
    }
  }, [selectedNursery]);

  const oldDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <NurserySensor isSidebarOpen={isSidebarOpen} />,
    },
    {
      key: "2",
      label: getTranslation("polyhouse.polyhouseDetails.components"),
      children: <NurseryComponent />,
    },
    {
      key: "3",
      label: getTranslation("global.tasks"),
      children: <TaskDetails areaId={selectedNursery?.nurseryId} />,
    },
  ];

  const newDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <NurserySensor isSidebarOpen={isSidebarOpen} />,
    },
    {
      key: "2",
      label: "Dosing",
      children: <DosingSensors area={ZoneType.NURSERY} />,
    },
    {
      key: "3",
      label: "Controls",
      children: <Controls />,
    },
    {
      key: "4",
      label: getTranslation("global.tasks"),
      children: <TaskDetails areaId={selectedNursery?.nurseryId} />,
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

  useEffect(() => {
    if (selectedNursery && param.nurseryId !== selectedNursery.nurseryId) {
      const selectedNursery = selectedPolyhouse.nurseries.find(
        (nursery: Nursery) => nursery.nurseryId === param.nurseryId
      );
      if (selectedNursery)
        dispatch(PolyhouseActions.setSelectedNursery(selectedNursery));
      else
        navigate(
          isFarmTypeOpen
            ? routePaths.plotZones.replace(
                ":polyhouseId",
                selectedPolyhouse.polyhouseId
              )
            : routePaths.zones.replace(
                ":polyhouseId",
                selectedPolyhouse.polyhouseId
              )
        );
    }
  }, [param.nurseryId, selectedNursery]);

  useEffect(() => {
    if (param.nurseryId) {
      setIsSidebarOpen(false);
    }
  }, [param.nurseryId]);

  return (
    <ScrollWrapper maxHeight={`${window.innerHeight - 100}px`}>
      <div
        style={{
          display: "flex",
          width: "100%",
          gap: isSidebarOpen ? "10px" : "0px",
        }}
      >
        <div style={{ width: "100%" }}>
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
          {selectedNursery && (
            <div>
              <NurseryDetailsHeader
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
              />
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
                {/* <Tabs
                defaultActiveKey="1"
                items={[
                  {
                    key: "1",
                    label: getTranslation("polyhouse.polyhouseDetails.sensors"),
                    children: <NurserySensor />,
                  },
                  {
                    key: "2",
                    label: getTranslation(
                      "polyhouse.polyhouseDetails.components"
                    ),
                    children: <NurseryComponent />,
                  },
                  {
                    key: "3",
                    label: getTranslation("global.tasks"),
                    children: (
                      <TaskDetails areaId={selectedNursery.nurseryId} />
                    ),
                  },
                ]}
              /> */}
              </div>
            </div>
          )}
        </div>
        <NurserySideBar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          availableWidth={window.innerWidth}
        />
      </div>
    </ScrollWrapper>
  );
};

export default NurseryDetails;
