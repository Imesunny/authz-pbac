import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import ZoneDetailsHeaders from "./zoneDetailsHeader";
import ZoneSensor from "./zoneSensor";
import ZoneComponent from "./zoneComponent";
import TaskDetails from "../Task/taskDetails";
import PolyhouseActions from "@/redux/polyhouse/action";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import FarmActions from "@/redux/farm/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { Spin, Tabs } from "antd";
import FullAlertError from "@/components/common/error/FullAlertError";
import { LoadingOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import ScrollWrapper from "@/components/common/ScrollWrapper";
import { Polyhouse } from "@/pages/polyhouse/types";
import routePaths from "@/config/routePaths";
import "../../style.scss";
import { getTranslation } from "@/translation/i18n";
import DosingSensors from "../dosing/dosingSensors";
import { ZoneType } from "@/pages/devices/types";
import Controls from "../controls";
import { removeByActionType } from "@/redux/error/errorAction";
import { createAction } from "@/utilities/actionUtility";
import { Zone } from "@/pages/farm/types";
import ZoneSideBar from "./zoneSideBar";

const selectError = makeSelectErrorModel();

const ZoneDetails = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const param = useParams();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const selectedZone = useAppSelector(PolyhouseSelectors.SelectSelectedZone);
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
    selectError(state, PolyhouseActions.REQUEST_ZONE_FINISHED)
  );

  const sensorError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE_FINISHED)
  );

  const componentError = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_ZONE_FINISHED
    )
  );

  useEffect(() => {
    if (!selectedZone && param.polyhouseId && selectedFarmId && param.zoneId) {
      const polyhouseId = param.polyhouseId;
      const zoneId = param.zoneId;
      dispatch(
        PolyhouseActions.requestPolyhouse(param.polyhouseId, () => {
          dispatch(PolyhouseActions.requestZone(polyhouseId, zoneId));
        })
      );
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedZone && param.zoneId !== selectedZone.zoneId) {
      const selectedZone = selectedPolyhouse.zones.find(
        (zone: Zone) => zone.zoneId === param.zoneId
      );
      if (selectedZone)
        dispatch(PolyhouseActions.setSelectedZone(selectedZone));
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
  }, [param.zoneId, selectedZone]);

  useEffect(() => {
    if (param.zoneId) {
      setIsSidebarOpen(false);
    }
  }, [param.zoneId]);

  useEffect(() => {
    if (
      selectedZone &&
      !selectedZone.controls &&
      param.polyhouseId &&
      param.zoneId
    ) {
      const polyhouseId = param.polyhouseId;
      const zoneId = param.zoneId;
      dispatch(PolyhouseActions.setSelectedZone(null));
      // dispatch(PolyhouseActions.setSelectedPolyhouse(null));
      dispatch(
        PolyhouseActions.requestPolyhouse(param.polyhouseId, () => {
          dispatch(PolyhouseActions.requestZone(polyhouseId, zoneId));
        })
      );
    }
  }, [selectedZone]);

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

  const oldDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <ZoneSensor isSidebarOpen={isSidebarOpen} />,
    },
    {
      key: "2",
      label: getTranslation("polyhouse.polyhouseDetails.components"),
      children: <ZoneComponent />,
    },
    {
      key: "3",
      label: getTranslation("global.tasks"),
      children: <TaskDetails areaId={selectedZone?.zoneId} />,
    },
  ];

  const newDeviceTabs = [
    {
      key: "1",
      label: getTranslation("polyhouse.polyhouseDetails.sensors"),
      children: <ZoneSensor isSidebarOpen={isSidebarOpen} />,
    },
    {
      key: "2",
      label: "Dosing",
      children: <DosingSensors area={ZoneType.ZONE} />,
    },
    {
      key: "3",
      label: "Controls",
      children: <Controls />,
    },
    {
      key: "4",
      label: getTranslation("global.tasks"),
      children: <TaskDetails areaId={selectedZone?.zoneId} />,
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

          {selectedZone && (
            <div>
              <ZoneDetailsHeaders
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
                {/* <Tabs
                defaultActiveKey="1"
                items={[
                  {
                    key: "1",
                    label: getTranslation("polyhouse.polyhouseDetails.sensors"),
                    children: <ZoneSensor />,
                  },
                  {
                    key: "2",
                    label: getTranslation(
                      "polyhouse.polyhouseDetails.components"
                    ),
                    children: <ZoneComponent />,
                  },
                  {
                    key: "3",
                    label: getTranslation("global.tasks"),
                    children: <TaskDetails areaId={selectedZone.zoneId} />,
                  },
                ]}
              /> */}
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
            </div>
          )}
        </div>
        <ZoneSideBar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          availableWidth={window.innerWidth}
        />
      </div>
    </ScrollWrapper>
  );
};

export default ZoneDetails;
