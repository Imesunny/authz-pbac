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

function ExternalDosing() {
  // const param = useParams();
  const navigate = useNavigate();
  const [isEditingConfigOpen, setIsEditingConfigOpen] = useState(false);
  const [isDosingIntervalOpen, setIsDosingIntervalOpen] = useState(false);
  const [dosingTime, setDosingTime] = useState("0:10:10");
  const [dosingInterval, setDosingInterval] = useState("0:10:11");
  const handleEditConfigOpenClose = () => {
    setIsEditingConfigOpen(!isEditingConfigOpen);
  };

  const handleDosingIntervalOpen = () => {
    setIsDosingIntervalOpen(!isDosingIntervalOpen);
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
            <p>Dosing</p>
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
                  label: "Dosing Time",
                  value: isEditingConfigOpen ? (
                    <TimePicker
                      style={{ width: "100%" }}
                      value={dosingTime ? dayjs(dosingTime, "HH:mm:ss") : null}
                      size="large"
                      onChange={(_, dateString) =>
                        setDosingTime(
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
                      {dosingTime}
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={handleEditConfigOpenClose}
                      >
                        <FiEdit2 />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {isEditingConfigOpen && (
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
                    onClick={handleEditConfigOpenClose}
                  />
                  <Button
                    label="Sync"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleEditConfigOpenClose}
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
                  label: "Dosing interval",
                  value: isDosingIntervalOpen ? (
                    <TimePicker
                      style={{ width: "100%" }}
                      value={
                        dosingInterval
                          ? dayjs(dosingInterval, "HH:mm:ss")
                          : null
                      }
                      size="large"
                      onChange={(_, dateString) =>
                        setDosingInterval(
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
                      {dosingInterval}
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={handleDosingIntervalOpen}
                      >
                        <FiEdit2 />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {isDosingIntervalOpen && (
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
                    onClick={handleDosingIntervalOpen}
                  />
                  <Button
                    label="Sync"
                    style={{ padding: 0, width: "90px" }}
                    onClick={handleDosingIntervalOpen}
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

export default ExternalDosing;
