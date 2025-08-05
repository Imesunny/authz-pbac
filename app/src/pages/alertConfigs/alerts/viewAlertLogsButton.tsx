import Button from "@/components/common/button";
import { useAppDispatch } from "@/hooks/redux";
import AlertConfigActions from "@/redux/alertConfigs/action";
import { getTranslation } from "@/translation/i18n";

const ViewAlertLogs = ({ alertConfigId }: { alertConfigId: string }) => {
  const dispatch = useAppDispatch();
  const onClick = () => {
    dispatch(AlertConfigActions.selectAlertsByConfigId(alertConfigId));
  };
  return (
    <Button
      onClick={onClick}
      color="primary"
      type="link"
      className="link"
      label={getTranslation("alertConfig.viewLogs")}
      style={{ width: "50px" }}
    />
  );
};

export default ViewAlertLogs;
