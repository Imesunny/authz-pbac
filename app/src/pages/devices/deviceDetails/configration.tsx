import * as React from "react";
import { MinusCircleOutlined, PlusCircleOutlined } from "@ant-design/icons";
import Card from "@/components/ui/card";
import {
  Collapse,
  Form,
  Spin,
  Switch,
  TimePicker as AntdTimePicker,
} from "antd";
import Select from "@/components/ui/select";
import InputNumber from "@/components/common/input/inputNumber";
import "./style.scss";
import alarmIcon from "@/assets/images/dosing/dosingConfigration/clock-three.png";
import temperatureIcon from "@/assets/images/dosing/dosingConfigration/temperature.png";
import nutrientUnitIcon from "@/assets/images/dosing/dosingConfigration/nutrientUnit.png";
import dosingTypeIcon from "@/assets/images/dosing/dosingConfigration/dosingType.png";
import dosingModeIcon from "@/assets/images/dosing/dosingConfigration/dosingMode.png";
import stationModeIcon from "@/assets/images/dosing/dosingConfigration/stationMode.png";
import ecLockoutIcon from "@/assets/images/dosing/dosingConfigration/ecLockout.png";
import phLockoutIcon from "@/assets/images/dosing/dosingConfigration/phLockout.png";
import irrigationStationIcon from "@/assets/images/dosing/dosingConfigration/irrigationStation.png";
import lockIcon from "@/assets/images/dosing/dosingConfigration/lock.png";
import dayIcon from "@/assets/images/dosing/dosingConfigration/day-icon.png";
import nightIcon from "@/assets/images/dosing/dosingConfigration/night-icon.png";
import externalAlarmIcon from "@/assets/images/dosing/dosingConfigration/externalAlarm.png";
import samplingIntervalIcon from "@/assets/images/dosing/dosingConfigration/samplingInterval.png";
import uplinkingIntervalIcon from "@/assets/images/dosing/dosingConfigration/uplinkingInterval.png";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import {
  Device,
  dosingModeOptions,
  dosingTypeOptions,
  nutrientUnitOptions,
  stationModeOptions,
  temperatureUnitOptions,
} from "../types";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { DeviceType } from "../utills";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import requestingSelector from "@/redux/requesting/requestingSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { LoadingOutlined } from "@ant-design/icons";
import { removeByActionType } from "@/redux/error/errorAction";
import Button from "@/components/common/button";
import { IoMdInformationCircleOutline } from "react-icons/io";
import dayjs from "dayjs";
import { getTranslation } from "@/translation/i18n";

const { Panel } = Collapse;

const selectError = makeSelectErrorModel();

interface NumberInputWithControlsProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  unit?: string;
  loading: boolean;
  caption?: string;
}

interface ConfigSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  icon?: string;
  loading: boolean;
  caption?: string;
}

const ConfigSelect = ({
  label,
  value,
  onChange,
  options,
  icon = "",
  loading,
  caption = "",
}: ConfigSelectProps) => {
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
      style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
    >
      <Form.Item>
        <Select
          value={value ? value : null}
          onChange={onChange}
          options={options}
          loading={loading}
          placeholder={`Select ${label}`}
        />
        {caption && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                color: "gray",
                marginTop: "3px",
                fontSize: "14px",
              }}
            >
              <IoMdInformationCircleOutline />
              <p>{caption}</p>
            </div>
          </>
        )}
      </Form.Item>
    </Card>
  );
};

interface ToggleSwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon?: string;
  loading: boolean;
  caption?: string;
}

interface TimePickerProps {
  label: string;
  value: any;
  onChange: (date: string | null) => void;
  icon?: string;
  loading: boolean;
  caption?: string;
}

const ToggleSwitch = ({
  icon = "",
  label,
  checked,
  onChange,
  loading,
  caption = "",
}: ToggleSwitchProps) => {
  return (
    <Card
      style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
      className="hideCardHeaderDivider"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {icon && (
            <div className="divConfigureIcon">
              <img src={icon} className="configureIcon" />
            </div>
          )}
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

        <div className="setFormMarginZero">
          <Form.Item>
            <Switch checked={checked} onChange={onChange} loading={loading} />
          </Form.Item>
        </div>
      </div>
      {caption && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              color: "gray",
              marginTop: "3px",
              fontSize: "14px",
            }}
          >
            <IoMdInformationCircleOutline />
            <p>{caption}</p>
          </div>
        </>
      )}
    </Card>
  );
};

const TimePicker = ({
  icon = "",
  label,
  value,
  onChange,
  caption = "",
}: TimePickerProps) => {
  return (
    <Card
      style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
      className="hideCardHeaderDivider"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {icon && (
            <div className="divConfigureIcon">
              <img src={icon} className="configureIcon" />
            </div>
          )}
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

        <div className="setFormMarginZero">
          <Form.Item>
            <AntdTimePicker
              style={{ width: "100%" }}
              value={value ? dayjs(value, "HH:mm:ss") : null}
              size="large"
              onChange={(time) => {
                onChange(time ? dayjs(time).format("HH:mm:ss") : null);
              }}
              placeholder="select time"
            />
          </Form.Item>
        </div>
      </div>
      {caption && (
        <>
          <div
            style={{
              display: "flex",
              gap: "5px",
              color: "gray",
              marginTop: "3px",
              fontSize: "14px",
            }}
          >
            <IoMdInformationCircleOutline />
            <p style={{ marginTop: "-2px" }}>{caption}</p>
          </div>
        </>
      )}
    </Card>
  );
};

const styles = {
  card: {
    width: "100%",
    // maxWidth: "1024px",
    margin: "0 auto",
    borderRadius: "10px",
    //
    // style={{ , backgroundColor: "#F5F9FC" }}
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "24px",
  },
  gridMd: {
    "@media (min-width: 768px)": {
      gridTemplateColumns: "1fr 1fr",
    },
  },
  flex: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  wFull: {
    width: "100%",
  },
  w20: {
    width: "80px",
  },
  textGray: {
    fontSize: "12px",
    color: "#6b7280",
  },
  justifyEnd: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "16px",
    marginTop: "24px",
  },
};

const NumberInputWithControls = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  unit = "",
  loading,
  caption = "",
}: NumberInputWithControlsProps) => {
  return (
    <Card
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="divConfigureIcon">
            <img src={alarmIcon} className="configureIcon" />
          </div>
          {label}
        </div>
      }
      style={{
        borderRadius: "10px",
        backgroundColor: "#F5F9FC",
        marginBottom: "0",
      }}
      // className="hideCardHeaderDivider"
    >
      <Form.Item className="margin-bottom-zero">
        <div style={{ ...styles.flex }}>
          <Button
            label={<MinusCircleOutlined />}
            onClick={() => onChange(Math.max(min, value - 1))}
            type="default"
            style={{ width: "20px", backgroundColor: "transparent !important" }}
            loading={loading}
          />

          <InputNumber
            min={min}
            max={max}
            value={value}
            onChange={(newValue) => onChange(Number(newValue))}
            style={styles.w20}
          />
          {unit && <span style={styles.textGray}>{unit}</span>}

          <Button
            label={<PlusCircleOutlined />}
            onClick={() => onChange(Math.min(max, value + 1))}
            type="default"
            style={{ width: "20px", backgroundColor: "transparent !important" }}
            loading={loading}
          />
        </div>
      </Form.Item>
      {caption && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              color: "gray",
              marginTop: "3px",
              fontSize: "14px",
            }}
          >
            <IoMdInformationCircleOutline />
            <p>{caption}</p>
          </div>
        </>
      )}
    </Card>
  );
};

export default function Configration() {
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const param = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [standaloneForm] = Form.useForm();
  const [formValues, setFormValues] = React.useState<{
    offlogTime: number;
    nutrientUnit: string;
    temperatureUnit: string;
    dosingType: string;
    dosingMode: string;
    ecLockout: boolean;
    phLockout: boolean;
    irrigationStatus: boolean;
    stationMode: string;
    samplingInterval: number;
    samplingIntervalStatus: boolean;
    uplinkInterval: number;
    externalAlarm: boolean;
    ecDayNightTime: {
      dayStartTime: any;
      nightStartTime: any;
    };
    screenLock: boolean;
  } | null>(null);
  const [standaloneFormValues, setStandaloneFormValues] = React.useState({
    uplinkInterval: 15,
  });

  const updateLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED)
  );

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const handleFormChange = (
    label: string,
    changedValues: number | string | boolean,
    allValues: typeof formValues
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            preferences: {
              [label]: changedValues,
            },
          },
          () => {
            setFormValues({
              ...allValues,
              [label]: changedValues,
            } as typeof formValues);
          }
        )
      );
  };

  const handleECDayNightFormChange = (
    changedValues: any,
    allValues: typeof formValues
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            preferences: { ecDayNightTime: changedValues },
          },
          () => {
            const updatedFormValues = {
              ...allValues,
              ecDayNightTime: changedValues,
            };
            setFormValues(updatedFormValues as any);
          }
        )
      );
  };

  const handleStandaloneFormChange = (
    label: string,
    changedValues: number | string | boolean,
    allValues: typeof standaloneFormValues
  ) => {
    if (selectedDevice)
      dispatch(
        DeviceActions.updateDeviceConfig(
          selectedDevice.id,
          {
            preferences: {
              ...allValues,
              [label]: changedValues,
            },
          },
          () => {
            setStandaloneFormValues({ ...allValues, [label]: changedValues });
          }
        )
      );
  };

  const handleOnCancel = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
  };

  React.useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId, devices]);

  React.useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === param.deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
      if (selectedDeviceByParam)
        dispatch(DeviceActions.requestDeviceConfig(selectedDeviceByParam.id));
    }
  }, [selectedDevice, devices]);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.REQUEST_DEVICES,
      FarmActions.REQUEST_FARMS,
      DeviceActions.REQUEST_DEVICE_CONFIG,
    ])
  );

  React.useEffect(() => {
    dispatch(removeByActionType(DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED));
  }, []);

  React.useEffect(() => {
    if (deviceConfig && deviceConfig?.configurations && selectedDevice) {
      setFormValues({ ...deviceConfig.configurations });
    }
  }, [deviceConfig, selectedDevice]);

  return (
    <Card
      title={getTranslation("device.deviceConfigurePanel")}
      bordered={false}
      style={styles.card}
      extra={
        <IoClose
          className="close-icon"
          data-testid="close-icon"
          onClick={handleOnCancel}
        />
      }
    >
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {error && <FullAlertError error={error} />}

      {selectedDevice &&
        selectedDevice.type === DeviceType.DOSING_TYPE &&
        formValues && (
          <Form
            form={form}
            layout="vertical"
            initialValues={formValues}
            style={styles.form as React.CSSProperties}
          >
            <Collapse
              accordion
              defaultActiveKey={1}
              style={{
                borderRadius: "10px",
                overflow: "hidden",
                // backgroundColor: "#f5f5f5",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.units")}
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
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <ConfigSelect
                    label={getTranslation("device.nutrientUnit")}
                    value={formValues.nutrientUnit}
                    onChange={(value) =>
                      handleFormChange("nutrientUnit", value, formValues)
                    }
                    options={nutrientUnitOptions}
                    icon={nutrientUnitIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.conductivityInfo")}
                  />

                  <ConfigSelect
                    label={getTranslation("device.temperatureUnit")}
                    value={formValues.temperatureUnit}
                    onChange={(value) =>
                      handleFormChange("temperatureUnit", value, formValues)
                    }
                    options={temperatureUnitOptions}
                    icon={temperatureIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.temperatureInfo")}
                  />
                </div>
              </Panel>

              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.lockouts")}
                  </div>
                }
                key={2}
                style={{
                  fontSize: "16px",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <ToggleSwitch
                    label={getTranslation("device.ecLockout")}
                    checked={formValues.ecLockout}
                    onChange={(checked) =>
                      handleFormChange("ecLockout", checked, formValues)
                    }
                    icon={ecLockoutIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.ecLockoutInfo")}
                  />

                  <ToggleSwitch
                    label={getTranslation("device.pHLockout")}
                    checked={formValues.phLockout}
                    onChange={(checked) =>
                      handleFormChange("phLockout", checked, formValues)
                    }
                    icon={phLockoutIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.setpHLockout")}
                  />
                </div>
              </Panel>

              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("global.dosing")}
                  </div>
                }
                key={3}
                style={{
                  fontSize: "16px",
                  // backgroundColor: "#fafafa",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <ConfigSelect
                    label={getTranslation("device.dosingType")}
                    value={formValues.dosingType}
                    onChange={(value) =>
                      handleFormChange("dosingType", value, formValues)
                    }
                    options={dosingTypeOptions}
                    icon={dosingTypeIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.setDosingType")}
                  />

                  <ConfigSelect
                    label={getTranslation("device.dosingMode")}
                    value={formValues.dosingMode}
                    onChange={(value) =>
                      handleFormChange("dosingMode", value, formValues)
                    }
                    options={dosingModeOptions}
                    icon={dosingModeIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.dosingModeInfo")}
                  />
                </div>
              </Panel>

              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.intervalSetting")}
                  </div>
                }
                key={4}
                style={{
                  fontSize: "16px",
                  // backgroundColor: "#fafafa",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <Card
                    style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
                    className="hideCardHeaderDivider"
                    title={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <div className="divConfigureIcon">
                          <img
                            src={samplingIntervalIcon}
                            className="configureIcon"
                          />
                        </div>
                        <div>{getTranslation("device.sampling")}</div>
                      </div>
                    }
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div className="marginZero">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <strong>
                            {getTranslation("device.samplingIntervalStatus")} :
                          </strong>
                          <Form.Item>
                            <Switch
                              checked={formValues.samplingIntervalStatus}
                              onChange={(value) =>
                                handleFormChange(
                                  "samplingIntervalStatus",
                                  value,
                                  formValues
                                )
                              }
                              loading={updateLoading}
                            />
                          </Form.Item>
                        </div>
                        <>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              color: "gray",
                              marginTop: "3px",
                              fontSize: "14px",
                            }}
                          >
                            <IoMdInformationCircleOutline />
                            <p>
                              {getTranslation(
                                "device.samplingIntervalStatusInfo"
                              )}
                            </p>
                          </div>
                        </>
                      </div>
                      <div className="marginZero">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <strong>
                            {getTranslation("device.samplingInterval")} (
                            {getTranslation("device.minutes")}) :
                          </strong>
                          <Form.Item>
                            <InputNumber
                              value={formValues.samplingInterval}
                              onChange={(value) =>
                                handleFormChange(
                                  "samplingInterval",
                                  value ?? 0,
                                  formValues
                                )
                              }
                              style={styles.wFull}
                            />
                          </Form.Item>
                        </div>
                        <>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              color: "gray",
                              marginTop: "3px",
                              fontSize: "14px",
                            }}
                          >
                            <IoMdInformationCircleOutline />
                            <p>
                              {getTranslation("device.setSamplingInterval")}
                            </p>
                          </div>
                        </>
                      </div>
                    </div>
                  </Card>

                  <Card
                    style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
                    className="hideCardHeaderDivider"
                    title={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <div className="divConfigureIcon">
                          <img
                            src={uplinkingIntervalIcon}
                            className="configureIcon"
                          />
                        </div>
                        <div>
                          {getTranslation("device.uplinkInterval")} (
                          {getTranslation("device.minutes")})
                        </div>
                      </div>
                    }
                  >
                    <div className="marginZero">
                      <Form.Item>
                        <InputNumber
                          value={formValues.uplinkInterval}
                          onChange={(value) =>
                            handleFormChange(
                              "uplinkInterval",
                              value ?? 0,
                              formValues
                            )
                          }
                          style={styles.wFull}
                        />
                      </Form.Item>
                      <>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            color: "gray",
                            marginTop: "3px",
                            fontSize: "14px",
                          }}
                        >
                          <IoMdInformationCircleOutline />
                          <p>{getTranslation("device.setUplinkInterval")}</p>
                        </div>
                      </>
                    </div>
                  </Card>
                </div>
              </Panel>

              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.setting")}
                  </div>
                }
                key={5}
                style={{
                  fontSize: "16px",
                  // backgroundColor: "#fafafa",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <NumberInputWithControls
                    label={`${getTranslation(
                      "device.offlongTime"
                    )} (${getTranslation("device.minutes")})`}
                    value={formValues.offlogTime}
                    onChange={(value) =>
                      handleFormChange("offlogTime", value, formValues)
                    }
                    unit="min"
                    loading={updateLoading}
                    caption={getTranslation("device.setOfflongTime")}
                  />
                  <ConfigSelect
                    label={getTranslation("device.stationMode")}
                    value={formValues.stationMode}
                    onChange={(value) =>
                      handleFormChange("stationMode", value, formValues)
                    }
                    options={stationModeOptions}
                    icon={stationModeIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.stationModeInfo")}
                  />
                  <ToggleSwitch
                    label={getTranslation("device.irrigationStatus")}
                    checked={formValues.irrigationStatus}
                    onChange={(checked) =>
                      handleFormChange("irrigationStatus", checked, formValues)
                    }
                    icon={irrigationStationIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.irrigationStatusInfo")}
                  />

                  <ToggleSwitch
                    label={getTranslation("device.externalAlarm")}
                    checked={formValues.externalAlarm}
                    onChange={(checked) =>
                      handleFormChange("externalAlarm", checked, formValues)
                    }
                    icon={externalAlarmIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.externalAlarmInfo")}
                  />
                </div>
              </Panel>

              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.ecDayAndNightTime")}
                  </div>
                }
                key={6}
                style={{
                  fontSize: "16px",
                  // backgroundColor: "#fafafa",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <TimePicker
                    label={getTranslation("device.ecDayStartTime")}
                    value={formValues?.ecDayNightTime?.dayStartTime || null}
                    onChange={(time) =>
                      handleECDayNightFormChange(
                        {
                          ...formValues.ecDayNightTime,
                          dayStartTime: time,
                        },
                        formValues
                      )
                    }
                    icon={dayIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.ecDayStartTimeInfo")}
                  />

                  <TimePicker
                    label={getTranslation("device.ecDayNightTime")}
                    value={formValues.ecDayNightTime?.nightStartTime ?? null}
                    onChange={(timeString) =>
                      handleECDayNightFormChange(
                        {
                          ...formValues.ecDayNightTime,
                          nightStartTime: timeString,
                        },
                        formValues
                      )
                    }
                    icon={nightIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.ecDayNightTimeInfo")}
                  />
                </div>
              </Panel>
              <Panel
                header={
                  <div style={{ fontWeight: "bold" }}>
                    {getTranslation("device.screenLockSettings")}
                  </div>
                }
                key={7}
                style={{
                  fontSize: "16px",
                  // backgroundColor: "#fafafa",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div style={{ ...styles.grid, ...styles.gridMd }}>
                  <ToggleSwitch
                    label={getTranslation("device.screenLock")}
                    checked={formValues.screenLock}
                    onChange={(checked) =>
                      handleFormChange("screenLock", checked, formValues)
                    }
                    icon={lockIcon}
                    loading={updateLoading}
                    caption={getTranslation("device.screenLockUnlockScreen")}
                  />
                </div>
              </Panel>
            </Collapse>

            <div style={{ ...styles.grid, ...styles.gridMd }}>
              {/* <NumberInputWithControls
              label="Offlog Log Time (minutes)"
              value={formValues.offlogTime}
              onChange={(value) =>
                handleFormChange("offlogTime", value, formValues)
              }
              unit="min"
            /> */}
              {/* <ConfigSelect
              label="Nutrient Unit"
              value={formValues.nutrientUnit}
              onChange={(value) =>
                handleFormChange("nutrientUnit", value, formValues)
              }
              options={[
                { value: "EC", label: "EC" },
                { value: "TDS", label: "TDS" },
              ]}
              icon={nutrientUnitIcon}
            />

            <ConfigSelect
              label="Temperature Unit"
              value={formValues.temperatureUnit}
              onChange={(value) =>
                handleFormChange("temperatureUnit", value, formValues)
              }
              options={[
                { value: "fahrenheit", label: "Fahrenheit" },
                { value: "celsius", label: "Celsius" },
              ]}
              icon={temperatureIcon}
            /> */}
              {/* 
            <ConfigSelect
              label="Dosing Type"
              value={formValues.dosingType}
              onChange={(value) =>
                handleFormChange("dosingType", value, formValues)
              }
              options={[
                { value: "simple", label: "Simple" },
                { value: "Proportional", label: "Proportional" },
              ]}
              icon={dosingTypeIcon}
            />

            <ConfigSelect
              label="Dosing Mode"
              value={formValues.dosingMode}
              onChange={(value) =>
                handleFormChange("dosingMode", value, formValues)
              }
              options={[
                { value: "sequential", label: "Sequential" },
                { value: "Simultaneous", label: "Simultaneous" },
              ]}
              icon={dosingModeIcon}
            /> */}
              {/* <ConfigSelect
              label="Station Mode"
              value={formValues.stationMode}
              onChange={(value) =>
                handleFormChange("stationMode", value, formValues)
              }
              options={[
                { value: "independent", label: "Independent" },
                { value: "Sequential", label: "Sequential" },
              ]}
              icon={stationModeIcon}
            /> */}
              {/* 
            <ToggleSwitch
              label="EC Lockout"
              checked={formValues.ecLockout}
              onChange={(checked) =>
                handleFormChange("ecLockout", checked, formValues)
              }
              icon={ecLockoutIcon}
            />

            <ToggleSwitch
              label="PH Lockout"
              checked={formValues.phLockout}
              onChange={(checked) =>
                handleFormChange("phLockout", checked, formValues)
              }
              icon={phLockoutIcon}
            /> */}

              {/* <ToggleSwitch
              label="Irrigation Status"
              checked={formValues.irrigationStatus}
              onChange={(checked) =>
                handleFormChange("irrigationStatus", checked, formValues)
              }
              icon={irrigationStationIcon}
            />

            <ToggleSwitch
              label="External Alarm"
              checked={formValues.externalAlarm}
              onChange={(checked) =>
                handleFormChange("externalAlarm", checked, formValues)
              }
              icon={externalAlarmIcon}
            /> */}

              {/* <Card
              style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
              className="hideCardHeaderDivider"
              title={
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div className="divConfigureIcon">
                    <img src={samplingIntervalIcon} className="configureIcon" />
                  </div>
                  <div>Sampling</div>
                </div>
              }
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <strong>Sampling Interval status :</strong>
                  <Form.Item>
                    <Switch
                      checked={formValues.samplingIntervalStatus}
                      onChange={(value) =>
                        handleFormChange(
                          "samplingIntervalStatus",
                          value,
                          formValues
                        )
                      }
                    />
                  </Form.Item>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <strong>Sampling Interval (minutes) :</strong>
                  <Form.Item>
                    <InputNumber
                      value={formValues.samplingInterval}
                      onChange={(value) =>
                        handleFormChange(
                          "samplingInterval",
                          value ?? 0,
                          formValues
                        )
                      }
                      style={styles.wFull}
                    />
                  </Form.Item>
                </div>
              </div>
            </Card>

            <Card
              style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
              className="hideCardHeaderDivider"
              title={
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div className="divConfigureIcon">
                    <img
                      src={uplinkingIntervalIcon}
                      className="configureIcon"
                    />
                  </div>
                  <div>Uplink Interval (minutes)</div>
                </div>
              }
            >
              <Form.Item>
                <InputNumber
                  value={formValues.uplinkInterval}
                  onChange={(value) =>
                    handleFormChange("uplinkInterval", value ?? 0, formValues)
                  }
                  style={styles.wFull}
                />
              </Form.Item>
            </Card> */}
            </div>
          </Form>
        )}
      {selectedDevice && selectedDevice.type === DeviceType.STANDALONE_TYPE && (
        <Form
          form={standaloneForm}
          layout="vertical"
          initialValues={standaloneFormValues}
          style={styles.form as React.CSSProperties}
        >
          <div style={{ ...styles.grid, ...styles.gridMd }}>
            <Card
              style={{ borderRadius: "10px", backgroundColor: "#F5F9FC" }}
              className="hideCardHeaderDivider"
              title={
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div className="divConfigureIcon">
                    <img
                      src={uplinkingIntervalIcon}
                      className="configureIcon"
                    />
                  </div>
                  <div>
                    {getTranslation("device.uplinkInterval")} (
                    {getTranslation("device.minutes")})
                  </div>
                </div>
              }
            >
              <Form.Item>
                <InputNumber
                  value={
                    deviceConfig?.configure?.advanceSettings?.intervalSettings
                      ?.uplinkInterval?.setTime
                  }
                  onChange={(value) => {
                    handleStandaloneFormChange(
                      "intervalTime",
                      value ?? 1,
                      deviceConfig?.clockSettings
                    );
                  }}
                  placeholder={getTranslation("device.timeIntervalPlaceholder")}
                  style={styles.wFull}
                />
              </Form.Item>
            </Card>
          </div>
        </Form>
      )}
    </Card>
  );
}
