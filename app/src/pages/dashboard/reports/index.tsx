import Card from "@/components/ui/card";
import Graphs from "./graphs";
import { getTranslation } from "@/translation/i18n";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { useEffect } from "react";
import DashboardActions from "@/redux/dashboard/action";
import ReportCards from "./reportCards";

const Reports = () => {
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  useEffect(() => {
    if (selectedFarmId) {
      dispatch(DashboardActions.requestHarvestedBreakup(selectedFarmId));
      dispatch(DashboardActions.requestMortalityRate(selectedFarmId));
      dispatch(DashboardActions.requestDashboardTasks(selectedFarmId));
      dispatch(DashboardActions.requestBatchHarvest(selectedFarmId));

      dispatch(DashboardActions.requestFarmMetrics(selectedFarmId));
      dispatch(DashboardActions.requestFarmCost(selectedFarmId));
    }
    if (selectedFarm && selectedFarm.device && selectedFarm.device.deviceId)
      dispatch(
        DashboardActions.requestPolyhouseSensor(selectedFarm.device.deviceId)
      );
  }, [selectedFarmId]);

  return (
    <>
      <Card
        bordered={false}
        title={getTranslation("global.reports")}
        style={{ borderRadius: "10px" }}
      >
        <ReportCards />
        <Graphs />
      </Card>
    </>
  );
};

export default Reports;
