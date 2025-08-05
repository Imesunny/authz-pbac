import Button from "@/components/common/button";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";

import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppSelector } from "@/hooks/redux";
import {
  JSONRuleCondition,
  JSONRuleOPerators,
} from "@/pages/alertConfigs/const";
import { toJSONRuleOperators } from "@/pages/alertConfigs/utils";
import { IdentifierPrefix } from "@/pages/dashboard/polyhouseDetails/dashboardSensorCard";
import { Polyhouse, Sensor } from "@/pages/polyhouse/types";
import DeviceActions from "@/redux/device/action";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { getTranslation } from "@/translation/i18n";
import { DeleteOutlined } from "@ant-design/icons";
import {
  Form as AntdForm,
  Checkbox,
  Col,
  Divider,
  Flex,
  InputNumber,
  Row,
  Steps,
  Switch,
  Typography,
} from "antd";
import { BaseOptionType } from "antd/es/select";
import { useEffect, useState } from "react";
import {
  TbCircleNumber1,
  TbCircleNumber2,
  TbCircleNumber3,
} from "react-icons/tb";
import { useDispatch } from "react-redux";
import AddRuleControlTab from "./addRuleControlTab";

const selectError = makeSelectErrorModel();
interface AddRuleModalProps {
  isModalOpen: boolean;
  handleCancel: () => void;
}

const AddRuleModal = ({ isModalOpen, handleCancel }: AddRuleModalProps) => {
  const dispatch = useDispatch();
  const [form] = useForm();
  const [isAnd, setIsAnd] = useState(true);
  const [steps, setSteps] = useState(0);

  const [sensorOptions, setSensorOptions] = useState<BaseOptionType[]>([]);
  const [selectedCheckbox, setSelectedCheckbox] = useState("");

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const [stepOneValues, setStepOneValues] = useState<{
    [k: string]: any;
  } | null>(null);

  const [stepTwoValues, setStepTwoValues] = useState<{
    [k: string]: any;
  } | null>(null);
  const conditions = AntdForm.useWatch("conditions", form);
  const [conditionSensorIndexUnit, setConditionSensorIndexUnit] = useState<{
    [key: number]: string;
  }>({});

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.ADD_RULES_FINISHED)
  );

  const sensors = useAppSelector(PolyhouseSelectors.SelectSensors);

  useEffect(() => {
    if (selectedCheckbox === "polyhouse") {
      const updatedSensorOptions: BaseOptionType[] = [];
      sensors?.map((sensor: Sensor) => {
        const id = sensor.zoneId;
        if (id && id.includes(IdentifierPrefix.polyhouse))
          for (const parameter of sensor.parameters) {
            updatedSensorOptions.push({
              label: `${parameter.uiLabel}`,
              value: `${sensor.sensorId}${parameter.parameterId}`,
              parameterId: parameter.parameterId,
              sensorId: sensor.sensorId,
            });
          }
      });
      setSensorOptions(updatedSensorOptions);
    }

    if (selectedCheckbox === "zones") {
      const updatedSensorOptions: BaseOptionType[] = [];
      sensors?.map((sensor: Sensor) => {
        const id = sensor.zoneId;
        if (id && id.includes(IdentifierPrefix.zone))
          for (const parameter of sensor.parameters) {
            updatedSensorOptions.push({
              label: `${parameter.uiLabel}`,
              value: `${sensor.sensorId}${parameter.parameterId}`,
              parameterId: parameter.parameterId,
              sensorId: sensor.sensorId,
            });
          }
      });
      setSensorOptions(updatedSensorOptions);
    }

    if (selectedCheckbox === "nurseries") {
      const updatedSensorOptions: BaseOptionType[] = [];
      sensors?.map((sensor: Sensor) => {
        const id = sensor.zoneId;
        if (id && id.includes(IdentifierPrefix.nursery))
          for (const parameter of sensor.parameters) {
            updatedSensorOptions.push({
              label: `${parameter.uiLabel}`,
              value: `${sensor.sensorId}${parameter.parameterId}`,
              parameterId: parameter.parameterId,
              sensorId: sensor.sensorId,
            });
          }
      });
      setSensorOptions(updatedSensorOptions);
    }
  }, [selectedCheckbox]);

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

  const polyhouses = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );
  const polyhouseOptions = polyhouses.map((polyhouse: any) => ({
    label: polyhouse.name,
    value: polyhouse.polyhouseId,
  }));

  const onPolyHouseChange = (polyhouseId: string) => {
    const polyhouse = polyhouses.find(
      (polyhouse: Polyhouse) => polyhouse.polyhouseId === polyhouseId
    );
    if (polyhouse) {
      dispatch(
        PolyhouseActions.requestSensorData(polyhouse.polyhouseId, "", {
          farmId: currentFarmId,
          zoneId: polyhouse.polyhouseId,
          withZoneAndNursery: "true",
        })
      );
    }
  };

  const fromConditionsToJSONRules = (conditions: any) => {
    const ruleObject: { [key: string]: any[] } = {};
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
    if (steps === 2) {
      form.validateFields().then((values) => {
        const config = stepTwoValues ? Object.values(stepTwoValues).flat() : [];

        if (values?.periodicity) {
          values = {
            ...values,
            periodicity:
              values?.periodicity.hour() * 3600 +
              values?.periodicity.minute() * 60 +
              values?.periodicity.second(),
          };
          config.push({ type: "NOTIFICATION", isActive: true, config: values });
        }
        const transformedConditions = stepOneValues
          ? fromConditionsToJSONRules(stepOneValues.conditions)
          : "";
        const payload = {
          ...stepOneValues,
          conditions: transformedConditions,
          actions: config,
        };

        dispatch(
          DeviceActions.addRule(payload, () => {
            handleCancel();
          })
        );
      });
    }
  };

  useEffect(() => {
    if (!polyhouses || (polyhouses.length === 0 && currentFarmId)) {
      dispatch(PolyhouseActions.fetchPolyhouses());
    }
  }, [currentFarmId]);

  useEffect(() => {
    setSteps(0);
    form.resetFields();
    dispatch(removeByActionType(DeviceActions.ADD_RULES_FINISHED));
  }, [isModalOpen]);

  const footer = () => {
    if (steps === 0) {
      return [
        <Button
          style={{ width: "10%" }}
          key="cancel"
          onClick={() => handleCancel()}
          label={getTranslation("global.cancel")}
          type="default"
        />,
        <Button
          style={{ width: "10%" }}
          key="next"
          type="primary"
          onClick={() =>
            form.validateFields().then((values) => {
              setSelectedCheckbox("polyhouse");
              setStepOneValues(values);
              setSteps(1);
            })
          }
          label={getTranslation("global.next")}
        />,
      ];
    } else if (steps === 1) {
      return [
        <Button
          style={{ width: "10%" }}
          key="back"
          onClick={() => setSteps(0)}
          label={getTranslation("global.back")}
          type="default"
        />,
        <Button
          style={{ width: "10%" }}
          key="next"
          type="primary"
          onClick={() =>
            form.validateFields().then((values) => {
              setStepOneValues((prevState) => ({ ...prevState, ...values }));
              setSteps(2);
            })
          }
          label={getTranslation("global.next")}
        />,
      ];
    } else if (steps === 2) {
      return [
        <Button
          style={{ width: "10%" }}
          key="back"
          onClick={() => setSteps(0)}
          label={getTranslation("global.back")}
          type="default"
        />,
        <Button
          style={{ width: "10%" }}
          key="next"
          type="primary"
          onClick={() => handleSubmit()}
          label={getTranslation("global.done")}
        />,
      ];
    }
  };
  const changeStep = (index: number) => {
    if (index === 1) {
      form
        .validateFields()
        .then(() => {})
        .catch(() => {});
    }
  };

  const handleCheckboxChange = (checkboxName: string) => {
    setSelectedCheckbox(checkboxName);
  };

  return (
    <div>
      <Modal
        title={getTranslation("rule.addRules")}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={footer()}
        width={1000}
      >
        {error && <FullAlertError error={error} />}
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: "20px" }}
          initialValues={{
            conditions: [{}],
          }}
        >
          <div style={{ width: "50%" }}>
            <Steps
              current={steps}
              onChange={changeStep}
              direction={"horizontal"}
              size="default"
              style={{ height: "100%", width: "100%" }}
              items={[
                {
                  title: <span>{getTranslation("rule.basicDetails")}</span>,
                  description: <div style={{ paddingTop: "10px" }} />,
                  icon: <TbCircleNumber1 style={{ fontSize: "30px" }} />,
                  disabled: steps === 1,
                },
                {
                  title: <span>{getTranslation("rule.conditions")}</span>,
                  description: <div style={{ paddingTop: "10px" }} />,
                  icon: <TbCircleNumber2 style={{ fontSize: "30px" }} />,
                  disabled: steps === 0,
                },
                {
                  title: <span>{getTranslation("rule.action")}</span>,
                  description: <div style={{ paddingTop: "10px" }} />,
                  icon: <TbCircleNumber3 style={{ fontSize: "30px" }} />,
                  disabled: steps === 0,
                },
              ]}
            />
          </div>

          <Divider />
          {
            {
              [0]: (
                <>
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

                    <Col xs={24} md={8}>
                      <AntdForm.Item
                        name="polyhouseId"
                        label={
                          isFarmTypeOpen
                            ? getTranslation("global.plots")
                            : getTranslation("global.polyhouse")
                        }
                        rules={[
                          {
                            required: true,
                            message: isFarmTypeOpen
                              ? getTranslation("global.selectPlotError")
                              : getTranslation("task.selectPolyhouseError"),
                          },
                        ]}
                      >
                        <Select
                          data-testid="taskArea-select"
                          placeholder={
                            isFarmTypeOpen
                              ? getTranslation("global.selectPlotPlaceholder")
                              : getTranslation(
                                  "task.selectPolyhousePlaceholder"
                                )
                          }
                          options={polyhouseOptions}
                          onChange={onPolyHouseChange}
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
                </>
              ),
              [1]: (
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <Checkbox
                      onChange={(e) => {
                        console.log(`checked = ${e.target.checked}`);
                      }}
                      checked={selectedCheckbox === "polyhouse"}
                      onClick={() => handleCheckboxChange("polyhouse")}
                    >
                      {isFarmTypeOpen
                        ? getTranslation("global.plot")
                        : getTranslation("global.polyhouse")}
                    </Checkbox>
                    <Checkbox
                      onChange={(e) => {
                        console.log(`checked = ${e.target.checked}`);
                      }}
                      checked={selectedCheckbox === "zones"}
                      onClick={() => {
                        handleCheckboxChange("zones");
                      }}
                    >
                      {getTranslation("global.zones")}
                    </Checkbox>
                    {!isFarmTypeOpen && (
                      <Checkbox
                        onChange={(e) => {
                          console.log(`checked = ${e.target.checked}`);
                        }}
                        checked={selectedCheckbox === "nurseries"}
                        onClick={() => {
                          handleCheckboxChange("nurseries");
                        }}
                      >
                        {getTranslation("global.nurseries")}
                      </Checkbox>
                    )}
                  </div>

                  {/* {selectedCheckbox === "zones" && (
                        <Select
                          mode="multiple"
                          placeholder={"select zones"}
                          options={
                            selectedPolyhouse?.zones?.map((zone) => ({
                              label: zone.name,
                              value: zone.zoneId,
                            })) || []
                          }
                          style={{ width: "100%" }}
                          onChange={(value) => {
                            const updatedSensorOptions: BaseOptionType[] = [];
                            sensorOptions.forEach((sensor: Sensor) => {
                              if (value.includes(sensor.zoneId)) {
                                updatedSensorOptions.push(sensor);
                              }
                            });
                            setSensorOptions(updatedSensorOptions);
                          }}
                        />
                      )} */}

                  {/* {selectedCheckbox === "nurseries" && (
                        <Select
                          mode="multiple"
                          placeholder={"select nurseries"}
                          options={
                            selectedPolyhouse?.nurseries?.map((nursery) => ({
                              label: nursery.name,
                              value: nursery.nurseryId,
                            })) || []
                          }
                          style={{ width: "100%" }}
                          onChange={(value) => {
                            const updatedSensorOptions: BaseOptionType[] = [];
                            sensorOptions.forEach((option) => {
                              if (value.includes(sensor.zoneId)) {
                                updatedSensorOptions.push(sensor);
                              }
                            });
                            setSensorOptions(updatedSensorOptions);
                          }}
                        />
                      )} */}

                  <AntdForm.List name="conditions">
                    {(fields, { add, remove }) => (
                      <div
                        className="alert-conditions"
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
                                            // display: "flex",
                                          }}
                                        >
                                          {getTranslation("alertConfig.if")}
                                        </Typography.Title>
                                      </Flex>
                                      <AntdForm.Item
                                        style={{ width: "85%" }}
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
                                        <AntdForm.Item
                                          name={[field.name, "sensorId"]}
                                        >
                                          <Input />
                                        </AntdForm.Item>
                                      </div>
                                    </Flex>
                                  </Col>
                                  <Col xs={24} sm={6}>
                                    <AntdForm.Item
                                      label={getTranslation(
                                        "alertConfig.operator"
                                      )}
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
                                            value: "decreaseBelow",
                                          },
                                        ]}
                                      />
                                    </AntdForm.Item>
                                  </Col>

                                  {conditions &&
                                    conditions[index]?.operator !==
                                      "isBetween" && (
                                      <Col xs={24} sm={7}>
                                        <AntdForm.Item
                                          label={getTranslation(
                                            "alertConfig.value"
                                          )}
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
                                            type="number"
                                          />
                                        </AntdForm.Item>
                                      </Col>
                                    )}

                                  {conditions &&
                                    conditions[index]?.operator ===
                                      "isBetween" && (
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
                                      style={{
                                        width: "100%",
                                        padding: "10px 20px",
                                      }}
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
                            disabled={
                              fields.length === 10 || fields.length > 10
                            }
                            style={{ marginTop: "5px", width: "150px" }}
                          />
                        </Flex>
                        {/* <AntdForm.ErrorList errors={errors} /> */}
                      </div>
                    )}
                  </AntdForm.List>
                </div>
              ),
              [2]: (
                <AddRuleControlTab
                  form={form}
                  setStepTwoValues={setStepTwoValues}
                />
              ),
            }[steps]
          }
        </Form>
      </Modal>
    </div>
  );
};

export default AddRuleModal;
