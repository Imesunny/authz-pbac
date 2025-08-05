import Button from "@/components/common/button";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { getTranslation } from "@/translation/i18n";
import {
  Col,
  Row,
  Form as AntdForm,
  Switch,
  InputNumber,
  Divider,
  Flex,
  Typography,
  // Grid,
} from "antd";
import { useEffect, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import { Polyhouse } from "@/pages/farm/types";
import FarmSelectors from "@/redux/farm/farmSelectors";
import UserSelectors from "@/redux/user/selectors";
import UserActions from "@/redux/user/actions";
import AlertConfigActions from "@/redux/alertConfigs/action";
import { channelOptions, toJSONRuleOperators } from "../utils";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { BaseOptionType } from "antd/es/select";
import { Sensor } from "@/pages/polyhouse/types";
import { JSONRuleCondition, JSONRuleOPerators } from "../const";
import { IdentifierPrefix } from "@/pages/dashboard/polyhouseDetails/dashboardSensorCard";

const selectError = makeSelectErrorModel();
// const { useBreakpoint } = Grid;
const AddAlertConfigButton = () => {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnd, setIsAnd] = useState(true);
  const [selectedPolyhouse, setSelectedPolyhouse] = useState<Polyhouse | null>(
    null
  );
  const [conditionSensorIndexUnit, setConditionSensorIndexUnit] = useState<{
    [key: number]: string;
  }>({});
  const [form] = useForm();
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const currentFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, currentFarmId)
  );
  const sensors = useAppSelector(PolyhouseSelectors.SelectSensors);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [AlertConfigActions.ADD_ALERT_CONFIG])
  );
  const error = useAppSelector((state) =>
    selectError(state, [AlertConfigActions.ADD_ALERT_CONFIG_FINISHED])
  );
  const polyhouses = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );
  // const screen = useBreakpoint();
  const sensorOptions: BaseOptionType[] = [];
  sensors?.map((sensor: Sensor) => {
    let area = "";
    const id = sensor.zoneId;

    if (id.includes(IdentifierPrefix.polyhouse) && selectedPolyhouse) {
      area = selectedPolyhouse.name;
    }

    if (
      id.includes(IdentifierPrefix.zone) &&
      selectedPolyhouse &&
      selectedPolyhouse.zones
    ) {
      selectedPolyhouse.zones.forEach((zone) => {
        if (zone.zoneId === id) area = zone.name;
      });
    }

    if (
      id.includes(IdentifierPrefix.nursery) &&
      selectedPolyhouse &&
      selectedPolyhouse.nurseries
    ) {
      selectedPolyhouse.nurseries.forEach((nursery) => {
        if (nursery.nurseryId === id) area = nursery.name;
      });
    }

    for (const parameter of sensor.parameters) {
      sensorOptions.push({
        label: `${parameter.uiLabel} (${area})`,
        value: `${sensor.sensorId}${parameter.parameterId}`,
        parameterId: parameter.parameterId,
        sensorId: sensor.sensorId,
      });
    }
  });

  const polyhouseOptions = polyhouses.map((polyhouse: any) => ({
    label: polyhouse.name,
    value: polyhouse.polyhouseId,
  }));
  const users = useAppSelector(UserSelectors.selectUsers);
  const userOptions = users.map((user: any) => ({
    label: `${user.firstName} ${user.lastName}`,
    value: user.userId,
  }));
  const conditions = AntdForm.useWatch("conditions", form);
  const handleCancel = () => {
    form.resetFields();
    setIsModalOpen(false);
    setConditionSensorIndexUnit({});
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
  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const transformedConditions = fromConditionsToJSONRules(conditions);
      values.conditions = transformedConditions;
      values.farmId = currentFarmId;
      dispatch(AlertConfigActions.addAlertConfig(values));
    });
  };

  const onPolyHouseChange = (polyhouseId: string) => {
    const polyhouse = polyhouses.find(
      (polyhouse: Polyhouse) => polyhouse.polyhouseId === polyhouseId
    );
    if (polyhouse) {
      dispatch(
        PolyhouseActions.requestSensorData(polyhouse.polyhouseId, "", {
          deviceId: currentFarm?.device?.deviceId,
          farmId: currentFarmId,
          zoneId: polyhouse.polyhouseId,
          withZoneAndNursery: "true",
        })
      );
      form.setFieldsValue({ conditions: [{}] });
      setSelectedPolyhouse(polyhouse);
    }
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
      (sensor: any) => sensor.sensorId === option.sensorId
    );
    if (sensor) {
      const parameter = sensor.parameters.find(
        (parameter: any) => parameter.parameterId === option.parameterId
      );
      const updatedConditionSensorIndexUnit = { ...conditionSensorIndexUnit };
      updatedConditionSensorIndexUnit[index] = parameter.unit;
      setConditionSensorIndexUnit(updatedConditionSensorIndexUnit);
    }
  };

  const onAndClick = () => {
    setIsAnd(!isAnd);
  };

  const onPeriodicityUnitChange = (value: string) => {
    form.setFieldsValue({ periodicityUnit: value });
  };

  const onButtonClick = () => {
    setIsModalOpen(true);
  };
  useEffect(() => {
    if (!polyhouses || (polyhouses.length === 0 && currentFarmId)) {
      dispatch(PolyhouseActions.fetchPolyhouses());
    }
    if (!users || users.length === 0) {
      dispatch(UserActions.fetchUsers());
    }
  }, [currentFarmId]);

  useEffect(() => {
    if (!loading && !error) {
      form.resetFields();
      setIsModalOpen(false);
      setConditionSensorIndexUnit({});
    }
  }, [loading, error]);

  return (
    <>
      <Button
        type="primary"
        label={
          // !screen.xs
          //   ?
          getTranslation("alertConfig.addAlertConfig")
          // : getTranslation("global.add")
        }
        onClick={onButtonClick}
        style={{ padding: "0 15px" }}
      />
      <Modal
        data-testid="add-alert-config-modal"
        destroyOnClose={true}
        style={{ padding: "20px 30px", top: 10 }}
        title={getTranslation("alertConfig.addAlertConfig")}
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleSubmit}
        confirmLoading={loading}
        okText={getTranslation("global.add")}
        cancelText={getTranslation("global.cancel")}
        // onClose={handleCancel}
        width={1100}
      >
        {error && <FullAlertError error={error} />}
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            conditions: [{}],
          }}
        >
          <div style={{ display: "none" }}>
            <Input name="periodicityUnit" />
          </div>
          <Row gutter={24}>
            <Col xs={24} sm={8}>
              <Input
                label={getTranslation("global.name")}
                name="name"
                placeholder={getTranslation("global.namePlaceholder")}
                rules={[
                  {
                    required: true,
                    message: getTranslation("global.nameError"),
                  },
                ]}
              />
            </Col>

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
                <InputNumber
                  placeholder={getTranslation(
                    "alertConfig.periodicityPlaceholder"
                  )}
                  addonAfter={
                    <Select
                      onChange={onPeriodicityUnitChange}
                      style={{ minWidth: "100px" }}
                      placeholder={"Unit"}
                      options={[
                        {
                          label: getTranslation("global.minutes"),
                          value: "MINUTES",
                        },
                        {
                          label: getTranslation("global.hours"),
                          value: "HOURS",
                        },
                        { label: getTranslation("global.days"), value: "DAYS" },
                      ]}
                    />
                  }
                />
              </AntdForm.Item>
            </Col>
            <Col xs={24} md={8}>
              <AntdForm.Item
                name="polyhouseId"
                label={getTranslation("global.polyhouse")}
                rules={[
                  {
                    required: true,
                    message: getTranslation("task.selectPolyhouseError"),
                  },
                ]}
              >
                <Select
                  data-testid="taskArea-select"
                  placeholder={getTranslation(
                    "task.selectPolyhousePlaceholder"
                  )}
                  options={polyhouseOptions}
                  onChange={onPolyHouseChange}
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
            <Col xs={24} sm={6}>
              <AntdForm.Item
                layout="vertical"
                label={getTranslation("alertConfig.isActive")}
                name={"isActive"}
                initialValue={true}
              >
                <Switch defaultValue={true} />
              </AntdForm.Item>
            </Col>
          </Row>
          <Divider>{getTranslation("alertConfig.conditions")}</Divider>
          <AntdForm.List name="conditions">
            {(fields, { add, remove }) => (
              <div
                className="alert-conditions"
                style={{ display: "flex", rowGap: 16, flexDirection: "column" }}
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
                                <Select
                                  placeholder={getTranslation(
                                    "polyhouse.addSensorData.selectSensorPlaceholder"
                                  )}
                                  options={sensorOptions}
                                  onChange={(_, option) => {
                                    onSensorChange(option, index);
                                  }}
                                />
                              </AntdForm.Item>
                              <div style={{ display: "none" }}>
                                <AntdForm.Item
                                  name={[field.name, "parameterId"]}
                                >
                                  <Input />
                                </AntdForm.Item>
                                <AntdForm.Item name={[field.name, "sensorId"]}>
                                  <Input />
                                </AntdForm.Item>
                              </div>
                            </Flex>
                          </Col>
                          <Col xs={24} sm={6}>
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
                              <Select
                                placeholder={getTranslation(
                                  "alertCOnfig.selectOperatorPlaceholder"
                                )}
                                options={[
                                  {
                                    label: getTranslation(
                                      "alertConfig.increasesAbove"
                                    ),
                                    value: "increaseAbove",
                                  },
                                  {
                                    label: getTranslation(
                                      "alertConfig.decreasesBelow"
                                    ),
                                    value: "decreseBelow",
                                  },
                                  {
                                    label: getTranslation(
                                      "alertConfig.isBetween"
                                    ),
                                    value: "isBetween",
                                  },
                                ]}
                              />
                            </AntdForm.Item>
                          </Col>

                          {conditions &&
                            conditions[index]?.operator !== "isBetween" && (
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
                                  <InputNumber
                                    className="common-input"
                                    placeholder={getTranslation(
                                      "alertConfig.valuePlaceholder"
                                    )}
                                    addonAfter={unit || "Unit"}
                                  />
                                </AntdForm.Item>
                              </Col>
                            )}

                          {conditions &&
                            conditions[index]?.operator === "isBetween" && (
                              <>
                                <Col xs={24} sm={4}>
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
                                      addonAfter={unit || "Unit"}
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
                                      addonAfter={unit || "Unit"}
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
                                }}
                              />
                            )}
                          </Col>
                        </Row>
                        {index !== conditions?.length - 1 && (
                          <Divider style={{ margin: "0px 0px" }}>
                            <Button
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
                <Flex justify="center">
                  <Button
                    type="primary"
                    label={getTranslation("alertConfig.addCondition")}
                    onClick={() => {
                      add();
                    }}
                    style={{ marginTop: "5px", width: "150px" }}
                  />
                </Flex>
                {/* <AntdForm.ErrorList errors={errors} /> */}
              </div>
            )}
          </AntdForm.List>
        </Form>
      </Modal>
    </>
  );
};

export default AddAlertConfigButton;
