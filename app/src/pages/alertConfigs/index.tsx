import AlertConfigDetailsModal from "./alertConfigDetails/alertDetailsModal";
import AlertConfigTable from "./alertConfigTable/alertConfigTable";
import SelectedAlertLogsModal from "./alerts/selectedAlertLogsModal";
import "./style.scss"
const AlertConfigs = () => {
  return (
    <div style={{ height: "100%", display: "flex" }} className="alert">
      <AlertConfigTable />
      <AlertConfigDetailsModal/>
      <SelectedAlertLogsModal/>
    </div>
  );
};

export default AlertConfigs;
