import FullAlertError from "@/components/common/error/FullAlertError";
import PageLoading from "@/components/common/loading/PageLoading";
import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import Fields from "@/utilities/fields/field";
import { Empty } from "antd";
import { useEffect, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import "../style.scss";
import IrrigationUpdateModal from "./irrigationUpdateModal";
import { IoClose } from "react-icons/io5";
import { getTranslation } from "@/translation/i18n";

const selectError = makeSelectErrorModel();

export const formattedIrrigationData = (data: any) => {
  const [runDays, runHrs, runMins] = data.duration.split(":");
  const [everyHrs, everyMins, everySec] = data.interval.split(":");

  return {
    duration: {
      days: runDays,
      hrs: runHrs,
      mins: runMins,
    },
    interval: {
      hrs: everyHrs,
      mins: everyMins,
      sec: everySec,
    },
  };
};

const Irrigation = () => {
  const dispatch = useAppDispatch();
  const params = useParams();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState(null);
  const [irrigationName, setIrrigationName] = useState("");

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICE_CONFIG])
  );

  const handleUpdateIrrigation = (data: any, station: string) => {
    setUpdateData(data);
    setIrrigationName(station);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (!deviceConfig) {
      dispatch(DeviceActions.requestDeviceConfig(params.deviceId as string));
    }
  }, []);

  return (
    <Card
      title={getTranslation("global.irrigation")}
      extra={
        <IoClose
          className="close-icon"
          data-testid="close-icon"
          onClick={() => navigate(-1)}
        />
      }
    >
      {loading && <PageLoading />}
      {error && <FullAlertError error={error} />}

      {!loading && !error && (
        <>
          {deviceConfig?.irrigationStations ? (
            <div className="irrigation-card-container">
              {Object.keys(deviceConfig?.irrigationStations).map((station) => (
                <Card
                  title={
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <p>{station}</p>
                      <FiEdit2
                        style={{ cursor: "pointer" }}
                        onClick={() =>
                          handleUpdateIrrigation(
                            deviceConfig?.irrigationStations[station],
                            station
                          )
                        }
                      />
                    </div>
                  }
                >
                  <Fields
                    info={[
                      {
                        label: getTranslation("device.runTime"),
                        value: (
                          <span>
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).duration.days
                            }{" "}
                            {getTranslation("device.days")} {", "}
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).duration.hrs
                            }{" "}
                            {getTranslation("device.hours")} {", "}
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).duration.mins
                            }{" "}
                            {getTranslation("device.mins")}
                          </span>
                        ),
                      },
                      {
                        label: getTranslation("device.every"),
                        value: (
                          <span>
                            {" "}
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).interval.hrs
                            }{" "}
                            {getTranslation("device.hours")} {", "}
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).interval.mins
                            }{" "}
                            {getTranslation("device.mins")}
                            {", "}
                            {
                              formattedIrrigationData(
                                deviceConfig?.irrigationStations[station]
                              ).interval.sec
                            }{" "}
                            {getTranslation("device.sec")}
                          </span>
                        ),
                      },
                    ]}
                  />
                </Card>
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </>
      )}

      <IrrigationUpdateModal
        data={updateData}
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        irrigationName={irrigationName}
      />
    </Card>
  );
};

export default Irrigation;
