import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigActions from "@/redux/alertConfigs/action";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import {
  Col,
  Divider,
  Flex,
  Modal,
  Row,
  Switch,
  Tag,
  Form as AntdForm,
  Button as AntdButton,
  Typography,
  Select,
  Popconfirm,
  InputNumber,
  Input,
} from "antd";
import EditableAlertConfigField from "./editableAlertConfigField";
import Form, { useForm } from "@/components/common/form";
import {
  DEVICE_STATUS,
  channelOptions,
  channelToColor,
  ruleOperators,
  toJSONRuleOperators,
  toNormalRuleOperators,
  toOperatorLabel,
} from "../utils";
import UserSelectors from "@/redux/user/selectors";
import { User } from "@/pages/userManagement/types";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import Button from "@/components/common/button";
import { DeleteOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import PolyhouseActions from "@/redux/polyhouse/action";
import { Parameter, Sensor } from "@/pages/polyhouse/types";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { BaseOptionType } from "antd/es/select";
import { JSONRuleCondition, JSONRuleOPerators } from "../const";

const selectError = makeSelectErrorModel();
const AlertConfigDetailsModal = () => {
  const dispatch = useAppDispatch();
  const [isAnd, setIsAnd] = useState(true);
  const [conditionSensorIndexUnit, setConditionSensorIndexUnit] = useState<{
    [key: number]: string;
  }>({});
  const [form] = useForm();
  const selectedAlertConfig = useAppSelector(
    AlertConfigsSelectors.selectSelectedAlertConfig
  );
  const conditionUpdateLoading = useAppSelector((state) =>
    requestingSelector(
      state,
      [AlertConfigActions.UPDATE_ALERT_CONFIG],
      "conditions"
    )
  );
  const conditionUpdateError = useAppSelector((state) =>
    selectError(
      state,
      AlertConfigActions.UPDATE_ALERT_CONFIG_FINISHED,
      "conditions"
    )
  );
  const deleteAlertConfigLoading = useAppSelector((state) =>
    requestingSelector(state, [AlertConfigActions.DELETE_ALERT_CONFIG])
  );
  const deleteAlertConfigError = useAppSelector((state) =>
    selectError(state, AlertConfigActions.DELETE_ALERT_CONFIG_FINISHED)
  );
  const users = useAppSelector(UserSelectors.selectUsers);
  const userOptions = users.map((user: User) => ({
    label: `${user.firstName} ${user.lastName}`,
    value: user.userId,
  }));
  const conditions = AntdForm.useWatch("conditions", form);
  const isEditCondition = AntdForm.useWatch("isEditCondition", form);
  const sensors = useAppSelector(PolyhouseSelectors.SelectSensors);
  const sensorOptions: BaseOptionType[] = [];
  sensors?.map((sensor: Sensor) => {
    for (const parameter of sensor.parameters) {
      sensorOptions.push({
        label: `${parameter.uiLabel}`,
        value: `${sensor.sensorId}${parameter.parameterId}`,
        parameterId: parameter.parameterId,
        sensorId: sensor.sensorId,
      });
    }
  });
  const polyhouses = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );

  const onClose = () => {
    form.resetFields();
    dispatch(AlertConfigActions.selectAlertConfig(null));
    setConditionSensorIndexUnit({});
  };

  const getUserName = (userId: string) => {
    const user = users.find((user: User) => user.userId === userId);
    return user ? `${user.firstName} ${user.lastName}` : "";
  };
  const getSensorName = (sensorId: string, parameterId: string) => {
    const sensor = sensors?.find(
      (sensor: Sensor) => sensor?.sensorId === sensorId
    );
    const parameter = sensor?.parameters.find(
      (parameter: Parameter) => parameter.parameterId === parameterId
    );
    return parameter ? parameter.uiLabel : "";
  };
  const getPolyhouseName = (polyhouseId: string) => {
    const polyhouse = polyhouses?.find(
      (polyhouse: any) => polyhouse.polyhouseId === polyhouseId
    );
    return polyhouse ? polyhouse.name : "";
  };
  const onAndClick = () => {
    setIsAnd(!isAnd);
  };

  const onConditionSave = () => {
    const conditions = form.getFieldValue("conditions");

    const rules = fromConditionsToJSONRules(conditions);
    dispatch(
      AlertConfigActions.updateAlertConfig(
        { id: selectedAlertConfig?.alertConfigId, data: { conditions: rules } },
        "conditions"
      )
    );
  };

  const fromConditionsToJSONRules = (conditions: any) => {
    let ruleObject: { [key: string]: any[] } = {};
    let topLevelKey: string = JSONRuleCondition.ALL;
    if (!isAnd) topLevelKey = JSONRuleCondition.ANY;
    ruleObject[topLevelKey] = [];
    conditions.map((condition: any) => {
      if (condition.operator !== JSONRuleOPerators.IS_BETWEEN) {
        ruleObject[topLevelKey].push({
          fact: `${condition.sensorId}${condition.parameterId}`,
          operator: toJSONRuleOperators[condition.operator],
          value: condition.value,
          params: {
            sensorId: condition.sensorId,
            parameterId: condition.parameterId,
          },
        });
      } else {
        ruleObject[topLevelKey].push({
          fact: `${condition.sensorId}${condition.parameterId}`,
          operator: JSONRuleOPerators.GREATER_THAN,
          value: condition?.minValue,
          params: {
            sensorId: condition.sensorId,
            parameterId: condition.parameterId,
          },
        });
        ruleObject[topLevelKey].push({
          fact: `${condition.sensorId}${condition.parameterId}`,
          operator: JSONRuleOPerators.LESS_THAN,
          value: condition?.maxValue,
          params: {
            sensorId: condition.sensorId,
            parameterId: condition.parameterId,
          },
        });
      }
    });
    return ruleObject;
  };
  const deleteAlertConfig = () => {
    dispatch(
      AlertConfigActions.deleteAlertConfig(selectedAlertConfig?.alertConfigId)
    );
  };
  const onSensorChange = (option: any, index: number) => {
    form.setFields([
      {
        name: ["conditions", index, "parameterId"],
        value: option.parameterId,
      },
      {
        name: ["conditions", index, "sensorId"],
        value: option.sensorId,
      },
    ]);
    const sensor = sensors.find(
      (sensor: Sensor) => sensor.sensorId === option.sensorId
    );
    if (sensor) {
      const parameter = sensor.parameters.find(
        (parameter: Parameter) => parameter.parameterId === option.parameterId
      );
      const updatedConditionSensorIndexUnit = { ...conditionSensorIndexUnit };
      updatedConditionSensorIndexUnit[index] = parameter.unit;
      setConditionSensorIndexUnit(updatedConditionSensorIndexUnit);
    }
  };

  useEffect(() => {
    if (selectedAlertConfig && selectedAlertConfig?.type !== DEVICE_STATUS) {
      const conditions = selectedAlertConfig?.conditions;
      const rootKey = Object.keys(conditions)[0];
      rootKey === JSONRuleCondition.ALL ? setIsAnd(true) : setIsAnd(false);
      const conditionsInJSONRuleForm = conditions[rootKey];
      const conditionIndexUnit: { [key: number]: string } = {};
      const condtionsInOptionForm = conditionsInJSONRuleForm?.map(
        (condition: any, index: number) => {
          const sensor = sensors.find(
            (sensor: Sensor) => sensor.sensorId === condition.params.sensorId
          );
          const parameter = sensor?.parameters.find(
            (parameter: Parameter) =>
              parameter.parameterId === condition.params.parameterId
          );
          conditionIndexUnit[index] = parameter?.unit;
          return {
            value: condition.value,
            operator: toNormalRuleOperators[condition?.operator],
            sensor: condition?.params.sensorId + condition?.params.parameterId,
            parameterId: condition.params.parameterId,
            sensorId: condition.params.sensorId,
          };
        }
      );
      setConditionSensorIndexUnit(conditionIndexUnit);
      form.setFieldsValue({
        conditions: condtionsInOptionForm,
      });
    }
  }, [sensors]);

  useEffect(() => {
    if (selectedAlertConfig) {
      dispatch(
        PolyhouseActions.requestSensorData(selectedAlertConfig.polyhouseId, "")
      );
    }
  }, [selectedAlertConfig]);

  useEffect(() => {
    if (conditionUpdateError) {
      form.setFields([
        {
          name: "conditions",
          errors: [conditionUpdateError.message],
        },
      ]);
    }
    if (!conditionUpdateLoading && !conditionUpdateError) {
      form.setFields([
        {
          name: "isEditCondition",
          value: false,
        },
      ]);
    }
  }, [conditionUpdateError, conditionUpdateLoading]);

  useEffect(() => {
    if (!deleteAlertConfigLoading && !deleteAlertConfigError) {
      dispatch(AlertConfigActions.selectAlertConfig(null));
    }
  }, [deleteAlertConfigLoading, deleteAlertConfigError]);

  return (
    <Modal
      data-testid="alert-config-details-modal"
      title={getTranslation("alertConfigs.alertDetails")}
      open={!!selectedAlertConfig}
      onCancel={onClose}
      footer={
        selectedAlertConfig?.type !== DEVICE_STATUS && (
          <Popconfirm
            title={getTranslation("global.areYouSure")}
            okText={getTranslation("global.yes")}
            cancelText={getTranslation("global.cancel")}
            onConfirm={deleteAlertConfig}
          >
            <Button
              loading={deleteAlertConfigLoading}
              style={{ width: "100px" }}
              type="primary"
              danger
              label={getTranslation("global.delete")}
            />
          </Popconfirm>
        )
      }
      width={1100}
      style={{ top: 20 }}
      destroyOnClose
    >
      <Form form={form}>
        {deleteAlertConfigError && (
          <FullAlertError error={deleteAlertConfigError} />
        )}
        <Row gutter={10}>
          <Col xs={24} sm={8}>
            <Fields
              info={[
                {
                  label: getTranslation("global.name"),
                  value: (
                    <div style={{ minHeight: "40px" }}>
                      <EditableAlertConfigField
                        fieldName="name"
                        value={selectedAlertConfig?.name}
                        placeholder={getTranslation("global.name")}
                        form={form}
                        udf={{
                          inputDataTestId: "name-input",
                          alertConfigId: selectedAlertConfig?.alertConfigId,
                        }}
                      >
                        {selectedAlertConfig?.name}
                      </EditableAlertConfigField>
                    </div>
                  ),
                },
              ]}
            />
          </Col>
          <Col xs={24} sm={8}>
            <EditableAlertConfigField
              fieldName="periodicity"
              value={selectedAlertConfig?.periodicity}
              placeholder={getTranslation("global.name")}
              form={form}
              udf={{
                inputDataTestId: "description-input",
                alertConfigId: selectedAlertConfig?.alertConfigId,
                periodicityUnit: selectedAlertConfig?.periodicityUnit,
              }}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Fields
              info={[
                {
                  label: getTranslation("global.polyhouse"),
                  value: getPolyhouseName(selectedAlertConfig?.polyhouseId),
                },
              ]}
            />
          </Col>
        </Row>
        <Row gutter={10}>
          <Col xs={24} sm={8}>
            <Fields
              info={[
                {
                  label: getTranslation("alertConfig.recieveAlertOn"),
                  value: (
                    <div style={{ minHeight: "40px" }}>
                      <EditableAlertConfigField
                        fieldName="channels"
                        value={selectedAlertConfig?.channels}
                        placeholder={getTranslation(
                          "alertConfig.recieveAlertOnPlaceholder"
                        )}
                        form={form}
                        udf={{
                          options: channelOptions,
                          inputDataTestId: "channels-select",
                          alertConfigId: selectedAlertConfig?.alertConfigId,
                        }}
                        type="multiple"
                      >
                        <Flex>
                          {selectedAlertConfig?.channels.map(
                            (channel: string) => {
                              return (
                                <Tag color={channelToColor[channel]}>
                                  {channel}
                                </Tag>
                              );
                            }
                          )}
                        </Flex>
                      </EditableAlertConfigField>
                    </div>
                  ),
                },
              ]}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Fields
              info={[
                {
                  label: getTranslation("alertConfig.subscribers"),
                  value: (
                    <div style={{ minHeight: "40px" }}>
                      <EditableAlertConfigField
                        fieldName="subscribers"
                        value={selectedAlertConfig?.subscribers}
                        placeholder={getTranslation(
                          "alertConfig.subscribersPlaceholder"
                        )}
                        form={form}
                        udf={{
                          options: userOptions,
                          inputDataTestId: "subscribers-select",
                          alertConfigId: selectedAlertConfig?.alertConfigId,
                        }}
                        type="multiple"
                      >
                        <Flex>
                          {selectedAlertConfig?.subscribers
                            .map((subscriber: string) => {
                              return getUserName(subscriber);
                            })
                            .join(", ")}
                        </Flex>
                      </EditableAlertConfigField>
                    </div>
                  ),
                },
              ]}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Fields
              info={[
                {
                  label: getTranslation("alertConfig.isActive"),
                  value: (
                    <div style={{ minHeight: "40px" }}>
                      <EditableAlertConfigField
                        fieldName="isActive"
                        value={selectedAlertConfig?.isActive}
                        placeholder={getTranslation("global.name")}
                        form={form}
                        udf={{
                          inputDataTestId: "isActive-input",
                          alertConfigId: selectedAlertConfig?.alertConfigId,
                        }}
                      >
                        {selectedAlertConfig?.name}
                      </EditableAlertConfigField>
                    </div>
                  ),
                },
              ]}
            />
          </Col>
        </Row>
        <Divider>{getTranslation("alertConfig.conditions")}</Divider>
        {selectedAlertConfig?.type === DEVICE_STATUS ? (
          <Row
            gutter={24}
            style={{
              position: "relative",
              padding: "10px 0px",
              borderRadius: "10px",
            }}
          >
            <Col xs={24} sm={7}>
              <Flex style={{ width: "100%" }} gap={15}>
                <Flex justify="center" align="center">
                  <Typography.Title
                    style={{
                      fontSize: "25px",
                      marginTop: "15px",
                      color: "#005655",
                    }}
                  >
                    {getTranslation("alertConfig.if")} -
                  </Typography.Title>
                </Flex>
                <div style={{ paddingLeft: "10px", marginTop: "20px" }}>
                  {getTranslation("alertConfig.deviceStatus")}
                </div>
              </Flex>
            </Col>
            <Col xs={24} sm={7}>
              <div style={{ paddingLeft: "10px", marginTop: "20px" }}>
                {getTranslation("alertConfig.isDown")}
              </div>
            </Col>
          </Row>
        ) : (
          <>
            <Row
              style={{ display: "flex", justifyContent: "space-between" }}
              gutter={10}
            >
              <Col xs={24} sm={8}>
                <AntdForm.Item
                  layout="horizontal"
                  label={getTranslation("alertConfig.editConditions")}
                  name={"isEditCondition"}
                  initialValue={false}
                >
                  <Switch data-testid="isEditCondition" defaultValue={false} />
                </AntdForm.Item>
              </Col>
            </Row>
            <AntdForm.List name="conditions">
              {(fields, { add, remove }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      overflowX: "hidden",
                    }}
                  >
                    {fields.map((field, index) => {
                      const unit = conditionSensorIndexUnit[index];
                      return (
                        <>
                          <Row
                            gutter={24}
                            style={{
                              position: "relative",
                              padding: "10px 0px",
                              borderRadius: "10px",
                            }}
                          >
                            <Col xs={24} sm={7}>
                              <Flex style={{ width: "100%" }} gap={15}>
                                <Flex justify="center" align="center">
                                  <Typography.Title
                                    style={{
                                      fontSize: "25px",
                                      marginTop: "15px",
                                      color: "#005655",
                                    }}
                                  >
                                    {getTranslation("alertConfig.if")} -
                                  </Typography.Title>
                                </Flex>

                                <AntdForm.Item
                                  style={{ width: "80%" }}
                                  label={getTranslation("global.sensor")}
                                  name={[field.name, "sensor"]}
                                  rules={[
                                    {
                                      required: true,
                                      message: getTranslation(
                                        "polyhouse.addSensorData.selectSensorError"
                                      ),
                                    },
                                  ]}
                                >
                                  {isEditCondition ? (
                                    <Select
                                      data-testid="sensor-select"
                                      placeholder={getTranslation(
                                        "polyhouse.addSensorData.selectSensorPlaceholder"
                                      )}
                                      options={
                                        sensorOptions ? sensorOptions : []
                                      }
                                      onChange={(_, value) => {
                                        onSensorChange(value, index);
                                      }}
                                    />
                                  ) : (
                                    <div style={{ paddingLeft: "10px" }}>
                                      {getSensorName(
                                        form.getFieldValue([
                                          "conditions",
                                          index,
                                          "sensorId",
                                        ]),
                                        form.getFieldValue([
                                          "conditions",
                                          index,
                                          "parameterId",
                                        ])
                                      )}
                                    </div>
                                  )}
                                </AntdForm.Item>
                                <div style={{ display: "none" }}>
                                  <AntdForm.Item
                                    name={[field.name, "parameterId"]}
                                  >
                                    <Input />
                                  </AntdForm.Item>
                                  <AntdForm.Item
                                    name={[field.name, "sensorId"]}
                                  >
                                    <Input />
                                  </AntdForm.Item>
                                </div>
                              </Flex>
                            </Col>
                            <Col xs={24} sm={7}>
                              <AntdForm.Item
                                label={getTranslation("alertConfig.operator")}
                                name={[field.name, "operator"]}
                                rules={[
                                  {
                                    required: true,
                                    message: getTranslation(
                                      "alertConfig.selectOperatorError"
                                    ),
                                  },
                                ]}
                              >
                                {isEditCondition ? (
                                  <Select
                                    data-testid="operator-select"
                                    placeholder={getTranslation(
                                      "alertCOnfig.selectOperatorPlaceholder"
                                    )}
                                    options={[
                                      {
                                        label: getTranslation(
                                          "alertConfig.increasesAbove"
                                        ),
                                        value: ruleOperators.increaseAbove,
                                      },
                                      {
                                        label: getTranslation(
                                          "alertConfig.decreasesBelow"
                                        ),
                                        value: ruleOperators.decreaseBelow,
                                      },
                                      {
                                        label: getTranslation(
                                          "alertConfig.isBetween"
                                        ),
                                        value: ruleOperators.isBetween,
                                      },
                                    ]}
                                  />
                                ) : (
                                  <div style={{ paddingLeft: "10px" }}>
                                    {
                                      toOperatorLabel[
                                        form.getFieldValue([
                                          "conditions",
                                          index,
                                          "operator",
                                        ])
                                      ]
                                    }
                                  </div>
                                )}
                              </AntdForm.Item>
                            </Col>

                            {conditions &&
                              conditions[index]?.operator !==
                                ruleOperators.isBetween && (
                                <Col xs={24} sm={7}>
                                  <AntdForm.Item
                                    label={getTranslation("alertConfig.value")}
                                    name={[field.name, "value"]}
                                    rules={[
                                      {
                                        required: true,
                                        message: getTranslation(
                                          "alertConfig.valueError"
                                        ),
                                      },
                                    ]}
                                  >
                                    {isEditCondition ? (
                                      <InputNumber
                                        data-testid="value-input"
                                        className="common-input"
                                        placeholder={getTranslation(
                                          "alertConfig.valuePlaceholder"
                                        )}
                                        addonAfter={
                                          unit ||
                                          getTranslation(
                                            "inventoryManagement.unit"
                                          )
                                        }
                                      />
                                    ) : (
                                      <div style={{ paddingLeft: "10px" }}>
                                        {form.getFieldValue([
                                          "conditions",
                                          index,
                                          "value",
                                        ])}{" "}
                                        {unit}
                                      </div>
                                    )}
                                  </AntdForm.Item>
                                </Col>
                              )}

                            {conditions &&
                              conditions[index]?.operator ===
                                ruleOperators.isBetween && (
                                <>
                                  <Col span={4}>
                                    <AntdForm.Item
                                      label={getTranslation(
                                        "alertConfig.minValue"
                                      )}
                                      name={[field.name, "minValue"]}
                                      rules={[
                                        {
                                          required: true,
                                          message: getTranslation(
                                            "alertConfig.minValueError"
                                          ),
                                        },
                                        {
                                          validator: async (_, value) => {
                                            if (
                                              parseFloat(value) >=
                                              parseFloat(
                                                form.getFieldValue([
                                                  "conditions",
                                                  field.name,
                                                  "maxValue",
                                                ])
                                              )
                                            ) {
                                              return Promise.reject(
                                                getTranslation(
                                                  "polyhouse.addSensor.minValueGreaterThanMaxError"
                                                )
                                              );
                                            }
                                          },
                                        },
                                      ]}
                                    >
                                      <InputNumber
                                        className="common-input"
                                        placeholder={getTranslation(
                                          "alertConfig.minValuePlaceholder"
                                        )}
                                        addonAfter={
                                          unit ||
                                          getTranslation(
                                            "inventoryManagement.unit"
                                          )
                                        }
                                      />
                                    </AntdForm.Item>
                                  </Col>
                                  <Col xs={24} sm={4}>
                                    <AntdForm.Item
                                      label={getTranslation(
                                        "alertConfig.maxValue"
                                      )}
                                      name={[field.name, "maxValue"]}
                                      rules={[
                                        {
                                          required: true,
                                          message: getTranslation(
                                            "alertConfig.maxValueError"
                                          ),
                                        },
                                        {
                                          validator: async (_, value) => {
                                            if (
                                              parseFloat(value) <=
                                              parseFloat(
                                                form.getFieldValue([
                                                  "conditions",
                                                  field.name,
                                                  "minValue",
                                                ])
                                              )
                                            ) {
                                              return Promise.reject(
                                                getTranslation(
                                                  "polyhouse.addSensor.maxValueLessThanMinError"
                                                )
                                              );
                                            }
                                          },
                                        },
                                      ]}
                                    >
                                      <InputNumber
                                        className="common-input"
                                        placeholder={getTranslation(
                                          "alertConfig.maxValuePlaceholder"
                                        )}
                                        addonAfter={
                                          unit ||
                                          getTranslation(
                                            "inventoryManagement.unit"
                                          )
                                        }
                                      />
                                    </AntdForm.Item>
                                  </Col>
                                </>
                              )}
                            <Col xs={24} sm={2}>
                              {index !== 0 && (
                                <Button
                                  danger
                                  type="link"
                                  icon={<DeleteOutlined />}
                                  onClick={() => remove(index)}
                                  style={{
                                    cursor: "pointer",
                                    width: "20px",
                                    marginTop: "35px",
                                    display: isEditCondition ? "" : "none",
                                  }}
                                />
                              )}
                            </Col>
                          </Row>
                          {index !== conditions?.length - 1 && (
                            <Divider style={{ margin: "0px 0px" }}>
                              <Button
                                disabled={!isEditCondition}
                                onClick={onAndClick}
                                type="default"
                                label={
                                  isAnd
                                    ? getTranslation("alertConfig.AND")
                                    : getTranslation("alertConfig.OR")
                                }
                                style={{ width: "100%", padding: "10px 20px" }}
                              />
                            </Divider>
                          )}
                        </>
                      );
                    })}
                  </div>
                  {isEditCondition && (
                    <Flex justify="center">
                      <AntdButton.Group>
                        <Button
                          type="primary"
                          label={getTranslation("alertConfig.addCondition")}
                          onClick={() => {
                            add();
                          }}
                        />
                        <Button
                          loading={conditionUpdateLoading}
                          type="default"
                          data-testid="save-condition"
                          label={getTranslation("global.save")}
                          onClick={() => {
                            onConditionSave();
                          }}
                          style={{ marginLeft: "10px" }}
                        />
                      </AntdButton.Group>
                    </Flex>
                  )}
                  {/* <AntdForm.ErrorList errors={errors} /> */}
                </div>
              )}
            </AntdForm.List>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default AlertConfigDetailsModal;
