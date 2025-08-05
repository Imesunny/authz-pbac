import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { errorToast, successToast } from "@/utilities/toast";
import { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import { Device, equipmentMap } from "../types";
import StepConfig from "./stepConfig";
import "./style.scss";
import {
  DeviceWorkflow,
  DeviceWorkflowPayload,
  EntityType,
  StepType,
} from "./type";
import WorkflowFlow from "./WorkflowFlow";

const selectError = makeSelectErrorModel();

export interface ShowWorkflowStep {
  id: string;
  name: string;
  control?: string;
  stepId?: string;
  state?: string;
  controlName?: string;
  stepType: StepType;
  delayMinutes?: number;
  componentId?: keyof typeof equipmentMap;
}

const AddUpdateDeviceWorkflow = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { workflowId, deviceId } = useParams<{
    workflowId: string;
    deviceId: string;
  }>();

  const [steps, setSteps] = useState<ShowWorkflowStep[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [form] = useForm();
  const [showFormSidebar, setShowFormSidebar] = useState(false);
  const [workflowName, setWorkflowName] = useState("");
  const [mainControl, setMainControl] = useState({
    label: "Main Control",
    componentId: "",
    id: "",
  });

  const selectedWorkflow: DeviceWorkflow = useAppSelector((state) =>
    DeviceSelectors.SelectDeviceWorkflowById(state, workflowId || "")
  );
  const deviceWorkflowSteps = useAppSelector(
    DeviceSelectors.SelectWorkflowSteps
  );
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const workflowLoading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.ADD_DEVICE_WORKFLOW,
      DeviceActions.UPDATE_DEVICE_WORKFLOW,
      DeviceActions.RUN_DEVICE_WORKFLOW,
    ])
  );

  // const workflowCanvasLoading = useAppSelector((state) =>
  //   requestingSelector(state, [
  //     DeviceActions.REQUEST_DEVICE_CONFIG,
  //     DeviceActions.REQUEST_DEVICE_WORKFLOWS,
  //   ])
  // );

  const createError = useAppSelector((state) =>
    selectError(state, DeviceActions.ADD_DEVICE_WORKFLOW_FINISHED)
  );
  const updateError = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_DEVICE_WORKFLOW_FINISHED)
  );
  const runError = useAppSelector((state) =>
    selectError(state, DeviceActions.RUN_DEVICE_WORKFLOW_FINISHED)
  );

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const selectedStep = selectedStepId
    ? steps.find((step) => step.id === selectedStepId)
    : null;

  useEffect(() => {
    if (selectedStep) {
      form.setFieldsValue({
        name: selectedStep.name,
        control: selectedStep.control,
        state: selectedStep.state,
        stepType: selectedStep.stepType,
        delayMinutes: selectedStep.delayMinutes,
      });

      setShowFormSidebar(true);
    } else {
      form.resetFields();
    }
  }, [selectedStep, form]);

  const handleClose = () => {
    navigate(-1);
  };

  const handleStepSelect = (stepId: string) => {
    setSelectedStepId(stepId);
    setShowFormSidebar(true);
  };

  const handleAddStep = () => {
    form
      .validateFields()
      .then((values) => {
        if (steps.length === 0 && values.stepType === StepType.DELAY) {
          errorToast("Delay step cannot be the first step in the workflow");
          return;
        }

        const newStep: ShowWorkflowStep = {
          id: selectedStepId
            ? (selectedStepId as string)
            : `step-${Date.now()}`,
          name: values.name,
          stepType: values.stepType,
        };

        if (values.stepType === StepType.CONTROL_EXECUTION) {
          newStep.control = values.control;
          newStep.state = values.state;
          const selectedControl = Object.values(
            deviceConfig.gpios as {
              [key: string]: {
                control: {
                  controlId: string;
                  componentId: string;
                  label: string;
                };
              };
            }
          ).find((gpio) => gpio.control.controlId === values.control);

          newStep.componentId = selectedControl?.control?.componentId
            ? (Number(
                selectedControl.control.componentId
              ) as keyof typeof equipmentMap)
            : undefined;

          newStep.controlName = selectedControl?.control?.label;
        }

        if (newStep.stepType === StepType.DELAY) {
          newStep.delayMinutes = values.delayMinutes;
        }

        if (selectedStepId) {
          setSteps((prev) =>
            prev.map((step) => (step.id === selectedStepId ? newStep : step))
          );
          successToast(`Step "${newStep.name}" updated successfully`);
        } else {
          setSteps((prev) => [...prev, newStep]);
          successToast(`Step "${newStep.name}" added successfully`);
        }

        form.resetFields();
        setSelectedStepId(null);
        setShowFormSidebar(false);
      })
      .catch(() => {});
  };

  const handleNodeSelected = (nodeId: string) => {
    handleStepSelect(nodeId);
  };

  const handleAddNewStep = () => {
    setSelectedStepId(null);
    form.resetFields();
    setShowFormSidebar(true);
  };

  const handleCancelForm = () => {
    setSelectedStepId(null);
    form.resetFields();
    setShowFormSidebar(false);
  };

  const handleDeleteStep = (stepId: string) => {
    setSteps((prev) => prev.filter((step) => step.id !== stepId));
    setSelectedStepId(null);
    setShowFormSidebar(false);
    successToast("Step deleted successfully");
  };

  const handleSubmit = () => {
    if (!workflowName.trim()) {
      errorToast("Please enter a workflow name");
      return;
    }
    if (!mainControl.id) {
      errorToast("Please select a main control for the workflow");
      return;
    }
    if (steps.length === 0) {
      errorToast("Please add at least one step to the workflow");
      return;
    }
    const isControlExist = steps.find(
      (step) => step.control === mainControl.id
    );
    if (!isControlExist) {
      errorToast("Main control must be part of the steps");
      return;
    }

    const workflowSteps: any[] = [];

    steps.forEach((step, index) => {
      const workflowStep = deviceWorkflowSteps.find(
        (workflowStep) => workflowStep.stepType === step.stepType
      );

      const stepObj: any = {
        label: step.name as string,
        sequence: index + 1,
        stepId: workflowStep ? (workflowStep.id as string) : "",
        metadata: {},
      };

      if (step.stepType === StepType.CONTROL_EXECUTION) {
        stepObj.metadata.controlId = step.control;
        stepObj.metadata.state = step.state;
        stepObj.metadata.componentId = step.componentId;
      }

      if (step.stepType === StepType.DELAY) {
        stepObj.metadata.delayMinutes = step.delayMinutes;
      }

      workflowSteps.push(stepObj);
    });

    const workflowData: DeviceWorkflowPayload = {
      name: workflowName,
      entityId: mainControl.id,
      entityType: EntityType.CONTROLLER,
      retryCount: 3,
      steps: workflowSteps,
      deviceId: deviceId as string,
    };

    if (workflowId) {
      dispatch(DeviceActions.updateDeviceWorkflow(workflowData, workflowId));
    } else {
      dispatch(DeviceActions.addDeviceWorkflow(workflowData));
    }
  };

  const findControl = (controlId: string) => {
    for (const key in deviceConfig.gpios) {
      const gpio = deviceConfig.gpios[key];
      if (!gpio.control) continue;

      if (controlId === gpio.control.controlId) {
        return gpio.control;
      }
    }
  };

  const handleSetData = () => {
    setWorkflowName(selectedWorkflow.name);

    console.log("selectedWorkflow", selectedWorkflow);

    const controlDetails = findControl(selectedWorkflow?.entityId);

    setMainControl({
      label: `${controlDetails.label} (${
        equipmentMap[controlDetails.componentId as keyof typeof equipmentMap]
      })`,
      componentId:
        controlDetails.componentId as keyof typeof equipmentMap as any,
      id: selectedWorkflow?.entityId,
    });
    const formatedSteps = selectedWorkflow.steps.map((step, index) => {
      const stepDetails: ShowWorkflowStep = {
        id: `step-${Date.now() + index}`,
        name: step.label,
        stepType: step?.step?.stepType as StepType,
      };

      if (step?.step?.stepType === StepType.CONTROL_EXECUTION) {
        const controlDetails = findControl(step?.metadata?.controlId);
        stepDetails.controlName = controlDetails?.label || "";
        stepDetails.componentId =
          controlDetails?.componentId as keyof typeof equipmentMap;
        stepDetails.control = step?.metadata?.controlId;
        stepDetails.state = step?.metadata?.state;
      }
      if (step?.step?.stepType === StepType.DELAY) {
        stepDetails.delayMinutes = step?.metadata?.delayMinutes;
      }

      return stepDetails;
    });
    setSteps(formatedSteps);
  };

  useEffect(() => {
    if (!selectedWorkflow && workflowId && currentFarmId) {
      dispatch(DeviceActions.requestDeviceWorkflows(deviceId as string));
    }
  }, [selectedWorkflow, workflowId, currentFarmId]);

  useEffect(() => {
    if (workflowId && selectedWorkflow && deviceConfig) {
      handleSetData();
    }
  }, [selectedWorkflow, deviceConfig]);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      const selectedDeviceByParam: Device | null =
        devices.find((device) => device.id === deviceId) || null;

      dispatch(DeviceActions.setDevice(selectedDeviceByParam));
      if (selectedDeviceByParam)
        dispatch(DeviceActions.requestDeviceConfig(selectedDeviceByParam.id));
    }
  }, [selectedDevice, devices]);

  return (
    <Card
      className="main-card-container add-update-device-workflow"
      title={
        <Input
          className="input-workflow-name"
          placeholder="Workflow Name"
          formStyle={{ marginBottom: 0 }}
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
        />
      }
      extra={
        <div className="workflow-header-actions">
          <Button
            label={workflowId ? "Update" : "Save"}
            style={{ padding: 0, width: "100px" }}
            onClick={handleSubmit}
            loading={workflowLoading}
          />

          <IoClose
            className="close-icon"
            data-testid="zone-close-icon"
            onClick={handleClose}
          />
        </div>
      }
    >
      <div className="workflow-container">
        <div className="workflow-sidebar left-sidebar">
          <div className="sidebar-header">
            <p className="heading4 sidebar-title">Control Steps</p>
          </div>

          <div
            className="sidebar-content"
            style={{ gap: steps.length > 0 ? "15px" : "0" }}
          >
            <div className="steps-list">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={`step-item ${
                    selectedStepId === step.id ? "step-item-selected" : ""
                  }`}
                  onClick={() => handleStepSelect(step.id)}
                >
                  <p>{step.name || `Step ${index + 1}`}</p>
                </div>
              ))}
            </div>
            {steps.length <= 15 && (
              <Button
                label="Add New Step"
                style={{ padding: 0 }}
                onClick={handleAddNewStep}
              />
            )}
          </div>
        </div>
        <div
          className={`workflow-main-content ${
            !showFormSidebar ? "expanded" : ""
          }`}
        >
          <FullAlertError error={createError} />
          <FullAlertError error={updateError} />
          <FullAlertError error={runError} />

          <WorkflowFlow
            steps={steps}
            onNodeSelected={handleNodeSelected}
            mainControl={mainControl}
            setMainControl={setMainControl}
          />
        </div>

        {showFormSidebar && (
          <StepConfig
            selectedStepId={selectedStepId}
            form={form}
            handleAddStep={handleAddStep}
            handleCancelForm={handleCancelForm}
            steps={steps}
            handleDeleteStep={handleDeleteStep}
          />
        )}
      </div>
    </Card>
  );
};

export default AddUpdateDeviceWorkflow;
