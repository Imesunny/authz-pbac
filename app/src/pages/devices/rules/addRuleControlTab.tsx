import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Col, Collapse, Row, Form as AntdForm, TimePicker } from "antd";
import { useEffect, useState } from "react";
import { DeviceType } from "../utills";
import { getTranslation } from "@/translation/i18n";
import { FormInstance } from "antd/lib";
import { channelOptions } from "@/pages/alertConfigs/utils";
import UserSelectors from "@/redux/user/selectors";
import "../style.scss";
import UserActions from "@/redux/user/actions";
import Select from "@/components/ui/select";
import GpioControls from "./gpioControls";
import { Device } from "../types";
import dayjs from "dayjs";

const selectError = makeSelectErrorModel();
const { Panel } = Collapse;

export const ruleActions = ["Notification", "GPIO control"];

const AddRuleControlTab = ({
  setStepTwoValues,
  controlsData,
  isDeviceDownRule = true,
}: {
  form?: FormInstance;
  controlsData?: any;

  setStepTwoValues: (p: { [k: string]: any }) => void;
  isDeviceDownRule?: boolean;
}) => {
  const dispatch = useAppDispatch();
  const [dosingDevices, setDosingDevices] = useState<Device[] | null>(null);
  const devices: Device[] | null = useAppSelector(
    DeviceSelectors.SelectDevices
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  useEffect(() => {
    if (!error && currentFarmId) dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  useEffect(() => {
    if (devices && devices.length > 0) {
      const dosingDevice: Device[] = [];
      devices.forEach((device) => {
        if (device.type === DeviceType.DOSING_TYPE) dosingDevice.push(device);
      });

      setDosingDevices(dosingDevice);
    }
  }, [devices]);

  useEffect(() => {
    if (!users || users.length === 0) {
      dispatch(UserActions.fetchUsers());
    }
  }, [currentFarmId]);

  const users = useAppSelector(UserSelectors.selectUsers);
  const userOptions = users.map((user: any) => ({
    label: `${user.firstName} ${user.lastName}`,
    value: user.userId,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <Collapse
        accordion={false}
        style={{
          borderRadius: "10px",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
        }}
        defaultActiveKey={["1", "2"]}
      >
        <Panel
          header={
            <div style={{ fontWeight: "bold" }}>
              {getTranslation("rule.notification")}
            </div>
          }
          key={"1"}
          style={{
            fontSize: "16px",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          <Row gutter={24}>
            <Col xs={24} sm={8}>
              <AntdForm.Item
                label={getTranslation("alertConfig.repeatsInEvery")}
                name="periodicity"
                rules={[
                  {
                    required: true,
                    message: getTranslation("alertConfig.periodicityError"),
                  },
                  {
                    validator: (_, value) => {
                      if (
                        !value ||
                        value.isAfter(dayjs("00:10:00", "HH:mm:ss"))
                      ) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error(getTranslation("rule.timeGreaterThanError"))
                      );
                    },
                  },
                ]}
              >
                <TimePicker
                  placeholder={getTranslation("global.timePlaceholder")}
                  size="large"
                  format="HH:mm:ss"
                  style={{ width: "100%", height: "45px", borderRadius: "6px" }}
                />
              </AntdForm.Item>
            </Col>
            <Col xs={24} sm={8}>
              <AntdForm.Item
                label={getTranslation("alertConfig.recieveAlertOn")}
                name="channels"
                rules={[
                  {
                    required: true,
                    message: getTranslation("alertConfig.recieveAlertOnError"),
                  },
                ]}
              >
                <Select
                  mode="multiple"
                  placeholder={getTranslation(
                    "alertConfig.recieveAlertOnPlaceholder"
                  )}
                  options={channelOptions}
                />
              </AntdForm.Item>
            </Col>
            <Col xs={24} sm={8}>
              <AntdForm.Item
                label={getTranslation("alertConfig.subscribers")}
                name="subscribers"
                rules={[
                  {
                    required: true,
                    message: getTranslation("alertConfig.subscribersError"),
                  },
                  {
                    validator: (_, value) => {
                      if (!value || value.length <= 20) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error(getTranslation("rule.maxUserSelectError"))
                      );
                    },
                  },
                ]}
              >
                <Select
                  style={{ height: "auto" }}
                  mode="multiple"
                  placeholder={getTranslation(
                    "alertConfig.subscribersPlaceholder"
                  )}
                  options={userOptions}
                />
              </AntdForm.Item>
            </Col>
          </Row>
        </Panel>

        {isDeviceDownRule && (
          <Panel
            header={
              <div style={{ fontWeight: "bold" }}>
                {getTranslation("rule.gpioControls")}
              </div>
            }
            key={"2"}
            style={{
              fontSize: "16px",
              // backgroundColor: "#fafafa",
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            <Collapse
              accordion
              style={{
                borderRadius: "10px",
                overflow: "hidden",

                backgroundColor: "#FFFFFF",
              }}
              defaultActiveKey={1}
            >
              {dosingDevices &&
                dosingDevices.length > 0 &&
                dosingDevices.map((dosingDevice, i) => (
                  <Panel
                    header={
                      <div style={{ fontWeight: "bold" }}>
                        {dosingDevice.deviceName}
                      </div>
                    }
                    key={i + 1}
                    style={{
                      fontSize: "16px",
                      // backgroundColor: "#fafafa",
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    {/* <SwitchScheduling deviceId={dosingDevice.id} /> */}
                    <GpioControls
                      device={dosingDevice}
                      controlsData={controlsData}
                      setStepTwoValues={setStepTwoValues}
                    />
                  </Panel>
                ))}
            </Collapse>
          </Panel>
        )}
      </Collapse>

      {/* {selectedActions && selectedActions.includes("Notification") && (
        <Card title="Notification">
          <>
            <Row gutter={24}>
              <Col xs={24} sm={8}>
                <AntdForm.Item
                  label={getTranslation("alertConfig.repeatsInEvery")}
                  name="periodicity"
                  rules={[
                    {
                      required: true,
                      message: getTranslation("alertConfig.periodicityError"),
                    },
                  ]}
                >
                  <TimePicker
                    placeholder="Select time"
                    size="large"
                    format="HH:mm:ss"
                  />
                </AntdForm.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col xs={24} sm={8}>
                <AntdForm.Item
                  label={getTranslation("alertConfig.recieveAlertOn")}
                  name="channels"
                  rules={[
                    {
                      required: true,
                      message: getTranslation(
                        "alertConfig.recieveAlertOnError"
                      ),
                    },
                  ]}
                >
                  <Select
                    mode="multiple"
                    placeholder={getTranslation(
                      "alertConfig.recieveAlertOnPlaceholder"
                    )}
                    options={channelOptions}
                  />
                </AntdForm.Item>
              </Col>

              <Col xs={24} sm={10}>
                <AntdForm.Item
                  label={getTranslation("alertConfig.subscribers")}
                  name="subscribers"
                  rules={[
                    {
                      required: true,
                      message: getTranslation("alertConfig.subscribersError"),
                    },
                  ]}
                >
                  <Select
                    mode="multiple"
                    placeholder={getTranslation(
                      "alertConfig.subscribersPlaceholder"
                    )}
                    options={userOptions}
                  />
                </AntdForm.Item>
              </Col>
            </Row>
          </>
        </Card>
      )}

      {selectedActions && selectedActions.includes("GPIO control") && (
        <Card title="GPIO control">
          <div
            style={{
              maxHeight: "400px",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <Collapse
              accordion
              style={{
                borderRadius: "10px",
                overflow: "hidden",

                backgroundColor: "#FFFFFF",
              }}
            >
              {dosingDevices &&
                dosingDevices.length > 0 &&
                dosingDevices.map((dosingDevice) => (
                  <Panel
                    header={
                      <div style={{ fontWeight: "bold" }}>
                        {dosingDevice.deviceName}
                      </div>
                    }
                    key={1}
                    style={{
                      fontSize: "16px",
                      // backgroundColor: "#fafafa",
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                   
                    <GpioControls
                      device={dosingDevice}
                      stepTwoValues={stepTwoValues}
                      setStepTwoValues={setStepTwoValues}
                    />
                  </Panel>
                ))}
            </Collapse>
          </div>
        </Card>
      )} */}
    </div>
  );
};

export default AddRuleControlTab;
