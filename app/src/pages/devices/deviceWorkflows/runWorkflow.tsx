import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AuditLogsActions from "@/redux/auditLogs/actions";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Drawer, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useEffect, useState } from "react";
import { equipmentMap } from "../types";
import { ShowWorkflowStep } from "./addUpdateWorkflow";
import { DeviceWorkflow, StepType } from "./type";
import WorkflowFlow from "./WorkflowFlow";
import WorkflowAuditLogs from "./workflowAuditLogs";

const RunWorkflow = ({
  isOpen,
  setIsOpen,
  workflow,
  mainStepDetails,
  isDefaultWorkflow = false,
  stepType,
  defaultId,
}: any) => {
  const dispatch = useAppDispatch();

  const [stepList, setStepList] = useState<any>([]);
  const [mainControl, setMainControl] = useState({
    label: "",
    componentId: "",
    id: "",
  });

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const runningDeviceWorkflow = useAppSelector(
    DeviceSelectors.SelectRunningDeviceWorkflow
  );

  const selectedWorkflow: DeviceWorkflow = useAppSelector((state) =>
    DeviceSelectors.SelectDeviceWorkflowById(state, workflow?.id)
  );

  const handleNodeSelected = () => {};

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
    setMainControl(mainStepDetails);

    if (isDefaultWorkflow) {
      const stepDetails: ShowWorkflowStep = {
        id: `step-${Date.now()}`,
        name: selectedWorkflow.name,
        stepType,
      };

      if (stepType === StepType.CONTROL_EXECUTION && workflow?.gpio) {
        const controlDetails = findControl(workflow?.gpio?.controlId);
        stepDetails.controlName = controlDetails?.label || "";
        stepDetails.componentId =
          controlDetails?.componentId as keyof typeof equipmentMap;
        stepDetails.control = workflow?.gpio?.controlId;
        stepDetails.state = workflow?.gpio?.active ? "OFF" : "ON";
      }

      setStepList([stepDetails]);
    } else {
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
      setStepList(formatedSteps);
    }
  };

  const handleDrawerClose = () => {
    if (
      typeof runningDeviceWorkflow?.FAILED === "object" &&
      runningDeviceWorkflow.FAILED?.workflowId === workflow?.id
    ) {
      dispatch(DeviceActions.resetRunningDeviceWorkflow(workflow?.id));
    }
    setIsOpen(false);
    dispatch(AuditLogsActions.resetAuditLogs());
  };

  useEffect(() => {
    if (workflow?.id && selectedWorkflow) {
      handleSetData();
    }
  }, []);

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Workflow Steps",
      children: (
        <WorkflowFlow
          steps={stepList}
          onNodeSelected={handleNodeSelected}
          mainControl={mainControl}
          setMainControl={setMainControl}
          isRunning={isOpen}
          workflowId={workflow?.id}
          style={{ height: "83dvh" }}
        />
      ),
    },
    {
      key: "2",
      label: "Audit Logs",
      children: (
        <WorkflowAuditLogs workflowId={workflow?.id} defaultId={defaultId} />
      ),
    },
  ];

  return (
    <Drawer
      title={workflow?.name || "Run Workflow"}
      onClose={handleDrawerClose}
      closable={false}
      open={isOpen}
      width={500}
    >
      <Tabs
        defaultActiveKey="1"
        items={items}
        style={{ padding: "0px 16px", height: "93dvh" }}
      />
    </Drawer>
  );
};

export default RunWorkflow;
