import Button from "@/components/common/button";
import Card from "@/components/ui/card";
// import routePaths from "@/config/routePaths";
import Fields from "@/utilities/fields/field";

import { Divider, TimePicker } from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

function ExternalDosingSchedule() {
  // const param = useParams();
  const navigate = useNavigate();
  const [isStartTimeOpen, setIsStartTimeOpen] = useState(false);
  const [isStopTimeOpen, setIsStopTimeOpen] = useState(false);
  const [startTime, setStartTime] = useState("0:10:10");
  const [stopTime, setStopTime] = useState("0:10:11");

  const handleStartTimeOpen = () => {
    setIsStartTimeOpen(!isStartTimeOpen);
  };

  const handleStopTimeOpen = () => {
    setIsStopTimeOpen(!isStopTimeOpen);
  };
  const handleOnClick = () => {
    // if (param.deviceId) {
    //   navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    // }
    navigate(-1);
  };
  return (
    <div>
      <Card
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <p>Schedule</p>
          </div>
        }
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnClick}
          />
        }
      >
        <div style={{ display: "flex", gap: "10px" }}>
          <div
            style={{
              backgroundColor: "#F5F9FC",
              padding: "15px",
              borderRadius: "4px",
              flex: "1",
            }}
          >
            <Fields
              info={[
                {
                  label: "Start time",
                  value: isStartTimeOpen ? (
                    <TimePicker
                      style={{ width: "100%" }}
                      value={startTime ? dayjs(startTime, "HH:mm:ss") : null}
                      size="large"
                      onChange={(_, dateString) =>
                        setStartTime(
                          Array.isArray(dateString) ? dateString[0] : dateString
                        )
                      }
                      placeholder="select time"
                    />
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      {startTime}
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={handleStartTimeOpen}
                      >
                        <FiEdit2 />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {isStartTimeOpen && (
              <div>
                <Divider />
                <div
                  style={{
                    marginTop: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    type="default"
                    label="Cancel"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleStartTimeOpen}
                  />
                  <Button
                    label="Sync"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleStartTimeOpen}
                  />
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              backgroundColor: "#F5F9FC",
              padding: "15px",
              borderRadius: "4px",
              flex: "1",
            }}
          >
            <Fields
              info={[
                {
                  label: "Stop time",
                  value: isStopTimeOpen ? (
                    <TimePicker
                      style={{ width: "100%" }}
                      value={stopTime ? dayjs(stopTime, "HH:mm:ss") : null}
                      size="large"
                      onChange={(_, dateString) =>
                        setStopTime(
                          Array.isArray(dateString) ? dateString[0] : dateString
                        )
                      }
                      placeholder="select time"
                    />
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      {stopTime}
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={handleStopTimeOpen}
                      >
                        <FiEdit2 />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {isStopTimeOpen && (
              <div>
                <Divider />
                <div
                  style={{
                    marginTop: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    type="default"
                    label="Cancel"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleStopTimeOpen}
                  />
                  <Button
                    label="Sync"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleStopTimeOpen}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default ExternalDosingSchedule;
