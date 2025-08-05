import { DelayIcon, NoImage } from "@/assets/images";
import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Handle, Position } from "@xyflow/react";
import { Spin, Tag } from "antd";
import { MdDone, MdError } from "react-icons/md";
import { GPIOIcon } from "../types";
import { RunningDeviceWorkflowPayload, StepState, StepType } from "./type";

interface InstanceNodeProps {
  data: {
    componentId?: number;
    label?: string;
    subLabel?: string;
    isRunning?: boolean;
    controlId?: string;
    workflowId?: string;
    stepType?: StepType;
    delayMinutes?: number;
    state?: string;
    indexId?: number;
  };
}

const isStepSuccess = (
  successWorkflows: RunningDeviceWorkflowPayload[] = [],
  indexId?: number
) => {
  return (
    // successWorkflows?.some(
    //   (success) =>
    //     success.controlId === controlId && success.workflowId === workflowId
    // ) || false
    successWorkflows?.some((success) => success.step?.sequence === indexId) ||
    false
  );
};

const InstanceNode = ({ data }: InstanceNodeProps) => {
  const Icon =
    data?.stepType === StepType.DELAY
      ? DelayIcon
      : data.componentId != null &&
        typeof data.componentId === "number" &&
        GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      ? GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      : NoImage;

  const runningDeviceWorkflow = useAppSelector((state) =>
    DeviceSelectors.SelectRunningDeviceWorkflow(state, data.workflowId)
  );

  const loading =
    typeof runningDeviceWorkflow?.RUNNING === "object" &&
    runningDeviceWorkflow?.RUNNING?.step?.sequence === data.indexId;

  const isError =
    typeof runningDeviceWorkflow?.FAILED === "object" &&
    runningDeviceWorkflow?.FAILED?.step?.sequence === data.indexId;

  const isSuccess =
    typeof runningDeviceWorkflow?.SUCCESS === "object" &&
    isStepSuccess(runningDeviceWorkflow.SUCCESS, data.indexId);

  const getNodeClassName = () => {
    let className = "instance-node";
    if (loading) className += " is-loading";
    if (isSuccess) className += " is-success";
    if (isError) className += " is-error";
    return className;
  };

  return (
    <div className={getNodeClassName()}>
      <div className="icon-wrapper">
        {loading && <Spin className="status-icon" />}
        {isSuccess && (
          <MdDone className="status-icon success" fontSize={22} color="green" />
        )}
        {isError && <MdError className="status-icon error" fontSize={22} />}
        {!loading && !isSuccess && !isError && (
          <Icon className="control-icon" />
        )}
      </div>

      <div className="content-wrapper">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "5px",
            flexWrap: "wrap",
          }}
        >
          <div className="label">{data.label || "-"}</div>
          {data.stepType === StepType.CONTROL_EXECUTION && (
            <>
              {data?.state === StepState.ON && (
                <Tag
                  style={{
                    padding: "0 5px",
                    height: "20px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "10px",
                  }}
                  color="green"
                >
                  ON
                </Tag>
              )}
              {data?.state === StepState.OFF && (
                <Tag
                  style={{
                    padding: "0 5px",
                    height: "20px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "10px",
                  }}
                  color="red"
                >
                  OFF
                </Tag>
              )}
            </>
          )}
        </div>
        {data.subLabel && <div className="sub-label">{data.subLabel}</div>}
        {data.delayMinutes && (
          <div className="sub-label">{data.delayMinutes} minutes</div>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Top}
        className="handle handle-top"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="handle handle-bottom"
      />
    </div>
  );
};

export default InstanceNode;
