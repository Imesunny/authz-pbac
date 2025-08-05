import Button from "@/components/common/button";
import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Sensor } from "@/pages/polyhouse/types";
import { dateWithTimeFormat } from "@/pages/polyhouse/utills";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { Empty, Spin, Tooltip } from "antd";
import moment from "moment";
import { useEffect, useState } from "react";
import { LoadingOutlined, ReloadOutlined } from "@ant-design/icons";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Device, ZoneType } from "@/pages/devices/types";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import DeviceActions from "@/redux/device/action";
import { DeviceType } from "@/pages/onboarding/utilities";
import DosingComponent from "./dosingComponent";

const selectError = makeSelectErrorModel();

const DosingSensors = ({ area }: { area: string }) => {
  const dispatch = useAppDispatch();

  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedZone = useAppSelector(PolyhouseSelectors.SelectSelectedZone);
  const selectedNursery = useAppSelector(
    PolyhouseSelectors.SelectSelectedNursery
  );

  const [dosingDevices, setDosingDevice] = useState<Device[] | null>(null);

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, currentFarmId || "")
  );

  const [lastUpdated, setLastUpdated] = useState<null | Date>(null);

  const error = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED
    )
  );

  const deviceError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE,
      DeviceActions.REQUEST_DEVICES,
    ])
  );

  const dosingSensors: Sensor[] =
    useAppSelector(PolyhouseSelectors.SelectDosingSensors) || [];

  const requestData = () => {
    dispatch(DeviceActions.fetchDevices());
    if (area === ZoneType.POLYHOUSE)
      dispatch(
        PolyhouseActions.requestSensorData(
          selectedPolyhouse.polyhouseId,
          selectedFarm?.device?.deviceId
        )
      );
    else if (area === ZoneType.ZONE)
      dispatch(
        PolyhouseActions.requestZoneSensorData(
          selectedZone.zoneId,
          selectedFarm?.device?.deviceId
        )
      );
    else if (area === ZoneType.NURSERY)
      dispatch(
        PolyhouseActions.requestNurserySensorData(
          selectedNursery.nurseryId,
          selectedFarm?.device?.deviceId
        )
      );
  };

  useEffect(() => {
    if (dosingSensors && dosingSensors.length !== 0) {
      setLastUpdated(new Date(dosingSensors?.[0].updatedDate));
    }
  }, [area, dosingDevices]);

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  useEffect(() => {
    if (devices.length > 0 && !Array.isArray(dosingDevices)) {
      if (area === ZoneType.POLYHOUSE) {
        const dosingDevices = devices.filter((device) => {
          if (
            device.location.zoneId === selectedPolyhouse.polyhouseId &&
            device.type === DeviceType.DOSING_UNIT
          )
            return device;
        });

        setDosingDevice(dosingDevices);
      } else if (area === ZoneType.ZONE) {
        const dosingDevices = devices.filter((device) => {
          if (
            device.location.zoneId === selectedZone.zoneId &&
            device.type === DeviceType.DOSING_UNIT
          )
            return device;
        });

        setDosingDevice(dosingDevices);
      } else if (area === ZoneType.NURSERY) {
        const dosingDevices = devices.filter((device) => {
          if (
            device.location.zoneId === selectedNursery.nurseryId &&
            device.type === DeviceType.DOSING_UNIT
          )
            return device;
        });

        setDosingDevice(dosingDevices);
      }
    }
  }, [devices]);

  return (
    <div>
      <Card
        className={`shadow-box ${error || deviceError ? "error-border" : ""} `}
      >
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}

        {!loading &&
          lastUpdated &&
          dosingSensors.length > 0 &&
          dosingDevices && (
            <div className="cards-container">
              <div style={{ display: "flex", gap: "10px" }}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "5px" }}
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
                  style={{ display: "flex", alignItems: "center", gap: "5px" }}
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

        {!loading &&
          (dosingSensors.length === 0 ||
            !dosingDevices ||
            dosingDevices.length === 0) && (
            <>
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
                  {getTranslation("global.dosingNoMapped")}
                </p>
              </span>
            </>
          )}

        {!loading &&
          dosingDevices &&
          dosingSensors.length > 0 &&
          dosingDevices.map((device) => (
            <DosingComponent
              device={device}
              sensors={dosingSensors.find(
                (sensor) => sensor.deviceId === device.id
              )}
            />
          ))}
      </Card>
    </div>
  );
};

export default DosingSensors;
