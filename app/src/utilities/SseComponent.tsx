import { API_BASE, API_VER } from "@/config/config";
import AlertConfigActions from "@/redux/alertConfigs/action";
import DashboardActions from "@/redux/dashboard/action";
import DeviceActions from "@/redux/device/action";
import FarmActions from "@/redux/farm/action";
import PolyhouseActions from "@/redux/polyhouse/action";
import TaskActions from "@/redux/task/actions";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

type EventData = {
  type: string;
  data: any;
  deviceId: string;
};

const SSEComponent: React.FC = () => {
  const dispatch = useDispatch();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, setEvents] = useState<EventData[]>([]);
  useEffect(() => {
    const eventSource = new EventSource(`${API_BASE}/${API_VER}/sse`);

    eventSource.onmessage = (event) => {
      const eventObj: EventData = JSON.parse(event.data).event;
      setEvents((prevEvents) => [...prevEvents, eventObj]);
      switch (eventObj.type) {
        case "CTRL_PING":
          dispatch(
            FarmActions.updateFarmBySSE(
              eventObj.data.farm.id,
              eventObj.data.events[0].health.status
            )
          );
          break;
        case "parameters":
          // console.log("eventObj parameters", eventObj.data);
          dispatch(PolyhouseActions.updateSensorData(eventObj.data));
          dispatch(DashboardActions.updateWeatherStationBySSE(eventObj.data));
          break;
        case "alert":
          const alert = eventObj.data.alert;
          dispatch(AlertConfigActions.addAlert(alert));
          break;
        case "DOSE_UPLINK_OPERATIONS":
          dispatch(
            DeviceActions.updateConfigBySSE(eventObj.deviceId, eventObj.data)
          );
          break;
        case "device.status.changed":
          console.log("eventObj device.status.changed", eventObj.data);
          dispatch(
            DeviceActions.updateDeviceBySSE(eventObj.data.id, eventObj.data)
          );
          break;
        case "DEVICE_WORKFLOW_STATUS":
          dispatch(DeviceActions.updateRunningDeviceWorkflow(eventObj.data));
          break;
        case "downlink.command.state.updated":
          // if(eventObj.data.queueItem.state==="FAILED"|| eventObj.data.queueItem.state==="TIMED_OUT") {
          //   errorToast("Downlink command failed");
          // }

          console.log("eventObje", eventObj.data);
          dispatch(
            DeviceActions.updateConfigBySSE(
              eventObj.data.deviceId,
              eventObj.data.config
            )
          );

          dispatch(DeviceActions.updateQueueBySSE(eventObj.data.queueItem._id));
          break;

        case "task_status_updated":
          dispatch(TaskActions.updateTaskStatusBySSE(eventObj.data));
          break;

        case "task_status_update_failed":
          console.error("Task status update failed:", eventObj.data);
          break;

        case "task_webhook_received":
          console.log("Task webhook received:", eventObj.data);
          break;

        case "task_automatic_update":
          dispatch(TaskActions.updateTaskStatusBySSE(eventObj.data));
          break;

        default:
          break;
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return null;
};

export default SSEComponent;
