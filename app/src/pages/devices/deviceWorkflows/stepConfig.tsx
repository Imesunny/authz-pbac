import Button from "@/components/common/button";
import Form, { FormItem } from "@/components/common/form";
import Input from "@/components/common/input";
import InputNumber from "@/components/common/input/inputNumber";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { Space, Switch, Tooltip } from "antd";
import React, { useEffect, useState } from "react";
import { MdDelete } from "react-icons/md";
import { Device, equipmentMap } from "../types";
import { StepType, stepTypeOptions } from "./type";

interface StepConfigProps {
  selectedStepId: string | null;
  form: any;
  handleAddStep: () => void;
  handleCancelForm: () => void;
  steps: Array<{
    id: string;
    control?: string;
    stepType: StepType;
    state?: string;
  }>;
  handleDeleteStep: (stepId: string) => void;
}

const StepConfig: React.FC<StepConfigProps> = ({
  selectedStepId,
  form,
  handleAddStep,
  handleCancelForm,
  steps,
  handleDeleteStep,
}) => {
  const dispatch = useAppDispatch();
  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];
  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const workflowSteps = useAppSelector(DeviceSelectors.SelectWorkflowSteps);

  const [controls, setControls] = useState<{ value: string; label: string }[]>(
    []
  );

  const [stepMetaData, setStepMetaData] = useState<{ [key: string]: any }>({});

  const [currentStepType, setCurrentStepType] = useState<StepType>(
    StepType.CONTROL_EXECUTION
  );
  const [isMinutesUnit, setIsMinutesUnit] = useState<boolean>(true);
  const [supportedStates, setSupportedStates] = useState<
    { label: string; value: string }[]
  >([]);
  const [availableSupportedStates, setAvailableSupportedStates] = useState<
    { label: string; value: string }[]
  >([]);

  const stepLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICE_WORKFLOW_STEPS])
  );
  const deviceLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICES])
  );

  const handleDelete = () => {
    if (!selectedStepId) return;

    handleDeleteStep(selectedStepId);
    form.resetFields();
  };

  const handleChangeControl = (value: string) => {
    form.setFieldValue("control", value);
    form.setFieldValue("state", undefined);

    const existingControl = steps.filter((step) => step.control === value);

    console.log(
      "Existing Control:",
      existingControl,
      supportedStates,
      availableSupportedStates
    );

    if (existingControl.length === 0) {
      setSupportedStates(availableSupportedStates);
      return;
    } else if (existingControl.length === supportedStates.length) {
      setSupportedStates([]);
    } else if (existingControl.length > 0) {
      let updatedSupportedStates = [...supportedStates];

      updatedSupportedStates = updatedSupportedStates.filter(
        (state) =>
          state.value !==
          existingControl.find(
            (existingState) => existingState.control === value
          )?.state
      );

      setSupportedStates(updatedSupportedStates);
    }
  };

  const handleStepTypeChange = (value: StepType) => {
    setCurrentStepType(value);

    form.setFieldsValue({
      delayMinutes: undefined,
      state: undefined,
      control: undefined,
    });
  };

  const handleUnitToggle = (checked: boolean) => {
    setIsMinutesUnit(checked);

    const currentValue = form.getFieldValue("delayMinutes");
    if (currentValue) {
      if (checked) {
        form.setFieldValue("delayMinutes", +(currentValue / 60).toFixed(2));
      } else {
        form.setFieldValue("delayMinutes", Math.round(currentValue * 60));
      }
    }
  };

  const handleSubmit = () => {
    if (currentStepType === StepType.DELAY && !isMinutesUnit) {
      const secondsValue = form.getFieldValue("delayMinutes");
      form.setFieldValue("delayMinutes", +(secondsValue / 60).toFixed(2));

      setIsMinutesUnit(true);
    }

    handleAddStep();
  };

  const handleSetStepData = () => {
    const stepDetails = workflowSteps.find(
      (step) => step.stepType === currentStepType
    );

    if (currentStepType === StepType.CONTROL_EXECUTION) {
      const controlSupportedStates =
        stepDetails?.metadata?.supportedStates?.map(
          (supportedState: string) => {
            return {
              value: supportedState,
              label: supportedState,
            };
          }
        );

      setSupportedStates(controlSupportedStates || []);
      setAvailableSupportedStates(controlSupportedStates || []);
    }

    setStepMetaData(stepDetails?.metadata || {});
  };

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  useEffect(() => {
    if (deviceConfig && deviceConfig?.gpios) {
      const gpioControls = [];

      for (const key in deviceConfig.gpios) {
        const gpio = deviceConfig.gpios[key];
        if (!gpio.control) continue;

        gpioControls.push({
          componentId: gpio.control.componentId,
          value: gpio.control.controlId,
          label: gpio.control.label
            ? `${gpio.control.label} (${
                equipmentMap[
                  gpio?.control?.componentId as keyof typeof equipmentMap
                ]
              })`
            : key,
        });
      }

      setControls(gpioControls);
    }
  }, [deviceConfig, steps, selectedStepId]);

  useEffect(() => {
    if (workflowSteps.length === 0) {
      dispatch(DeviceActions.requestDeviceWorkflowSteps());
    }
  }, []);

  useEffect(() => {
    if (selectedStepId) {
      const selectedStep = steps.find((step) => step.id === selectedStepId);

      if (selectedStep) {
        setCurrentStepType(selectedStep.stepType);
      }
    }
  }, [selectedStepId]);

  useEffect(() => {
    if (workflowSteps.length > 0 && currentStepType) {
      handleSetStepData();
    }
  }, [currentStepType, workflowSteps]);

  return (
    <div className="workflow-sidebar right-sidebar">
      <div className="sidebar-header">
        <p className="heading4 sidebar-title">
          {selectedStepId ? "Edit Step" : "Add New Step"}
        </p>
        {selectedStepId && (
          <Tooltip title="Delete Control Step" placement="left">
            <Button
              danger
              icon={<MdDelete fontSize={20} />}
              style={{ padding: 0, width: "35px", height: "35px" }}
              onClick={handleDelete}
            />
          </Tooltip>
        )}
      </div>

      <div className="sidebar-form">
        <Form
          form={form}
          layout="vertical"
          className="step-config-form"
          initialValues={{
            stepType: StepType.CONTROL_EXECUTION,
          }}
        >
          <Input
            placeholder="Enter step name"
            name="name"
            label="Step Name"
            formStyle={{ marginBottom: 0 }}
            rules={[
              {
                required: true,
                message: "Please enter a step name",
              },
              {
                min: 3,
                message: "Step name must be at least 3 characters",
              },
              {
                whitespace: true,
                message: "Step name cannot be empty",
              },
            ]}
          />

          <FormItem
            name="stepType"
            label="Step Type"
            style={{ marginBottom: 0 }}
            rules={[
              {
                required: true,
                message: "Please select a step type",
              },
            ]}
          >
            <Select
              placeholder="Select a step type"
              options={stepTypeOptions}
              className="full-width-select"
              onChange={handleStepTypeChange}
            />
          </FormItem>

          {currentStepType === StepType.CONTROL_EXECUTION ? (
            <>
              <FormItem
                name="control"
                label="Control"
                style={{ marginBottom: 0 }}
                rules={[
                  {
                    required: true,
                    message: "Please select a control",
                  },
                ]}
              >
                <Select
                  placeholder="Select a control"
                  options={controls}
                  className="full-width-select"
                  allowClear
                  loading={deviceLoading}
                  onChange={handleChangeControl}
                />
              </FormItem>

              <FormItem
                name="state"
                label="State"
                dependencies={["control"]}
                style={{ marginBottom: 0 }}
                rules={[
                  {
                    required: true,
                    message: "Please select a state",
                  },
                ]}
              >
                <Select
                  placeholder="Select a state"
                  options={supportedStates}
                  className="full-width-select"
                  allowClear
                  loading={stepLoading}
                />
              </FormItem>
            </>
          ) : (
            <>
              <FormItem label="Delay" style={{ marginBottom: 0 }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div className="time-unit-toggle">
                    <Space>
                      <span className={isMinutesUnit ? "" : "active-unit"}>
                        Seconds
                      </span>
                      <Switch
                        checked={isMinutesUnit}
                        onChange={handleUnitToggle}
                        className="time-unit-switch"
                      />
                      <span className={isMinutesUnit ? "active-unit" : ""}>
                        Minutes
                      </span>
                    </Space>
                  </div>

                  <FormItem
                    name="delayMinutes"
                    style={{ marginBottom: 0 }}
                    rules={[
                      {
                        required: true,
                        message: `Please enter delay time in ${
                          isMinutesUnit ? "minutes" : "seconds"
                        }`,
                      },
                      () => ({
                        validator(_, value) {
                          if (!value) return Promise.resolve();

                          const minDelayMinutes =
                            stepMetaData?.minDelayMinutes || 0;
                          const maxDelayMinutes =
                            stepMetaData?.maxDelayMinutes || 0;

                          const minValue = isMinutesUnit
                            ? minDelayMinutes
                            : Math.ceil(minDelayMinutes * 60);
                          const minValueDisplay = isMinutesUnit
                            ? `${minValue} minutes`
                            : `${minValue} seconds`;

                          if (value < minValue) {
                            return Promise.reject(
                              new Error(
                                `Delay must be at least ${minValueDisplay}`
                              )
                            );
                          }

                          const maxValue = isMinutesUnit
                            ? maxDelayMinutes
                            : Math.ceil(maxDelayMinutes * 60);
                          const maxValueDisplay = isMinutesUnit
                            ? `${maxValue} minutes`
                            : `${maxValue} seconds`;

                          if (value > maxValue) {
                            return Promise.reject(
                              new Error(
                                `Delay cannot exceed ${maxValueDisplay}`
                              )
                            );
                          }

                          return Promise.resolve();
                        },
                      }),
                    ]}
                  >
                    <InputNumber
                      style={{ width: "100%" }}
                      placeholder={`Enter delay in ${
                        isMinutesUnit ? "minutes" : "seconds"
                      }`}
                      type="number"
                      suffix={
                        <span
                          style={{
                            borderLeft: "1px solid #d9d9d9",
                            paddingLeft: "10px",
                          }}
                        >
                          {isMinutesUnit ? "Minutes" : "Seconds"}
                        </span>
                      }
                    />
                  </FormItem>
                </Space>
              </FormItem>
            </>
          )}

          <FormItem name="stepId" hidden={true}>
            <Input type="hidden" />
          </FormItem>

          <div className="form-buttons">
            <Button
              label="Cancel"
              className="cancel-button"
              onClick={handleCancelForm}
              type="default"
              disabled={false}
            />
            <Button
              label={selectedStepId ? "Update Step" : "Add Step"}
              className="save-step-button"
              onClick={handleSubmit}
            />
          </div>
        </Form>
      </div>
    </div>
  );
};

export default StepConfig;
