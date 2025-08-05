import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import EllipsisedName from "@/utilities/ellipsisedName";
import Fields from "@/utilities/fields/field";
import { getNumberFromString } from "@/utilities/regex";
import { Switch } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import RunWorkflow from "../deviceWorkflows/runWorkflow";
import {
  DefaultDeviceWorkflowPayload,
  dyanmicWorkflowName,
  StepType,
} from "../deviceWorkflows/type";
import { equipmentMap } from "../types";
import { isHigronicsFarm } from "@/config/consts";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
// import { useParams } from "react-router-dom";

const selectError = makeSelectErrorModel();

const SwitchControl = ({
  Icon,
  gpio,
  handelEditClick,
  handleToggle,
  updateControlValueLoading,
  isRequestQueue,
  handleLocationRedirect,
  queueItem,
}: // setIsShowLoading,
{
  queueItem: any;
  Icon: any;
  gpio: {
    [k: string]: string | boolean | number | any;
  };
  handelEditClick: (k: { [k: string]: string | boolean | number }) => void;
  handleToggle: (
    k: boolean,
    p: {
      [k: string]: string | boolean | number;
    }
  ) => void;
  updateControlValueLoading: boolean;
  isRequestQueue: boolean;
  handleLocationRedirect: (k: {
    [k: string]: string | boolean | number;
  }) => void;
}) => {
  const dispatch = useAppDispatch();
  const [isOpenRunWorkflowModal, setIsOpenRunWorkflowModal] = useState(false);

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const runningDeviceWorkflow = useAppSelector((state) =>
    DeviceSelectors.SelectRunningDeviceWorkflow(state, gpio?.workflowId)
  );

  const workflowLoading = useAppSelector((state) =>
    requestingSelector(
      state,
      [DeviceActions.RUN_DEVICE_WORKFLOW],
      gpio?.workflowId
    )
  );
  const defaultWorkflowLoading = useAppSelector((state) =>
    requestingSelector(
      state,
      [DeviceActions.RUN_DEFAULT_DEVICE_WORKFLOW],
      gpio?.controlId
    )
  );
  const reverseWorkflowLoading = useAppSelector((state) =>
    requestingSelector(
      state,
      [DeviceActions.RUN_DEVICE_WORKFLOW_REVERSE],
      gpio?.workflowId
    )
  );

  const workflowError = useAppSelector((state) =>
    selectError(
      state,
      DeviceActions.RUN_DEVICE_WORKFLOW_FINISHED,
      gpio?.workflowId
    )
  );
  const reverseWorkflowError = useAppSelector((state) =>
    selectError(
      state,
      DeviceActions.RUN_DEVICE_WORKFLOW_REVERSE_FINISHED,
      gpio?.workflowId
    )
  );
  const defaultWorkflowError = useAppSelector((state) =>
    selectError(
      state,
      DeviceActions.RUN_DEFAULT_DEVICE_WORKFLOW_FINISHED,
      gpio?.controlId
    )
  );

  const handleRunWorkflow = () => {
    if (!isHigronicsFarm(currentFarmId)) {
      handleToggle(!gpio.active as boolean, gpio);
      return;
    }

    if (
      typeof runningDeviceWorkflow?.RUNNING === "object" &&
      runningDeviceWorkflow?.RUNNING?.workflowId
    ) {
      setIsOpenRunWorkflowModal(true);
      return;
    }

    if (gpio?.workflowId) {
      if (gpio.active) {
        dispatch(
          DeviceActions.runDeviceWorkflowReverse({
            workflowId: gpio?.workflowId,
            deviceId: gpio.deviceId,
          })
        );
      } else {
        dispatch(
          DeviceActions.runDeviceWorkflow({
            workflowId: gpio?.workflowId,
            deviceId: gpio.deviceId,
          })
        );
      }
    } else if (!gpio?.workflowId) {
      const payload: DefaultDeviceWorkflowPayload = {
        stepType: StepType.CONTROL_EXECUTION,
        metadata: {
          controlId: gpio.controlId,
          state: gpio.active ? "OFF" : "ON",
        },
        deviceId: gpio.deviceId,
      };
      dispatch(DeviceActions.runDefaultDeviceWorkflow(payload));
    }

    setIsOpenRunWorkflowModal(true);
  };

  const handleOpenWorkflow = () => {
    setIsOpenRunWorkflowModal(true);
  };

  useEffect(() => {
    if (isRequestQueue) {
      setTimeout(() => {
        dispatch(DeviceActions.updateQueueBySSE(queueItem._id));
      }, 300000);
    }
  }, [isRequestQueue]);

  const fieldForm = [
    {
      label: getTranslation("global.state"),
      value:
        (gpio?.workflowId &&
          typeof runningDeviceWorkflow?.RUNNING === "object" &&
          runningDeviceWorkflow?.RUNNING?.workflowId) ||
        (typeof runningDeviceWorkflow?.RUNNING === "object" &&
          runningDeviceWorkflow?.RUNNING?.workflowId ===
            dyanmicWorkflowName[StepType.CONTROL_EXECUTION] &&
          runningDeviceWorkflow?.RUNNING?.step?.metadata?.controlId ===
            gpio.controlId) ? (
          <div className="link" onClick={handleRunWorkflow}>
            Workflow Running...
          </div>
        ) : (
          <Switch
            checked={gpio.active as boolean}
            onChange={handleRunWorkflow}
            loading={
              workflowLoading ||
              updateControlValueLoading ||
              isRequestQueue ||
              defaultWorkflowLoading ||
              reverseWorkflowLoading
            }
            disabled={
              isHigronicsFarm(currentFarmId)
                ? typeof runningDeviceWorkflow?.RUNNING === "object" &&
                  runningDeviceWorkflow?.RUNNING?.workflowId
                  ? true
                  : false
                : false
            }
          />
        ),
    },
    {
      label: getTranslation("global.gpio"),
      value: gpio.id ? getNumberFromString(gpio.id as string) : "-",
    },
    {
      label: getTranslation("global.location"),
      value: (
        <span className="link" onClick={() => handleLocationRedirect(gpio)}>
          {gpio.areaName ||
            (typeof gpio.areaType === "string"
              ? gpio.areaType.toLowerCase()
              : "-")}
        </span>
      ),
    },
    {
      label: getTranslation("device.component"),
      value:
        gpio.componentId != null
          ? equipmentMap[gpio.componentId as keyof typeof equipmentMap]
          : "-",
    },
    {
      label: getTranslation("device.startTime"),
      value: gpio.startTime
        ? dayjs(gpio.startTime as string, "HH:mm:ss").format("h:mm A")
        : "-",
    },
    {
      label: getTranslation("device.stoptTime"),
      value: gpio.endTime
        ? dayjs(gpio.endTime as string, "HH:mm:ss").format("h:mm A")
        : "-",
    },
  ];

  if (isHigronicsFarm(currentFarmId)) {
    const workflowsExists = fieldForm.some(
      (form) => form.label === getTranslation("global.workflow")
    );

    if (!workflowsExists) {
      fieldForm.push({
        label: getTranslation("global.workflow"),
        value: (
          <div onClick={handleOpenWorkflow} className="link">
            {gpio?.workflow?.name ?? "Default Workflow"}
          </div>
        ),
      });
    }
  }

  return (
    <div>
      <Card
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Icon className="gpioIcon" />

              <EllipsisedName
                name={(gpio.label as string) || (gpio.name as string)}
                width="160px"
              />
            </div>

            <FiEdit2
              style={{ cursor: "pointer" }}
              onClick={() => handelEditClick(gpio)}
            />
          </div>
        }
      >
        <FullAlertError error={workflowError} />
        <FullAlertError error={reverseWorkflowError} />
        <FullAlertError error={defaultWorkflowError} />

        <Fields info={fieldForm} />
      </Card>

      {isOpenRunWorkflowModal && (
        <RunWorkflow
          isOpen={isOpenRunWorkflowModal}
          setIsOpen={setIsOpenRunWorkflowModal}
          workflow={
            gpio?.workflow
              ? gpio.workflow
              : { id: dyanmicWorkflowName[StepType.CONTROL_EXECUTION], gpio }
          }
          stepType={StepType.CONTROL_EXECUTION}
          mainStepDetails={{
            label: `${gpio.label} (${
              equipmentMap[gpio.componentId as keyof typeof equipmentMap]
            })`,
            componentId: gpio.componentId as keyof typeof equipmentMap as any,
            id: gpio.controlId,
          }}
          isDefaultWorkflow={!gpio?.workflowId}
          defaultId={gpio.controlId}
        />
      )}
    </div>
  );
};

export default SwitchControl;
