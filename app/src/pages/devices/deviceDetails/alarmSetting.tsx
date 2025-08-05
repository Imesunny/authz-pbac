/* eslint-disable @typescript-eslint/no-unused-vars */
import Card from "@/components/ui/card";
import "./style.scss";
import { IoClose } from "react-icons/io5";
import { Divider, Form, Spin, Switch, Tag } from "antd";
import alarmIcon from "@/assets/images/dosing/dosingConfigration/clock-three.png";
import Fields from "@/utilities/fields/field";
import Select from "@/components/ui/select";
import InputNumber from "@/components/common/input/inputNumber";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { Device, status } from "../types";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import FullAlertError from "@/components/common/error/FullAlertError";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { removeByActionType } from "@/redux/error/errorAction";
import ecLockoutIcon from "@/assets/images/dosing/dosingConfigration/ecLockout.png";
import phLockoutIcon from "@/assets/images/dosing/dosingConfigration/phLockout.png";
import temperatureIcon from "@/assets/images/dosing/dosingConfigration/temperature.png";
import dosingIcon from "@/assets/images/dosing/dosingConfigration/bell.png";
import Tooltip from "@/components/common/tooltip";
import { FiEdit2 } from "react-icons/fi";
import Button from "@/components/common/button";
import FarmActions from "@/redux/farm/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { getTranslation } from "@/translation/i18n";

const selectError = makeSelectErrorModel();

interface AlarmSettingProps {
  label: string;
  icon?: string;
  value: number | null;
  id: string;
  onSyncClick: (
    id: string,
    payload: number,
    callAfterDispatch: () => void
  ) => void;
}

const AlarmSetting = ({
  icon = "",
  label,
  value,
  id,
  onSyncClick,
}: AlarmSettingProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingValues, setEditingValues] = useState<number | null>(null);

  const updateDeviceConfigLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const callAfterDispatch = () => {
    setIsEditing(false);
    setEditingValues(null);
  };

  return (
    <Card
      style={{
        borderRadius: "10px",
        backgroundColor: "#F5F9FC",
        marginBottom: "0",
      }}
      className="hideCardHeaderDivider"
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {icon && (
            <div className="divConfigureIcon">
              <img src={icon} className="configureIcon" />
            </div>
          )}
          <span>{getTranslation("device.time")}</span>
        </div>
      }
      extra={
        <div>
          <Tooltip placement="top" title={"Edit"}>
            <FiEdit2
              style={{ cursor: "pointer" }}
              onClick={() => {
                setIsEditing(true);
                setEditingValues(value);
              }}
            />
          </Tooltip>
        </div>
      }
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              color: "rgba(0,0,0,0.88)",
              fontWeight: 600,
              fontSize: "17px",
            }}
          >
            {label}
          </span>
        </div>

        <span>
          {isEditing ? (
            <div
              style={{
                display: "flex",
                gap: "5px",

                alignItems: "center",
              }}
            >
              <Form.Item>
                <Select
                  style={{ width: "100%" }}
                  options={Array.from({ length: 60 }, (_, i) => ({
                    value: i + 1,
                    label: (i + 1).toString(),
                  }))}
                  value={editingValues || null}
                  onChange={(value) => setEditingValues(value)}
                  placeholder={getTranslation("global.timePlaceholder")}
                />
              </Form.Item>
              <div style={{ paddingBottom: "25px" }}>min</div>
            </div>
          ) : (
            <>{value ? `${value} min` : "-"}</>
          )}
        </span>
      </div>
      {isEditing && (
        <div>
          <Divider style={{ padding: "0", margin: "15px 0px" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "5px",
            }}
          >
            <Button
              type="default"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(false);
              }}
              label={getTranslation("global.cancel")}
              style={{ padding: "0", width: "80px" }}
            />
            <Button
              onClick={(e) => {
                e.stopPropagation();

                if (editingValues)
                  onSyncClick(id, editingValues, callAfterDispatch);
              }}
              label={getTranslation("global.sync")}
              loading={updateDeviceConfigLoading}
              style={{ padding: "0", width: "80px" }}
            />
          </div>
        </div>
      )}
    </Card>
  );
};

interface AlarmEntityProps {
  label: string;
  icon?: string;
  selectValue: string;

  maxValue: number;
  minValue: number;

  removeMinField?: boolean;

  id: string;
  onSyncClick: (
    id: string,
    payload: { [k: string]: string | number },
    callAfterDispatch: () => void
  ) => void;
}
const AlarmEntity = ({
  label,
  icon = "",
  selectValue,
  maxValue,
  minValue,
  id,
  onSyncClick,
  removeMinField = false,
}: AlarmEntityProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingValues, setEditingValues] = useState<{
    status: string;
    min: number;
    max: number;
  } | null>(null);

  const updateDeviceConfigLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const callAfterDispatch = () => {
    setIsEditing(false);
    setEditingValues(null);
  };

  const fieldsInfo = [
    {
      label: getTranslation("device.status"),
      value: (
        <>
          {isEditing ? (
            <Form.Item>
              <Switch
                checkedChildren={getTranslation("device.enabled")}
                unCheckedChildren={getTranslation("device.disabled")}
                value={
                  editingValues?.status
                    ? editingValues.status === status.enabled
                      ? true
                      : false
                    : false
                }
                onChange={(value) =>
                  setEditingValues({
                    status: value ? status.enabled : status.disable,
                    min: editingValues?.min || 0,
                    max: editingValues?.max || 0,
                  })
                }
              />
            </Form.Item>
          ) : (
            <div>
              {selectValue ? (
                selectValue === status.enabled ? (
                  <Tag color="success">{getTranslation("device.enabled")}</Tag>
                ) : (
                  <Tag color="error">{getTranslation("device.disabled")}</Tag>
                )
              ) : (
                "-"
              )}
            </div>
          )}
        </>
      ),
    },
    {
      label: getTranslation("device.maximumValue"),
      value: (
        <>
          {isEditing ? (
            <Form.Item>
              <InputNumber
                onChange={(e) =>
                  setEditingValues({
                    status: editingValues?.status || "",
                    min: editingValues?.min || 0,
                    max: Number(e),
                  })
                }
                style={{ width: "100%" }}
                disabled={!isEditing}
                placeholder={getTranslation("device.maximumValuePlaceholder")}
                value={editingValues?.max ? editingValues.max : null}
              />
            </Form.Item>
          ) : (
            <div>{maxValue || "-"}</div>
          )}
        </>
      ),
    },
    {
      label: getTranslation("device.minimumValue"),
      value: (
        <>
          {isEditing ? (
            <Form.Item>
              <InputNumber
                onChange={(e) =>
                  setEditingValues({
                    status: editingValues?.status || "",
                    max: editingValues?.max || 0,
                    min: Number(e),
                  })
                }
                style={{ width: "100%" }}
                disabled={!isEditing}
                placeholder={getTranslation("device.minimumValuePlaceholder")}
                value={editingValues?.min ? editingValues.min : null}
              />
            </Form.Item>
          ) : (
            <div>{minValue || "-"}</div>
          )}
        </>
      ),
    },
  ];

  if (removeMinField) {
    fieldsInfo.pop();
  }

  return (
    <Card
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {icon && (
            <div className="divConfigureIcon">
              <img src={icon} className="configureIcon" />
            </div>
          )}
          {label}
        </div>
      }
      style={{
        borderRadius: "10px",
        backgroundColor: "#F5F9FC",
        marginBottom: "0",
      }}
      // className="hideCardHeaderDivider"
      extra={
        <div>
          <Tooltip placement="top" title="Edit">
            <FiEdit2
              style={{ cursor: "pointer" }}
              onClick={() => {
                setEditingValues({
                  status: selectValue,
                  min: minValue,
                  max: maxValue,
                });
                setIsEditing(true);
              }}
            />
          </Tooltip>
        </div>
      }
    >
      <div>
        <Fields info={fieldsInfo} />

        {isEditing && (
          <div>
            <Divider style={{ padding: "0", margin: "15px 0px" }} />
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "5px",
              }}
            >
              <Button
                type="default"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(false);
                  setEditingValues(null);
                }}
                label={getTranslation("global.cancel")}
                style={{ padding: "0", width: "80px" }}
              />
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  // handleInlineSync();

                  if (editingValues)
                    onSyncClick(id, editingValues, callAfterDispatch);
                }}
                label={getTranslation("global.sync")}
                loading={updateDeviceConfigLoading}
                style={{ padding: "0", width: "80px" }}
              />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

const Alarm = () => {
  const param = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED)
  );
  const deviceConfigError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED)
  );

  const devicesError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      DeviceActions.REQUEST_DEVICE_CONFIG,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const [ecValues, setEcValues] = useState({
    status: "",
    max: 0,
    min: 0,
  });

  const [phValues, setPhValues] = useState({
    status: "",
    max: 0,
    min: 0,
  });

  const [temperatureValues, setTemperatureValues] = useState({
    status: "",
    max: 0,
    min: 0,
  });

  const [doseCountAlarmValues, setDoseCountAlarmValues] = useState({
    status: "",
    max: 0,
    min: 0,
  });

  const [alarmHoldTime, setAlarmHoldTime] = useState<{
    alarmHoldTime: number | null;
  }>({
    alarmHoldTime: null,
  });

  const handleFormChange = (
    id: string,
    payload: { [k: string]: string | number },
    callAfterDispatch: () => void
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            alarms: {
              [id]: {
                ...payload,
              },
            },
          },
          () => {
            callAfterDispatch();
            if (id === "EC") {
              setEcValues({
                status: payload.status as string,
                max: payload.max as number,
                min: payload.min as number,
              });
            }

            if (id === "PH") {
              setPhValues({
                status: payload.status as string,
                max: payload.max as number,
                min: payload.min as number,
              });
            }

            if (id === "temperature") {
              setTemperatureValues({
                status: payload.status as string,
                max: payload.max as number,
                min: payload.min as number,
              });
            }

            if (id === "doseCountAlarm") {
              setDoseCountAlarmValues({
                status: payload.status as string,
                max: payload.max as number,
                min: payload.min as number,
              });
            }
          }
        )
      );
  };

  const handleAlarmChange = (
    id: string,
    payload: number,
    callAfterDispatch: () => void
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            alarms: {
              [id]: payload,
            },
          },
          () => {
            callAfterDispatch();
            setAlarmHoldTime({ alarmHoldTime: payload });
          }
        )
      );
  };

  const handleOnClick = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
  };

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId, devices]);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === param.deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
      if (selectedDeviceByParam)
        dispatch(DeviceActions.requestDeviceConfig(selectedDeviceByParam.id));
    }
  }, [selectedDevice, devices]);

  useEffect(() => {
    dispatch(removeByActionType(DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED));
  }, []);

  useEffect(() => {
    if (deviceConfig && deviceConfig?.alarms && selectedDevice) {
      if (deviceConfig.alarms.PH) {
        setPhValues({ ...deviceConfig.alarms.PH });
      }

      if (deviceConfig.alarms.EC) {
        setEcValues({ ...deviceConfig.alarms.EC });
      }

      if (deviceConfig.alarms.temperature) {
        setTemperatureValues({ ...deviceConfig.alarms.temperature });
      }

      if (deviceConfig.alarms.doseCountAlarm) {
        setDoseCountAlarmValues({ ...deviceConfig.alarms.doseCountAlarm });
      }

      if (deviceConfig.alarms.alarmHoldTime) {
        setAlarmHoldTime({ alarmHoldTime: deviceConfig.alarms.alarmHoldTime });
      }
    }
  }, [deviceConfig, selectedDevice]);

  return (
    <div>
      <Card
        title={getTranslation("device.alarm")}
        style={{ borderRadius: "10px" }}
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnClick}
          />
        }
      >
        {error && <FullAlertError error={error} />}
        {deviceConfigError && <FullAlertError error={deviceConfigError} />}
        {devicesError && <FullAlertError error={devicesError} />}
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}
        {!loading && !deviceConfigError && !devicesError && (
          <Form layout="vertical" form={form}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
              }}
            >
              <AlarmEntity
                label={getTranslation("device.ec")}
                selectValue={ecValues.status}
                maxValue={ecValues.max}
                minValue={ecValues.min}
                icon={ecLockoutIcon}
                onSyncClick={(
                  id: string,
                  payload: { [k: string]: string | number },
                  callAfterDispatch: () => void
                ) => handleFormChange(id, payload, callAfterDispatch)}
                id="EC"
              />

              <AlarmEntity
                label={getTranslation("device.ph")}
                selectValue={phValues.status}
                maxValue={phValues.max}
                minValue={phValues.min}
                icon={phLockoutIcon}
                onSyncClick={(
                  id: string,
                  payload: { [k: string]: string | number },
                  callAfterDispatch: () => void
                ) => handleFormChange(id, payload, callAfterDispatch)}
                id="PH"
              />

              <AlarmEntity
                label={getTranslation("device.temperature")}
                selectValue={temperatureValues.status}
                maxValue={temperatureValues.max}
                minValue={temperatureValues.min}
                icon={temperatureIcon}
                onSyncClick={(
                  id: string,
                  payload: { [k: string]: string | number },
                  callAfterDispatch: () => void
                ) => handleFormChange(id, payload, callAfterDispatch)}
                id="temperature"
              />

              <AlarmEntity
                label={getTranslation("device.doseCountAlarm")}
                selectValue={doseCountAlarmValues.status}
                maxValue={doseCountAlarmValues.max}
                minValue={doseCountAlarmValues.min}
                removeMinField
                onSyncClick={(
                  id: string,
                  payload: { [k: string]: string | number },
                  callAfterDispatch: () => void
                ) => handleFormChange(id, payload, callAfterDispatch)}
                id="doseCountAlarm"
                icon={dosingIcon}
              />

              <AlarmSetting
                label={getTranslation("device.alarmHoldTime")}
                icon={alarmIcon}
                value={alarmHoldTime.alarmHoldTime}
                id="alarmHoldTime"
                onSyncClick={(
                  id: string,
                  payload: number,
                  callAfterDispatch: () => void
                ) => handleAlarmChange(id, payload, callAfterDispatch)}
              />
            </div>
          </Form>
        )}
      </Card>
    </div>
  );
};

export default Alarm;
