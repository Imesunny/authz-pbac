import DosingChannel from "@/pages/devices/deviceDetails/dosingChannel";
import { Device } from "@/pages/devices/types";
import { Sensor } from "@/pages/polyhouse/types";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import { isSensorDefective } from "@/pages/polyhouse/utils";
import PolyhouseActions from "@/redux/polyhouse/action";
import { groupByTypeAndUILabel } from "@/redux/polyhouse/Schema";
import { getTranslation } from "@/translation/i18n";
import { Images } from "@/utilities/imagesPath";
import { Divider, Tabs } from "antd";
import { useState } from "react";
import { useDispatch } from "react-redux";
import SensorModal from "../Sensor/sensorModal";
import Card from "@/components/ui/card";
import { externalDosingMenu } from "@/pages/devices/deviceDetails";
import { useNavigate } from "react-router-dom";

const DosingComponent = ({
  device,
  sensors,
}: {
  device: Device;
  sensors: Sensor | undefined;
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const dosingSensors = sensors ? groupByTypeAndUILabel([sensors]) : null;

  const handleOnClick = (sensorName: string) => {
    dispatch(PolyhouseActions.setSelectedSensor(sensorName));
    setIsModalOpen(true);
  };
  return (
    <div>
      <SensorModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      {!device.isExternalDosingPresent && dosingSensors && (
        <div>
          {Object.keys(dosingSensors).map((sensorName) => (
            <div>
              <p className="sensor-name">
                {sensorName.toLowerCase().replaceAll("_", " ")}
              </p>

              <div className="card-container" style={{ marginTop: "10px" }}>
                {Object.keys(dosingSensors[sensorName]).map((sensorLabel) => {
                  const sensorDetails = dosingSensors[sensorName][sensorLabel];

                  const iconName = sensorLabel
                    .replaceAll(" ", "_")
                    .toUpperCase();

                  return (
                    <div
                      key={sensorLabel}
                      style={{
                        backgroundColor: "#FAFAFA",
                        padding: "10px",
                        marginBottom: "15px",
                        borderRadius: "10px",
                      }}
                      className="shadow-box cursor_pointer "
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
                        <img
                          alt="icon"
                          style={{
                            height: "25px",
                            width: "25px",
                          }}
                          src={
                            Images[iconName as keyof typeof Images]
                              ? Images[iconName as keyof typeof Images]
                              : Images.SOIL_TEMPERATURE
                          }
                        />

                        <p
                          style={{
                            fontWeight: "600",

                            fontSize: "16px",
                          }}
                        >
                          {sensorLabel}
                        </p>
                      </div>
                      {sensorDetails.map((sensor: Sensor, index: number) => {
                        const currentParameter = sensor.parameters.find(
                          (parameter) => parameter.uiLabel === sensorLabel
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
                              sensor.isManual || !sensor.zoneId
                                ? "isSensorManualColor"
                                : "isSensorAutomativeColor"
                            }`}
                          >
                            <div>{`${sensorLabel} ${index + 1}`} :</div>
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
                      })}
                    </div>
                  );
                })}
              </div>

              <Divider />
            </div>
          ))}
        </div>
      )}
      {!device.isExternalDosingPresent ? (
        <div>
          <Tabs
            defaultActiveKey="1"
            items={[
              {
                key: "1",
                label: getTranslation("global.dosingChannelConfiguration"),
                children: <DosingChannel isDosing device={device} />,
              },
            ]}
          />
        </div>
      ) : (
        <div>
          <div className="dosing-menu-grid-container">
            {externalDosingMenu.map((menu) => (
              <Card
                bordered={false}
                style={{
                  borderRadius: "10px",
                  backgroundColor: "#F5F9FC",
                }}
                className="cursor_pointer"
                onClick={() => {
                  if (menu.path) {
                    navigate(menu.path?.replace(":deviceId", device.id || ""));
                  }
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                  }}
                >
                  <span style={{ fontSize: "30px" }}>{menu.icon}</span>
                  <span>{menu.name}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DosingComponent;
