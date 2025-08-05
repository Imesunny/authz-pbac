import Card from "@/components/ui/card";
import Fields from "@/utilities/fields/field";
import { useEffect, useState } from "react";
// import DosingChannelConfigrationModal from "./dosingChannelModal";
import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import { FormItem } from "@/components/common/form";
import Input from "@/components/common/input";
import Tooltip from "@/components/common/tooltip";
import Select from "@/components/ui/select";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { Divider, Form, Spin, Switch, Tag } from "antd";
import { FiEdit2 } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  Device,
  dosingModeType,
  dosingModeOptions,
  nutrientTypeOptions,
  status,
} from "../types";
import { generateSecondOptions } from "../utills";
import DeviceDosingECPH from "./deviceDosing";
import DosingSimultaneousMode from "./dosingSimultaneousMode";
import { getTranslation } from "@/translation/i18n";
import { useForm } from "antd/es/form/Form";

const selectError = makeSelectErrorModel();

const defaultDosingPinCofigration = [
  {
    name: "Dosing 1",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing1",
  },
  {
    name: "Dosing 2",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing2",
  },
  {
    name: "Dosing 3",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing3",
  },
  {
    name: "Dosing 4",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing4",
  },
  {
    name: "Dosing 5",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing5",
  },
  {
    name: "Dosing 6",
    label: "",
    time: "",
    interval: "",
    nutrientType: "",
    status: "",
    id: "dosing6",
  },
];

const DosingChannel = ({
  isDosing = false,
  device = null,
}: {
  isDosing?: boolean;
  device?: Device | null;
}) => {
  const param = useParams();
  const [form] = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [dosingPinCofigration, setDosingPinCofigration] = useState<
    { [k: string]: string }[] | null
  >(null);
  const [dosingMode, setDosingMode] = useState<dosingModeType>();

  const isSimultaneousDosingType = dosingModeType.simultaneous === dosingMode;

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

  const dispatchLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const deviceConfig =
    useAppSelector(DeviceSelectors.SelectDeviceConfig) || device?.settings;

  const [editingValues, setEditingValues] = useState<{
    cardId: string;
    time: string;
    interval: string;
    nutrientType: string;
    label: string;
    status: string;
  } | null>(null);

  const selectedDevice: Device | null =
    useAppSelector(DeviceSelectors.SelectSelectedDevice) || device;

  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const handleInlineSync = () => {
    if (!editingValues) return;
    const { cardId, ...restParameters } = editingValues;
    form
      .validateFields()
      .then(() => {
        if (selectedDevice)
          dispatch(
            DeviceActions.updateDeviceConfig(
              selectedDevice.id,
              {
                dosing: {
                  channels: {
                    [cardId]: {
                      ...restParameters,
                    },
                  },
                },
              },
              () => {
                const updatedConfig =
                  dosingPinCofigration &&
                  dosingPinCofigration.map((pinConfig) => {
                    if (pinConfig.id === cardId) {
                      return { ...pinConfig, ...restParameters };
                    }
                    return pinConfig;
                  });
                setDosingPinCofigration(updatedConfig);
                setEditingValues(null);
              }
            )
          );
      })
      .catch((error: any) => {
        console.error("Validation failed:", error);
      });
  };

  const handleOnCancel = () => {
    if (param.deviceId) {
      navigate(routePaths.deviceDetils.replace(":deviceId", param.deviceId));
    }
  };

  const handleDosingModeChange = (type: dosingModeType) => {
    setDosingMode(type);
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
    if (deviceConfig && deviceConfig?.dosing && selectedDevice) {
      const updatedPinConfigrations: { [k: string]: string }[] = [];
      defaultDosingPinCofigration.forEach((pinConfigration) => {
        let pin = { ...pinConfigration };
        if (deviceConfig.dosing?.channels?.[pinConfigration.id]) {
          pin = {
            ...pin,
            ...deviceConfig.dosing.channels[pinConfigration.id],
          };
        }

        updatedPinConfigrations.push(pin);
      });

      setDosingPinCofigration(
        updatedPinConfigrations.length > 0 ? updatedPinConfigrations : null
      );
    }
    if (deviceConfig && deviceConfig?.configurations && selectedDevice) {
      setDosingMode(deviceConfig?.configurations?.dosingMode);
    }
  }, [deviceConfig, selectedDevice]);

  const secondOptions = generateSecondOptions(60);

  const cardContent = () => (
    <div>
      {error && <FullAlertError error={error} />}
      {deviceConfigError && <FullAlertError error={deviceConfigError} />}
      {devicesError && <FullAlertError error={devicesError} />}
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {!loading &&
        !deviceConfigError &&
        !devicesError &&
        !dosingPinCofigration && (
          <span
            style={{
              color: "gray",
              display: "flex",
              justifyContent: "center",
            }}
          >
            {getTranslation("device.noDosingEnabled")}
          </span>
        )}
      {!devicesError && !deviceConfigError && (
        <Form data-testid="farm-form" form={form} layout="vertical">
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "10px",
            }}
            className="setFormMarginZero"
          >
            <FormItem layout="vertical" label="Dosing mode">
              <Select
                style={{ width: "250px" }}
                value={dosingMode}
                options={dosingModeOptions}
                onChange={handleDosingModeChange}
              />
            </FormItem>
            {isSimultaneousDosingType && <DosingSimultaneousMode />}
          </div>

          <div className="grid-container setFormMarginZero">
            {dosingPinCofigration &&
              dosingPinCofigration.map((card, i) => {
                const handleSet = () => {
                  form.setFieldValue("label", card.label || "");
                  setEditingValues({
                    cardId: card.id || "",
                    time: card.time || "",
                    interval: card.interval || "",
                    nutrientType: card.nutrientType || "",
                    label: card.label || "",
                    status: card.status || "",
                  });
                };
                return (
                  <div key={i} className="grid-item">
                    <Card
                      title={
                        editingValues && editingValues.cardId === card.id ? (
                          // <Form.Item>
                          <Input
                            placeholder={getTranslation(
                              "device.labelPlaceholder"
                            )}
                            name="label"
                            onChange={(e) =>
                              setEditingValues({
                                ...editingValues,
                                label: e.target.value,
                              })
                            }
                            value={editingValues.label}
                            rules={[
                              {
                                max: 5,
                                message: getTranslation(
                                  "device.only5CharacterAllowed"
                                ),
                              },
                            ]}
                          />
                        ) : (
                          // </Form.Item>
                          card.label || card.name
                        )
                      }
                      bordered={false}
                      className="cursor_pointer shadow-box"
                      extra={
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSet();
                          }}
                        >
                          <Tooltip placement="top" title={"Edit"}>
                            <FiEdit2 />
                          </Tooltip>
                        </div>
                      }
                    >
                      <div>
                        <Fields
                          info={[
                            {
                              label: getTranslation("device.nutrientType"),
                              value:
                                editingValues &&
                                editingValues.cardId === card.id ? (
                                  <Form.Item>
                                    <Select
                                      placeholder={"Select the nutrient type"}
                                      options={nutrientTypeOptions}
                                      value={
                                        editingValues.nutrientType
                                          ? editingValues.nutrientType
                                          : null
                                      }
                                      onChange={(e) =>
                                        setEditingValues({
                                          ...editingValues,
                                          nutrientType: e,
                                        })
                                      }
                                    />
                                  </Form.Item>
                                ) : (
                                  card.nutrientType || "-"
                                ),
                            },
                            {
                              label: getTranslation("global.status"),
                              value:
                                editingValues &&
                                editingValues.cardId === card.id ? (
                                  <Form.Item>
                                    <Switch
                                      checkedChildren={getTranslation(
                                        "device.enabled"
                                      )}
                                      unCheckedChildren={getTranslation(
                                        "device.disabled"
                                      )}
                                      value={
                                        editingValues.status
                                          ? editingValues.status ===
                                            status.enabled
                                            ? true
                                            : false
                                          : false
                                      }
                                      onChange={(value) =>
                                        setEditingValues({
                                          ...editingValues,
                                          status: value
                                            ? status.enabled
                                            : status.disable,
                                        })
                                      }
                                    />
                                  </Form.Item>
                                ) : (
                                  <>
                                    {card.status ? (
                                      card.status === status.enabled ? (
                                        <Tag color="success">
                                          {getTranslation("device.enabled")}
                                        </Tag>
                                      ) : (
                                        <Tag color="error">
                                          {" "}
                                          {getTranslation("device.disabled")}
                                        </Tag>
                                      )
                                    ) : (
                                      "-"
                                    )}
                                  </>
                                ),
                            },
                            {
                              label: getTranslation("device.doseTime"),
                              value:
                                !isSimultaneousDosingType &&
                                editingValues &&
                                editingValues.cardId === card.id ? (
                                  <Form.Item>
                                    <Select
                                      style={{ width: "100%" }}
                                      placeholder={getTranslation(
                                        "global.timePlaceholder"
                                      )}
                                      options={secondOptions}
                                      value={
                                        editingValues.time
                                          ? editingValues.time
                                          : null
                                      }
                                      onChange={(e) =>
                                        setEditingValues({
                                          ...editingValues,
                                          time: e,
                                        })
                                      }
                                    />
                                  </Form.Item>
                                ) : (
                                  <span>
                                    {card.time
                                      ? `${card.time} ${getTranslation(
                                          "device.sec"
                                        )}`
                                      : "-"}
                                  </span>
                                ),
                            },
                            {
                              label: getTranslation(
                                "device.dosingIntervalTime"
                              ),
                              value:
                                !isSimultaneousDosingType &&
                                editingValues &&
                                editingValues.cardId === card.id ? (
                                  <Form.Item>
                                    <Select
                                      style={{ width: "100%" }}
                                      placeholder={getTranslation(
                                        "device.selectInterval"
                                      )}
                                      options={secondOptions}
                                      value={
                                        editingValues.interval
                                          ? editingValues.interval
                                          : null
                                      }
                                      onChange={(e) =>
                                        setEditingValues({
                                          ...editingValues,
                                          interval: e,
                                        })
                                      }
                                    />
                                  </Form.Item>
                                ) : (
                                  <span>
                                    {card.interval
                                      ? `${card.interval} ${getTranslation(
                                          "device.min"
                                        )}`
                                      : "-"}
                                  </span>
                                ),
                            },
                          ]}
                        />

                        {editingValues && editingValues.cardId === card.id && (
                          <div>
                            <Divider
                              style={{ padding: "0", margin: "15px 0px" }}
                            />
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
                                  setEditingValues(null);
                                }}
                                label={getTranslation("global.cancel")}
                                style={{ padding: "0", width: "80px" }}
                              />
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // form.validateFields().then(() => {
                                  handleInlineSync();
                                  // });
                                }}
                                loading={dispatchLoading}
                                label={getTranslation("global.sync")}
                                style={{ padding: "0", width: "80px" }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                );
              })}
          </div>
        </Form>
      )}
    </div>
  );

  if (isDosing) {
    return cardContent();
  }

  return (
    <div>
      <Card
        title={getTranslation("device.dosingChannelConfigrations")}
        bordered={false}
        className="shadow-box"
        extra={
          <IoClose
            className="close-icon"
            data-testid="close-icon"
            onClick={handleOnCancel}
          />
        }
      >
        {cardContent()}
        <DeviceDosingECPH />
      </Card>
    </div>
  );
};

export default DosingChannel;
