import Button from "@/components/common/button";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  ruleOperators,
  toJSONRuleOperators,
  toNormalRuleOperators,
  toOperatorLabel,
} from "@/pages/alertConfigs/utils";
import { Parameter, Sensor } from "@/pages/polyhouse/types";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { getTranslation } from "@/translation/i18n";
import {
  Col,
  Divider,
  Flex,
  Row,
  Switch,
  Form as AntdForm,
  Button as AntdButton,
  Typography,
  InputNumber,
  Input,
  Form,
  Modal,
} from "antd";
import { useForm } from "antd/es/form/Form";
import { BaseOptionType } from "antd/es/select";
import { useEffect, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import {
  JSONRuleCondition,
  JSONRuleOPerators,
} from "@/pages/alertConfigs/const";
import PolyhouseActions from "@/redux/polyhouse/action";
import DeviceActions from "@/redux/device/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import requestingSelector from "@/redux/requesting/requestingSelector";
import "../../style.scss";
import Select from "@/components/ui/select";
// import FarmSelectors from "@/redux/farm/farmSelectors";
import { Rule } from "../../types";
import FarmSelectors from "@/redux/farm/farmSelectors";

const selectError = makeSelectErrorModel();

const RuleConditionModal = ({
  isModalOpen,
  onClose,
  selectedRule,
}: {
  isModalOpen: boolean;
  onClose: () => void;
  selectedRule: Rule | null;
}) => {
  const [form] = useForm();
  const dispatch = useAppDispatch();
  const [isAnd, setIsAnd] = useState(true);
  const [conditionSensorIndexUnit, setConditionSensorIndexUnit] = useState<{
    [key: number]: string;
  }>({});

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_RULES_FINISHED, "conditions")
  );
  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_RULES], "conditions")
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const conditions = AntdForm.useWatch("conditions", form);
  const isEditCondition = AntdForm.useWatch("isEditCondition", form);
  const sensors = useAppSelector(PolyhouseSelectors.SelectSensors);
  // const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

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

  const getSensorName = (sensorId: string, parameterId: string) => {
    const sensor = sensors?.find(
      (sensor: Sensor) => sensor?.sensorId === sensorId
    );
    const parameter = sensor?.parameters.find(
      (parameter: Parameter) => parameter.parameterId === parameterId
    );
    return parameter ? parameter.uiLabel : "";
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
    if (isModalOpen && selectedRule && sensors && selectedRule?.conditions) {
      const conditions = selectedRule?.conditions;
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
  }, [sensors, selectedRule, isModalOpen]);

  useEffect(() => {
    if (selectedRule?.polyhouseId) {
      dispatch(
        PolyhouseActions.requestSensorData(selectedRule.polyhouseId, "", {
          zoneId: selectedRule.polyhouseId,
          withZoneAndNursery: "true",
          farmId: selectedFarmId,
        })
      );
    }
  }, [selectedRule]);

  const onAndClick = () => {
    setIsAnd(!isAnd);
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

  const onConditionSave = () => {
    const conditions = form.getFieldValue("conditions");
    const rules = fromConditionsToJSONRules(conditions);

    if (selectedRule)
      dispatch(
        DeviceActions.updateRules(
          "conditions",
          selectedRule.ruleId,
          {
            conditions: rules,
          },
          () => {
            form.setFieldsValue({ isEditCondition: false });
          }
        )
      );
  };

  useEffect(() => {
    if (isModalOpen) form.setFieldsValue({ isEditCondition: false });
  }, [isModalOpen]);

  return (
    <div>
      <Modal
        title={getTranslation("rule.conditions")}
        open={isModalOpen}
        onCancel={onClose}
        footer={[]}
        width={1100}
        style={{ top: 20 }}
        destroyOnClose
      >
        {error && <FullAlertError error={error} />}
        <Form form={form}>
          {selectedRule?.conditions ? (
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
                    <Switch
                      data-testid="isEditCondition"
                      defaultValue={false}
                    />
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
                          <div style={{ display: "flex" }}>
                            <div style={{ flex: 1 }}>
                              <Row
                                gutter={24}
                                style={{
                                  position: "relative",
                                  padding: "10px 0px",
                                  borderRadius: "10px",
                                }}
                              >
                                <Col xs={24} sm={7}>
                                  <Flex
                                    style={{
                                      width: "100%",
                                      alignItems: "center",
                                    }}
                                    gap={15}
                                  >
                                    <Flex
                                      justify="center"
                                      align="center"
                                      style={{
                                        width: "50px",
                                      }}
                                    >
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
                                      style={{
                                        width: "100%",
                                      }}
                                      className="margin-zero"
                                      label={getTranslation("global.sensor")}
                                      name={[field.name, "sensor"]}
                                      rules={
                                        isEditCondition
                                          ? [
                                              {
                                                required: true,
                                                message: getTranslation(
                                                  "polyhouse.addSensorData.selectSensorError"
                                                ),
                                              },
                                            ]
                                          : []
                                      }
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
                                          ) || "-"}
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
                                <Col
                                  xs={24}
                                  sm={7}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  <AntdForm.Item
                                    style={{
                                      width: "100%",
                                    }}
                                    label={getTranslation(
                                      "alertConfig.operator"
                                    )}
                                    name={[field.name, "operator"]}
                                    rules={
                                      isEditCondition
                                        ? [
                                            {
                                              required: true,
                                              message: getTranslation(
                                                "alertConfig.selectOperatorError"
                                              ),
                                            },
                                          ]
                                        : []
                                    }
                                    className="margin-zero"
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
                                        ]}
                                      />
                                    ) : (
                                      <div style={{ paddingLeft: "10px" }}>
                                        {toOperatorLabel[
                                          form.getFieldValue([
                                            "conditions",
                                            index,
                                            "operator",
                                          ])
                                        ] || "-"}
                                      </div>
                                    )}
                                  </AntdForm.Item>
                                </Col>

                                {conditions &&
                                  conditions[index]?.operator !==
                                    ruleOperators.isBetween && (
                                    <Col
                                      xs={24}
                                      sm={7}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <AntdForm.Item
                                        label={getTranslation(
                                          "alertConfig.value"
                                        )}
                                        name={[field.name, "value"]}
                                        className="margin-zero"
                                        rules={
                                          isEditCondition
                                            ? [
                                                {
                                                  required: true,
                                                  message: getTranslation(
                                                    "alertConfig.valueError"
                                                  ),
                                                },
                                              ]
                                            : []
                                        }
                                      >
                                        {isEditCondition ? (
                                          <InputNumber
                                            data-testid="value-input"
                                            placeholder={getTranslation(
                                              "alertConfig.valuePlaceholder"
                                            )}
                                            addonAfter={
                                              unit ||
                                              getTranslation(
                                                "inventoryManagement.unit"
                                              )
                                            }
                                            type="number"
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
                                          className="margin-zero"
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
                                        marginTop: "5px",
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
                                    style={{
                                      width: "100%",
                                      padding: "10px 20px",
                                    }}
                                  />
                                </Divider>
                              )}
                            </div>
                          </div>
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
                            disabled={
                              fields.length === 10 || fields.length > 10
                            }
                          />
                          <Button
                            loading={loading}
                            type="default"
                            data-testid="save-condition"
                            label={getTranslation("global.save")}
                            onClick={() => {
                              form.validateFields().then(() => {
                                onConditionSave();
                              });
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
          ) : (
            <>
              <div style={{ display: "flex" }}>
                <div style={{ flex: 1 }}>
                  <Row
                    gutter={24}
                    style={{
                      position: "relative",
                      padding: "10px 0px",
                      borderRadius: "10px",
                    }}
                  >
                    <Col xs={24} sm={7}>
                      <Flex
                        style={{
                          width: "100%",
                          alignItems: "center",
                        }}
                        gap={15}
                      >
                        <Flex
                          justify="center"
                          align="center"
                          style={{
                            width: "50px",
                          }}
                        >
                          <Typography.Title
                            style={{
                              fontSize: "25px",
                              marginTop: "15px",
                              color: "#005655",
                            }}
                          >
                            {getTranslation("alertConfig.if")}
                          </Typography.Title>
                        </Flex>
                        {getTranslation("alertConfig.deviceStatus")}
                      </Flex>
                    </Col>
                    <Col
                      xs={24}
                      sm={7}
                      style={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {getTranslation("alertConfig.isDown")}
                    </Col>
                  </Row>
                </div>
              </div>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default RuleConditionModal;
